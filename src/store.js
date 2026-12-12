/**
 * YXWT.store —— chrome.storage.local 封装（SPEC 第 2 节）
 * content script 与 options 页面共用，因此不得依赖 DOM / 云效页面上下文。
 */
(function () {
  'use strict';

  const NS = (window.YXWT = window.YXWT || {});

  const DEFAULTS = {
    version: 1,
    fieldMap: {},        // { [orgId]: FieldMap }
    contacts: {},        // { [orgId]: { [userId]: {id, name, avatar} } }
    // 身份缓存，按组织分桶。不分桶会导致 me() 一次失败就把上个组织的身份/orgId 顶上来，
    // 进而用 A 组织的工时字段 id 去读写 B 组织的工作项（字段 id 跨组织不通用）。
    contextByOrg: {},    // { [orgId]: {userId, name, avatar, orgId, orgName} }
    context: null,       // 最后一次成功识别的身份，仅在推不出当前组织时作降级回退
    // 团队视图里额外纳入的 userId，同样必须按组织分桶：userId 只在本组织有意义
    membersByOrg: {},    // { [orgId]: [userId] }
    groupsByOrg: {},     // { [orgId]: [{id, name, memberIds}] }，自定义小组只保存在本地
    // 按“组织 + 成员 + 口径 + 起止日期”保存的统计快照。只留最近 12 份，避免撑爆 storage.local。
    rangeSnapshots: {},  // { [cacheKey]: {savedAt, rows, ...} }
    prefs: {
      dailyTargetHours: 8,
      dateBasis: 'planEnd',      // 'planEnd' | 'finishTime' | 'planStart'
      taskScope: 'all',          // 未单独配置的组织沿用 'all' | 'completed'
      taskScopeByOrg: {},        // { [orgId]: 'all' | 'completed' | 非空状态名数组 }，不改变区间快照
      // 工作日目标偏差采用的有效工时：逐任务取预计/实际较大值，或固定使用其中一列。
      workDiffBasis: 'max',      // 'max' | 'estimated' | 'actual'
      defaultView: 'personal',  // 'personal' | 'team'
      autoSync: true,
      teamRankMode: 'total',    // 'total' | 'average'
      defaultRange: 'thisWeek',
      // 空数组保持旧版悬浮条样式；非空时按所选概览指标显示，range 由 summaryItems 强制保留。
      summaryBarItems: [],
      members: [],               // 【已废弃】旧的扁平成员数组，仅用于一次性迁移到 membersByOrg
      includeSelf: true,         // 统计里是否包含自己（想「只看某个同事」时可以关掉）
      // 展示指标（热力图 / 日均 / 未填告警 / 分组排序）拿哪个字段当基准。
      // 'estimated' | 'actual' | 'both'。默认预计——0.2.x 之前的行为就是这个。
      hoursBasis: 'estimated',
      showSummaryBar: true,
      excludeCancelled: true,    // 统计时是否排除「已取消」状态
      // 没填「预计工时」的任务是否标红置顶提醒（字段没识别出来时无论开关如何都不提醒）
      warnMissingEst: true,
      theme: 'auto',             // 'auto' | 'light' | 'dark'
      // 写入模式默认只读预演（SPEC 7/11：首次使用必须是 dry-run），
      // 显式给默认值，避免调用方读到 undefined 被当成 false 而真的写回云效。
      dryRun: true
    }
  };

  // 通讯录姓名字段的取值优先级（云效不同接口返回的字段名不一致）
  const NAME_KEYS = ['realName', 'displayName', 'nickName', 'name'];

  function isPlainObject(v) {
    return !!v && typeof v === 'object' && !Array.isArray(v);
  }

  function clone(v) {
    if (Array.isArray(v)) {
      return v.map(clone);
    }
    if (isPlainObject(v)) {
      const out = {};
      Object.keys(v).forEach(function (k) {
        out[k] = clone(v[k]);
      });
      return out;
    }
    return v;
  }

  function deepFreeze(v) {
    if (Array.isArray(v) || isPlainObject(v)) {
      Object.keys(v).forEach(function (k) {
        deepFreeze(v[k]);
      });
      Object.freeze(v);
    }
    return v;
  }

  /**
   * 深合并：以 defaults 为骨架，stored 覆盖。
   * - stored 里 defaults 没有的键原样保留（例如 prefs._writeEndpoint）
   * - 结构不符（默认是对象/数组但存的是标量）时退回默认值，防止老脏数据把 UI 打崩
   */
  function deepMerge(defaults, stored) {
    const out = clone(defaults);
    if (!isPlainObject(stored)) {
      return out;
    }
    Object.keys(stored).forEach(function (k) {
      const dv = out[k];
      const sv = stored[k];
      if (sv === undefined) {
        return;
      }
      if (isPlainObject(dv) && isPlainObject(sv)) {
        out[k] = deepMerge(dv, sv);
      } else if (isPlainObject(dv) || (Array.isArray(dv) && !Array.isArray(sv))) {
        return;
      } else {
        out[k] = clone(sv);
      }
    });
    return out;
  }

  function localArea() {
    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) {
      return null;
    }
    return chrome.storage.local;
  }

  // 传回调调用，MV3 的 Promise 形式和回调形式都能兼容；同时统一处理 lastError
  function callArea(method, arg) {
    const area = localArea();
    if (!area) {
      return Promise.reject(new Error('chrome.storage.local 不可用'));
    }
    return new Promise(function (resolve, reject) {
      let ret;
      const done = function (res) {
        const err = typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.lastError;
        if (err) {
          reject(new Error(err.message || '读写本地存储失败'));
          return;
        }
        resolve(res);
      };
      try {
        ret = arg === undefined ? area[method](done) : area[method](arg, done);
      } catch (e) {
        reject(e);
        return;
      }
      if (ret && typeof ret.then === 'function') {
        ret.then(resolve, reject);
      }
    });
  }

  function rawGet() {
    return callArea('get', null);
  }

  function rawSet(payload) {
    return callArea('set', payload);
  }

  // 读-改-写串行化，避免多个模块（detect / panel / summarybar / options）并发写互相覆盖
  let queue = Promise.resolve();

  function enqueue(task) {
    const next = queue.then(task, task);
    queue = next.then(function () {}, function () {});
    return next;
  }

  function get() {
    return rawGet().then(function (raw) {
      return deepMerge(DEFAULTS, raw);
    });
  }

  function getPrefs() {
    return callArea('get', 'prefs').then(function (raw) {
      return deepMerge(DEFAULTS.prefs, raw && raw.prefs);
    });
  }

  // 浅合并顶层 key（chrome.storage.set 本身就是顶层覆盖语义）
  function set(patch) {
    if (!isPlainObject(patch) || Object.keys(patch).length === 0) {
      return get();
    }
    const payload = {};
    Object.keys(patch).forEach(function (k) {
      payload[k] = clone(patch[k]);
    });
    return enqueue(function () {
      return rawSet(payload).then(get);
    });
  }

  function setPrefs(patch) {
    if (!isPlainObject(patch) || Object.keys(patch).length === 0) {
      return get();
    }
    return enqueue(function () {
      return rawGet().then(function (raw) {
        const cfg = deepMerge(DEFAULTS, raw);
        const prefs = Object.assign({}, cfg.prefs, clone(patch));
        return rawSet({ prefs: prefs }).then(function () {
          cfg.prefs = prefs;
          return cfg;
        });
      });
    });
  }

  // 选择与默认范围相同或传入 null 时，恢复跟随设置页的默认值。
  function setTaskScope(orgId, scope) {
    const key = String(orgId || '');
    if (!key || key === '__proto__') return Promise.reject(new Error('无法确定当前组织'));
    if (scope !== null && scope !== 'all' && scope !== 'completed' &&
        !(Array.isArray(scope) && scope.length && scope.every(name => typeof name === 'string'))) {
      return Promise.reject(new Error('请至少选择一个任务状态'));
    }
    const value = Array.isArray(scope) ? Array.from(new Set(scope)) : scope;
    return enqueue(async function () {
      const prefs = await getPrefs();
      if (value === null || value === prefs.taskScope) delete prefs.taskScopeByOrg[key];
      else prefs.taskScopeByOrg[key] = value;
      await rawSet({ prefs: prefs });
    });
  }

  // 奖金总额与各面板的筛选独立存储，避免更新常用条件时读写工时快照或覆盖另一个面板。
  const PANEL_PREFIX = 'yxwt-panel:';

  function panelKey(ctx, panel) {
    if (!ctx || !ctx.orgId || !ctx.userId || ctx.stale) return '';
    return PANEL_PREFIX + JSON.stringify([String(ctx.orgId), String(ctx.userId), panel]);
  }

  async function getPanelState(ctx, panel) {
    const key = panelKey(ctx, panel);
    if (!key) return {};
    await queue;
    const raw = await callArea('get', key);
    return isPlainObject(raw[key]) ? clone(raw[key]) : {};
  }

  async function setPanelState(ctx, panel, patch) {
    const key = panelKey(ctx, panel);
    if (!key) throw new Error('请先确认云效账号和组织。');
    if ('bonusCents' in patch && patch.bonusCents !== null &&
        (panel !== 'team' || !Number.isSafeInteger(patch.bonusCents) || patch.bonusCents < 0)) {
      throw new Error('奖金总额无效。');
    }
    const changes = clone(patch);
    return enqueue(async function () {
      const raw = await callArea('get', key);
      const next = { ...raw[key], ...changes };
      if (next.bonusCents === null) delete next.bonusCents;
      if (next.search === '') delete next.search;
      await rawSet({ [key]: next });
    });
  }

  function getFieldMap(orgId) {
    const key = String(orgId || '');
    if (!key) {
      return Promise.resolve(null);
    }
    return callArea('get', 'fieldMap').then(function (cfg) {
      const map = cfg.fieldMap && cfg.fieldMap[key];
      return isPlainObject(map) ? map : null;
    });
  }

  /**
   * 写入字段映射。
   * - map 为 null/undefined 表示清除该组织的映射（设置页「重新探测」前置动作）
   * - 已存的是 manual:true 时，非手动来源（探测结果）不得覆盖，直接返回已存的
   */
  function setFieldMap(orgId, map) {
    const key = String(orgId || '');
    if (!key) {
      return Promise.resolve(null);
    }
    return enqueue(function () {
      return rawGet().then(function (raw) {
        const cfg = deepMerge(DEFAULTS, raw);
        const all = cfg.fieldMap;
        const old = isPlainObject(all[key]) ? all[key] : null;

        if (map === null || map === undefined) {
          if (!old) {
            return null;
          }
          delete all[key];
          return rawSet({ fieldMap: all }).then(function () {
            return null;
          });
        }
        if (!isPlainObject(map)) {
          return old ? clone(old) : null;
        }
        if (old && old.manual === true && map.manual !== true) {
          return clone(old);
        }

        const next = clone(map);
        next.manual = map.manual === true;
        next.detectedAt = typeof map.detectedAt === 'number' ? map.detectedAt : Date.now();
        all[key] = next;
        return rawSet({ fieldMap: all }).then(function () {
          return clone(next);
        });
      });
    });
  }

  /**
   * 一次性迁移：把旧的扁平 prefs.members 拆进 membersByOrg。
   * 归属判据：成员只能通过成员选择器勾选，而选择器只列当前组织的通讯录，
   * 所以「属于组织 X 的成员」恰好等于 legacy ∩ keys(contacts[X])——按此拆分不会张冠李戴。
   * 返回 null 表示无需迁移。
   */
  function migrateMembers(cfg) {
    const legacy = Array.isArray(cfg.prefs.members) ? cfg.prefs.members : [];
    if (!legacy.length) {
      return null;
    }
    const byOrg = isPlainObject(cfg.membersByOrg) ? clone(cfg.membersByOrg) : {};
    Object.keys(cfg.contacts || {}).forEach(function (org) {
      const book = isPlainObject(cfg.contacts[org]) ? cfg.contacts[org] : {};
      const mine = legacy.filter(function (id) {
        return Object.prototype.hasOwnProperty.call(book, String(id));
      });
      if (!mine.length) {
        return;
      }
      const cur = Array.isArray(byOrg[org]) ? byOrg[org] : [];
      const merged = cur.slice();
      mine.forEach(function (id) {
        if (merged.indexOf(id) < 0) {
          merged.push(id);
        }
      });
      byOrg[org] = merged;
    });
    // 认不出归属的旧 id 直接丢弃：宁可让用户重勾一次，也不能把 A 组织的人算进 B 组织
    return { membersByOrg: byOrg, prefs: Object.assign({}, cfg.prefs, { members: [] }) };
  }

  function getMembers(orgId) {
    const key = String(orgId || '');
    if (!key) {
      return Promise.resolve([]);
    }
    return enqueue(function () {
      return callArea('get', ['prefs', 'contacts', 'membersByOrg']).then(function (raw) {
        const cfg = deepMerge(DEFAULTS, raw);
        const patch = migrateMembers(cfg);
        if (!patch) {
          const cur = cfg.membersByOrg[key];
          return Array.isArray(cur) ? clone(cur) : [];
        }
        return rawSet(patch).then(function () {
          const cur = patch.membersByOrg[key];
          return Array.isArray(cur) ? clone(cur) : [];
        });
      });
    });
  }

  function setMembers(orgId, ids) {
    const key = String(orgId || '');
    if (!key) {
      return Promise.resolve([]);
    }
    const list = (Array.isArray(ids) ? ids : []).map(String).filter(Boolean);
    return enqueue(function () {
      return rawGet().then(function (raw) {
        const cfg = deepMerge(DEFAULTS, raw);
        const patch = migrateMembers(cfg);
        const byOrg = patch ? patch.membersByOrg : clone(cfg.membersByOrg);
        byOrg[key] = list.slice();
        const payload = { membersByOrg: byOrg };
        if (patch) {
          payload.prefs = patch.prefs;
        }
        return rawSet(payload).then(function () {
          return list.slice();
        });
      });
    });
  }

  function normalizeGroups(groups, strict) {
    if (!Array.isArray(groups)) {
      if (strict) throw new Error('小组配置必须是数组');
      return [];
    }
    const seen = new Set();
    const out = [];
    groups.forEach(function (group) {
      if (!isPlainObject(group) || !Array.isArray(group.memberIds)) {
        if (strict) throw new Error('小组配置格式无效');
        return;
      }
      const id = typeof group.id === 'string' ? group.id.trim() : '';
      const name = typeof group.name === 'string' ? group.name.trim().replace(/\s+/g, ' ') : '';
      if (!id || id.length > 128 || !name || name.length > 80 || seen.has(id)) {
        if (strict) throw new Error('小组 ID 或名称无效，或小组 ID 重复');
        return;
      }
      const members = [];
      const memberSeen = new Set();
      group.memberIds.forEach(function (rawId) {
        const memberId = typeof rawId === 'string' ? rawId.trim() : '';
        if (!memberId || memberId.length > 256) {
          if (strict) throw new Error('小组成员 ID 无效');
          return;
        }
        if (memberSeen.has(memberId)) return;
        memberSeen.add(memberId);
        members.push(memberId);
      });
      seen.add(id);
      out.push({ id: id, name: name, memberIds: members });
    });
    return out;
  }

  function getGroups(orgId) {
    const key = String(orgId || '');
    if (!key || key === '__proto__' || key === 'constructor' || key === 'prototype') {
      return Promise.resolve([]);
    }
    return callArea('get', 'groupsByOrg').then(function (cfg) {
      return normalizeGroups(cfg.groupsByOrg && cfg.groupsByOrg[key], false);
    });
  }

  function setGroups(orgId, groups) {
    const key = String(orgId || '');
    if (!key || key === '__proto__' || key === 'constructor' || key === 'prototype') {
      return Promise.reject(new Error('未识别到有效组织，无法保存小组'));
    }
    let list;
    try {
      list = normalizeGroups(groups, true);
    } catch (e) {
      return Promise.reject(e);
    }
    return enqueue(function () {
      return rawGet().then(function (raw) {
        const cfg = deepMerge(DEFAULTS, raw);
        const byOrg = clone(cfg.groupsByOrg);
        byOrg[key] = list;
        return rawSet({ groupsByOrg: byOrg }).then(function () {
          return clone(list);
        });
      });
    });
  }

	function validConfigId(value) {
		return typeof value === 'string' && value.trim() === value && value.length > 0 && value.length <= 256 &&
			!/[\s\u0000-\u001f\u007f]/.test(value) && !['__proto__', 'constructor', 'prototype'].includes(value)
	}

	function validateGroupConfig(orgId, data) {
		if (!validConfigId(orgId) || !isPlainObject(data) || data.type !== 'yxwt-group-config' || data.version !== 1) {
			throw new Error('不是有效的小组配置文件，或文件版本不受支持')
		}
		if (data.orgId !== orgId) throw new Error('配置所属组织与当前组织不一致')
		const groups = normalizeGroups(data.groups, true)
		if (!groups.length) throw new Error('配置中没有小组')
		if (!Array.isArray(data.members)) throw new Error('配置缺少成员 ID 和姓名')
		const members = new Map()
		data.members.forEach(member => {
			if (!isPlainObject(member) || !validConfigId(member.id) || typeof member.name !== 'string' ||
				!member.name.trim() || member.name.trim().length > 80 || members.has(member.id)) {
				throw new Error('成员必须包含有效且不重复的 ID 和姓名，不能只提供姓名')
			}
			members.set(member.id, { id: member.id, name: member.name.trim() })
		})
		const names = new Set()
		const required = new Set()
		groups.forEach(group => {
			if (names.has(group.name)) throw new Error('配置中存在同名小组')
			names.add(group.name)
			group.memberIds.forEach(id => {
				if (!members.has(id)) throw new Error('小组成员缺少 ID 和姓名记录：' + id)
				required.add(id)
			})
		})
		if (required.size !== members.size) throw new Error('配置包含未归属任何小组的成员')
		return { type: 'yxwt-group-config', version: 1, orgId, groups, members: Array.from(members.values()) }
	}

	async function exportGroupConfig(orgId) {
		const cfg = await get()
		const groups = normalizeGroups(cfg.groupsByOrg[orgId], false)
		const book = cfg.contacts[orgId] || {}
		const ids = new Set(groups.flatMap(group => group.memberIds))
		const members = Array.from(ids, id => ({ id, name: (book[id] && book[id].name) || id }))
		return validateGroupConfig(orgId, { type: 'yxwt-group-config', version: 1, orgId, groups, members })
	}

	function importGroupConfig(orgId, data) {
		let config
		try {
			config = validateGroupConfig(orgId, data)
		} catch (error) {
			return Promise.reject(error)
		}
		return enqueue(async () => {
			const cfg = deepMerge(DEFAULTS, await rawGet())
			const groups = normalizeGroups(cfg.groupsByOrg[orgId], false)
			config.groups.forEach(group => {
				const index = groups.findIndex(existing => existing.id === group.id)
				if (index < 0) groups.push(group)
				else groups[index] = group
			})
			if (new Set(groups.map(group => group.name)).size !== groups.length) {
				throw new Error('存在同名但 ID 不同的小组，请先修改小组名称再导入')
			}
			const book = cfg.contacts[orgId] || {}
			config.members.forEach(member => {
				book[member.id] = { id: member.id, name: member.name, avatar: (book[member.id] && book[member.id].avatar) || '' }
			})
			cfg.groupsByOrg[orgId] = groups
			cfg.contacts[orgId] = book
			// 小组和通讯录同次写入，避免只导入小组却没有成员资料。
			await rawSet({ groupsByOrg: cfg.groupsByOrg, contacts: cfg.contacts })
			return { groups: clone(groups), contacts: clone(book) }
		})
	}

  function getContext(orgId) {
    const key = String(orgId || '');
    return callArea('get', key ? 'contextByOrg' : 'context').then(function (cfg) {
      if (key) {
        const hit = cfg.contextByOrg && cfg.contextByOrg[key];
        if (isPlainObject(hit) && hit.userId) {
          return clone(hit);
        }
        return null;
      }
      // 不知道当前组织时才退回「最后一次成功的身份」，调用方必须把它当降级数据处理
      const last = cfg.context;
      return isPlainObject(last) && last.userId ? clone(last) : null;
    });
  }

  function setContext(ctx) {
    if (!isPlainObject(ctx) || !ctx.userId) {
      return Promise.resolve(null);
    }
    const key = String(ctx.orgId || '');
    return enqueue(function () {
      return callArea('get', 'contextByOrg').then(function (raw) {
        const byOrg = isPlainObject(raw.contextByOrg) ? raw.contextByOrg : {};
        if (key) {
          byOrg[key] = clone(ctx);
        }
        return rawSet({ context: clone(ctx), contextByOrg: byOrg }).then(function () {
          return clone(ctx);
        });
      });
    });
  }

  function getContacts(orgId) {
    const key = String(orgId || '');
    if (!key) {
      return Promise.resolve({});
    }
    return callArea('get', 'contacts').then(function (cfg) {
      const book = cfg.contacts && cfg.contacts[key];
      return isPlainObject(book) ? book : {};
    });
  }

  // 把云效各接口返回的人员对象归一成 {id, name, avatar}；不合格的返回 null
  function pickUser(u) {
    if (!isPlainObject(u)) {
      return null;
    }
    if (u.isDeleted === true || u.isDisabled === true) {
      return null;
    }
    const id = String(u.identifier || u.id || '').trim();
    if (!id || id === '__proto__' || id === 'constructor' || id === 'prototype') {
      return null;
    }
    let name = '';
    for (let i = 0; i < NAME_KEYS.length; i++) {
      const v = u[NAME_KEYS[i]];
      if (typeof v === 'string' && v.trim()) {
        name = v.trim();
        break;
      }
    }
    const avatarRaw = u.avatar || u.avatarUrl || '';
    return {
      id: id,
      name: name,
      avatar: typeof avatarRaw === 'string' ? avatarRaw.trim() : ''
    };
  }

  function addContacts(orgId, users) {
    const key = String(orgId || '');
    const list = Array.isArray(users) ? users : (users ? [users] : []);
    if (!key) {
      return Promise.resolve({});
    }
    if (!list.length) {
      return getContacts(key);
    }
    return enqueue(function () {
      return rawGet().then(function (raw) {
        const cfg = deepMerge(DEFAULTS, raw);
        const all = cfg.contacts;
        const book = isPlainObject(all[key]) ? all[key] : {};
        let changed = false;

        list.forEach(function (u) {
          const picked = pickUser(u);
          if (!picked) {
            return;
          }
          const old = isPlainObject(book[picked.id]) ? book[picked.id] : null;
          // 已有的 name/avatar 只有在新值非空时才被覆盖
          const merged = {
            id: picked.id,
            name: picked.name || (old && old.name) || '',
            avatar: picked.avatar || (old && old.avatar) || ''
          };
          if (!old || old.name !== merged.name || old.avatar !== merged.avatar) {
            changed = true;
          }
          book[picked.id] = merged;
        });

        if (!changed) {
          return clone(book);
        }
        all[key] = book;
        return rawSet({ contacts: all }).then(function () {
          return clone(book);
        });
      });
    });
  }

  function removeContact(orgId, userId) {
    const key = String(orgId || '');
    const uid = String(userId || '');
    if (!key || !uid) {
      return Promise.resolve({});
    }
    return enqueue(function () {
      return rawGet().then(function (raw) {
        const cfg = deepMerge(DEFAULTS, raw);
        const all = cfg.contacts;
        const book = isPlainObject(all[key]) ? all[key] : {};
        if (!Object.prototype.hasOwnProperty.call(book, uid)) {
          return clone(book);
        }
        delete book[uid];
        all[key] = book;

        const payload = { contacts: all };
        // 顺手把团队视图里指向该人的选择清掉，免得留下查不到名字的悬空 id。
        // 只动 orgId 这一桶：在 B 组织删同事不该影响 A 组织已勾选的成员。
        const mig = migrateMembers(cfg);
        const byOrg = mig ? mig.membersByOrg : clone(cfg.membersByOrg);
        if (mig) {
          payload.prefs = mig.prefs;
        }
        const members = Array.isArray(byOrg[key]) ? byOrg[key] : [];
        const kept = members.filter(function (m) {
          return String(m) !== uid;
        });
        if (kept.length !== members.length || mig) {
          byOrg[key] = kept;
          payload.membersByOrg = byOrg;
        }
        return rawSet(payload).then(function () {
          return clone(book);
        });
      });
    });
  }

  // 多个云效标签共享本地存储，串行合并快照与断点，避免另一标签的进度被旧副本覆盖。
  function updateRanges(task) {
    return enqueue(function () {
      return typeof navigator !== 'undefined' && navigator.locks
        ? navigator.locks.request('yxwt-range-write', task) : task();
    });
  }

  function getRangeSnapshots() {
    return callArea('get', 'rangeSnapshots').then(function (raw) {
      return isPlainObject(raw.rangeSnapshots) ? raw.rangeSnapshots : {};
    });
  }

  function getRangeSnapshot(cacheKey) {
    const key = String(cacheKey || '');
    if (!key) return Promise.resolve(null);
    return getRangeSnapshots().then(function (all) {
      const hit = all[key];
      return isPlainObject(hit) ? hit : null;
    });
  }

  function setRangeSnapshot(cacheKey, snapshot, startedAt, resume) {
    const key = String(cacheKey || '');
    if (!key || !isPlainObject(snapshot)) return Promise.resolve(null);
    return updateRanges(function () {
      return rawGet().then(function (raw) {
        const all = raw.rangeSnapshots || {};
        if (startedAt && raw.rangeEditedAt > startedAt) throw new Error('工时已变更，请重新查询。');
        const progress = raw.rangeProgress || {};
        const expired = pruneProgress(progress);
        const pending = progress[key];
        if (pending && pending.paused && (!resume || pending.startedAt > startedAt)) {
          throw new Error('该查询已暂停，请点击继续查询。');
        }
        if (startedAt && all[key] && all[key].savedAt > startedAt) return all[key];
        const next = clone(snapshot);
        next.savedAt = typeof next.savedAt === 'number' ? next.savedAt : Date.now();
        all[key] = next;

        const keys = Object.keys(all).sort(function (a, b) {
          return (Number(all[b] && all[b].savedAt) || 0) - (Number(all[a] && all[a].savedAt) || 0);
        });
        keys.slice(12).forEach(function (oldKey) { delete all[oldKey]; });

        const payload = { rangeSnapshots: all };
        if (pending || expired) {
          delete progress[key];
          payload.rangeProgress = progress;
        }
        return rawSet(payload).then(function () { return next; });
      });
    });
  }

  const PROGRESS_TTL = 2 * 60 * 60 * 1000;

  function pruneProgress(progress) {
    const oldest = Date.now() - PROGRESS_TTL;
    let expired = false;
    for (const key of Object.keys(progress)) {
      if (!(progress[key] && progress[key].startedAt > oldest)) {
        delete progress[key];
        expired = true;
      }
    }
    return expired;
  }

  async function getRangeProgress() {
    const raw = await callArea('get', 'rangeProgress');
    const progress = raw.rangeProgress || {};
    pruneProgress(progress);
    return progress;
  }

  function saveRangeProgress(key, draft, resume) {
    return updateRanges(async function () {
      const all = await getRangeProgress();
      const { rangeEditedAt } = await callArea('get', 'rangeEditedAt');
      if (rangeEditedAt > draft.startedAt) throw new Error('工时已变更，请重新查询。');
      if (all[key] && (all[key].startedAt > draft.startedAt || (all[key].paused && !resume))) return;
      all[key] = draft;
      const keys = Object.keys(all).sort((a, b) => all[b].startedAt - all[a].startedAt);
      for (const old of keys.slice(4)) delete all[old];
      await rawSet({ rangeProgress: all });
    });
  }

  function discardRangeProgress(key, startedAt) {
    return updateRanges(async function () {
      const all = await getRangeProgress();
      if (!all[key] || all[key].startedAt !== startedAt) return;
      delete all[key];
      await rawSet({ rangeProgress: all });
    });
  }

  const PLAN_DATE_KEYS = ['planStart', 'planEnd'];

  function inSnapshotRange(ymd, snapshot) {
    if (!ymd) return false;
    if (snapshot.start && ymd < snapshot.start) return false;
    if (snapshot.end && ymd > snapshot.end) return false;
    return true;
  }

  /**
   * 写回云效成功后，把已知的新值（工时、计划日期）同步进所有命中该工作项的本地快照。
   * 不改 savedAt：它表示整段数据最后一次从云效完整拉取的时间，不能被一次局部写回冒充成全量刷新。
   *
   * 计划日期改了，工作项可能换了归属区间，只改字段值会让快照统计错：
   *   - 含这一行的快照：按该快照自己的归集口径重算 date，落到区间外就把这一行删掉；
   *   - 不含这一行、但新日期正落在它区间里的快照：缺的正是这一行，而这里补不回来
   *     （不知道那份快照的成员里有没有这个负责人），只能整份作废，下次访问时重新拉取。
   * 返回 {snapshots: 改动的快照数, rows: 命中的行数, dropped: 作废的快照数}
   */
  function patchRangeSnapshots(patches) {
    const has = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
    const byId = {};
    (Array.isArray(patches) ? patches : []).forEach(function (patch) {
      const id = String(patch && patch.id || '');
      if (!id) return;
      const next = byId[id] || (byId[id] = { id: id });
      if (has(patch, 'est')) next.est = Number(patch.est) || 0;
      if (has(patch, 'act')) next.act = Number(patch.act) || 0;
      PLAN_DATE_KEYS.forEach(function (k) {
        if (has(patch, k)) next[k] = patch[k] ? String(patch[k]) : null;
      });
    });
    if (!Object.keys(byId).length) return Promise.resolve({ snapshots: 0, rows: 0, dropped: 0 });

    return updateRanges(function () {
      return rawGet().then(function (raw) {
        const all = raw.rangeSnapshots || {};
        let snapshotCount = 0;
        let rowCount = 0;
        let dropped = 0;

        Object.keys(all).forEach(function (key) {
          const snapshot = all[key];
          if (!snapshot || !Array.isArray(snapshot.rows)) return;
          const basis = snapshot.dateBasis || 'planEnd';
          const hit = {};
          let hitCount = 0;
          snapshot.rows = snapshot.rows.filter(function (row) {
            const patch = byId[String(row && row.id || '')];
            if (!patch) return true;
            hit[patch.id] = true;
            hitCount++;
            if (has(patch, 'est')) row.est = patch.est;
            if (has(patch, 'act')) row.act = patch.act;
            PLAN_DATE_KEYS.forEach(function (k) {
              if (has(patch, k)) row[k] = patch[k];
            });
            // 实际完成口径（finishTime）的归属不看计划日期，改了也不挪
            if (!has(patch, basis)) return true;
            row.date = patch[basis];
            return inSnapshotRange(row.date, snapshot);
          });
          // 没有起止日期的快照判断不了新日期落不落在里面，维持原样
          const missesRow = !!(snapshot.start && snapshot.end) && Object.keys(byId).some(function (id) {
            return !hit[id] && has(byId[id], basis) && inSnapshotRange(byId[id][basis], snapshot);
          });
          if (missesRow) {
            delete all[key];
            dropped++;
            return;
          }
          if (hitCount) {
            snapshotCount++;
            rowCount += hitCount;
          }
        });

        // 已完成的分页可能带着写回前的旧值，作废断点，并阻止进行中的旧查询覆盖新值。
        const patch = { rangeProgress: {}, rangeEditedAt: Date.now() };
        if (snapshotCount || dropped) patch.rangeSnapshots = all;
        return rawSet(patch).then(function () {
          return { snapshots: snapshotCount, rows: rowCount, dropped: dropped };
        });
      });
    });
  }

  /**
   * 监听本地配置变化。cb(cfg, changes)，cfg 是合并后的完整配置。
   * 返回取消监听的函数。
   */
  function onChange(cb, onSnapshots) {
    const noop = function () {};
    if (typeof cb !== 'function') {
      return noop;
    }
    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.onChanged) {
      return noop;
    }
    const handler = function (changes, areaName) {
      if (areaName !== 'local') {
        return;
      }
      if (changes.rangeSnapshots && onSnapshots) onSnapshots(changes.rangeSnapshots.newValue || {});
      // 本月定时同步、保存分页时无需为每个监听器重新读一遍所有区间。
      if (Object.keys(changes).every(key => key.startsWith(PANEL_PREFIX) ||
          ['rangeProgress', 'rangeEditedAt', 'rangeSnapshots'].includes(key))) return;
      get().then(function (cfg) {
        try {
          cb(cfg, changes);
        } catch (e) {
          console.warn('[YXWT.store] onChange 回调异常');
        }
      }, function () {
        console.warn('[YXWT.store] onChange 读取配置失败');
      });
    };
    chrome.storage.onChanged.addListener(handler);
    return function () {
      chrome.storage.onChanged.removeListener(handler);
    };
  }

  // 设置页「清除全部本地数据」用
  function clear() {
    return enqueue(function () {
      return callArea('clear').then(function () {
        return clone(DEFAULTS);
      });
    });
  }

  NS.store = {
    DEFAULTS: deepFreeze(clone(DEFAULTS)),
    get: get,
    getPrefs: getPrefs,
    set: set,
    setPrefs: setPrefs,
    setTaskScope: setTaskScope,
    getPanelState,
    setPanelState,
    getFieldMap: getFieldMap,
    setFieldMap: setFieldMap,
    getMembers: getMembers,
    setMembers: setMembers,
    getGroups: getGroups,
    setGroups: setGroups,
		validateGroupConfig,
		exportGroupConfig,
		importGroupConfig,
    getContext: getContext,
    setContext: setContext,
    getContacts: getContacts,
    addContacts: addContacts,
    removeContact: removeContact,
    getRangeSnapshot: getRangeSnapshot,
    getRangeSnapshots: getRangeSnapshots,
    getRangeProgress: getRangeProgress,
    saveRangeProgress: saveRangeProgress,
    discardRangeProgress: discardRangeProgress,
    setRangeSnapshot: setRangeSnapshot,
    patchRangeSnapshots: patchRangeSnapshots,
    onChange: onChange,
    clear: clear
  };
})();
