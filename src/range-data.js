/**
 * YXWT.rangeData —— 面板、合计条和后台同步共用的区间查询、月快照与断点。
 */
(function () {
  'use strict';

  const NS = (window.YXWT = window.YXWT || {});
  const U = NS.util;
  const CONCURRENCY = 3;
  const FINISH_PAD_DAYS = 90;
  const SYNC_MINUTES = 15;
  const MAX_PAGES = 20;
  const PAGE_SIZE = 200;
  const monthInFlight = Object.create(null);
  const memberInFlight = new Map();
  const queries = new Map();

  function fieldError(message) {
    const e = new Error(message);
    e.__yxwtField = true;
    return e;
  }

  function errText(e) {
    const raw = e && e.message ? String(e.message) : String(e || '未知错误');
    return raw === 'YXWT_NOT_LOGGED_IN' ? '未登录云效或登录已过期' : raw;
  }

  function rangeFromPrefs(prefs) {
    const key = (prefs && prefs.defaultRange) || 'thisWeek';
    const presets = U.rangePresets();
    let picked = presets.filter(function (p) { return p.key === key; })[0];
    if (!picked) picked = presets[2];
    return { key: picked.key, label: picked.label, start: picked.start, end: picked.end };
  }

  function currentMonthRange() {
    const presets = U.rangePresets();
    const picked = presets.filter(function (p) { return p.key === 'thisMonth'; })[0];
    return { key: picked.key, label: picked.label, start: picked.start, end: picked.end };
  }

  function localDayKey(value) {
    const d = value instanceof Date ? value : new Date(value);
    if (!d || !isFinite(d.getTime())) return '';
    const p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  }

  function isSameLocalDay(a, b) {
    const ak = localDayKey(a);
    return !!ak && ak === localDayKey(b);
  }

  /**
   * @param prefs 当前偏好
   * @param override 调用方手上的实时选择 {includeSelf, memberIds}。
   *
   * 为什么要有 override：面板里改成员是「先改 state -> 异步落盘 -> 立刻 load」，
   * 这里若一律回读存储，就会读到还没写完的旧值，再把用户刚点的选择覆盖回去
   * （表现为：取消自己之后界面纹丝不动，非得手点一次「加载此区间」）。
   * 用户在界面上的选择才是权威，存储只是它的持久化副本。
   */
  async function resolve(prefs, override) {
    const ov = override || {};
    const ctx = await NS.detect.context();
    const orgId = String((ctx && ctx.orgId) || '');
    const [memberIds, contacts, fieldMap] = await Promise.all([
      Array.isArray(ov.memberIds) ? ov.memberIds.slice() : (orgId ? NS.store.getMembers(orgId) : []),
      orgId ? NS.store.getContacts(orgId) : {},
      NS.detect.fieldMap()
    ]);
    return buildScope(ctx, prefs, ov.includeSelf, memberIds, contacts, fieldMap);
  }

  function buildScope(ctx, prefs, withSelf, memberIds, contacts, fieldMap) {
    if (!fieldMap) {
      throw fieldError('没探测到工时字段：云效里至少要有一个工作项，也可以到设置页手动指定字段 identifier。');
    }

    const missing = [];
    if (!fieldMap.estimated || !fieldMap.estimated.id) missing.push('预计工时');
    if (!fieldMap.actual || !fieldMap.actual.id) missing.push('实际工时');
    const fieldWarn = missing.length
      ? '未识别到「' + missing.join('」「') + '」字段，相关数字按 0 计算。可到设置页手动指定字段 identifier。'
      : '';

    const meId = String((ctx && ctx.userId) || '');
    if (!meId) throw new Error('未取到当前用户');
    let includeSelf = withSelf === undefined
      ? (!prefs || prefs.includeSelf !== false)
      : !!withSelf;
    const members = [];
    if (includeSelf) members.push({ id: meId, name: (ctx && ctx.name) || '我', self: true });
    const ids = [...new Set((memberIds || []).map(String))];
    ids.forEach(function (uid) {
      if (!uid || uid === meId) return;
      const c = contacts[uid] || {};
      members.push({ id: uid, name: c.name || uid });
    });
    // 本地状态如果意外变成“不含自己 + 没有同事”，兜回只看自己，避免发出空成员查询。
    if (!members.length) {
      includeSelf = true;
      members.push({ id: meId, name: (ctx && ctx.name) || '我', self: true });
    }

    return {
      ctx: ctx,
      prefs: prefs || {},
      includeSelf: includeSelf,
      memberIds: ids,
      contacts: contacts || {},
      fieldMap: fieldMap,
      fieldWarn: fieldWarn,
      members: members
    };
  }

  function dateField(scope, dateBasis) {
    const basisKey = dateBasis === 'planStart' ? 'planStart' : 'planEnd';
    const field = scope && scope.fieldMap && scope.fieldMap[basisKey];
    if (!field || !field.id) {
      throw fieldError('没识别到「' + (basisKey === 'planStart' ? '计划开始时间' : '计划完成时间') + '」字段，请到设置页手动指定后重试。');
    }
    return field;
  }

  function cacheKey(scope, opts) {
    const o = opts || {};
    const fm = (scope && scope.fieldMap) || {};
    const fieldSig = ['estimated', 'actual', 'planStart', 'planEnd'].map(function (k) {
      return String((fm[k] && fm[k].id) || '');
    });
    const members = ((scope && scope.members) || []).map(function (m) { return String(m.id); }).sort();
    return JSON.stringify([
      'v2',
      String(scope && scope.ctx && scope.ctx.orgId || ''),
      String(scope && scope.ctx && scope.ctx.userId || ''),
      members,
      String(o.dateBasis || 'planEnd'),
      String(o.start || ''),
      String(o.end || ''),
      o.excludeCancelled === false ? '0' : '1',
      fieldSig
    ]);
  }

  function complete(snapshot) {
    return !!(snapshot && Array.isArray(snapshot.rows) && !snapshot.truncated &&
      !(snapshot.memberErrors && snapshot.memberErrors.length));
  }

  // 仅使用完整覆盖的同口径月快照，跨月缺任何一段都交回原区间查询。
  function fromMonths(all, scope, opts) {
    const { start, end, dateBasis = 'planEnd' } = opts;
    let date = U.parseYMD(start);
    if (!date || !end || start > end) return null;
    const months = [];
    while (true) {
      const first = U.toYMD(new Date(date.getFullYear(), date.getMonth(), 1));
      date = new Date(date.getFullYear(), date.getMonth() + 1, 1);
      const last = U.toYMD(U.addDays(date, -1));
      if (start === first && end === last) return null;
      const key = cacheKey(scope, { ...opts, start: first, end: last });
      const month = all[key];
      if (!complete(month) || month.rows.some(row => !row.id || !row.date || row.date < first || row.date > last)) return null;
      months.push(month);
      if (last >= end) break;
      // 实际完成的候选计划日期窗口随区间变化，跨月拼接不能保证覆盖。
      if (dateBasis === 'finishTime') return null;
    }
    const lower = U.toYMD(U.addDays(start, -FINISH_PAD_DAYS));
    const upper = U.toYMD(U.addDays(end, FINISH_PAD_DAYS));
    const byId = new Map();
    for (const month of months) {
      for (const row of month.rows) {
        if (row.date < start || row.date > end) continue;
        if (dateBasis === 'finishTime') {
          if (!row.planEnd) return null;
          if (row.planEnd < lower || row.planEnd > upper) continue;
        }
        if (byId.has(row.id)) return null; // 不同时间同步的两个月出现同一任务，需重新核对归属。
        byId.set(row.id, row);
      }
    }
    return {
      start, end, dateBasis, savedAt: Math.min(...months.map(m => m.savedAt)),
      rows: [...byId.values()], memberErrors: [], truncated: false, fromMonth: true
    };
  }

  function selectSnapshot(all, scope, opts) {
    const key = cacheKey(scope, opts);
    const exact = all[key];
    const monthly = fromMonths(all, scope, opts);
    const hit = monthly && (!complete(exact) || monthly.savedAt > exact.savedAt) ? monthly : exact;
    if (!hit || !Array.isArray(hit.rows)) return null;
    return { ...hit, cacheKey: key };
  }

  async function readSnapshot(scope, opts) {
    dateField(scope, opts.dateBasis);
    return selectSnapshot(await NS.store.getRangeSnapshots(), scope, opts);
  }

  function fetchMember(scope, memberId, fieldId, start, end, startPage, signal, onProgress) {
    if (signal) signal.throwIfAborted();
    // 不同统计入口可共用同一成员的分页请求，归集和过滤仍由各自的区间快照处理。
    const ctx = scope.ctx || {};
    const key = JSON.stringify([ctx.orgId, ctx.userId, memberId, fieldId, start, end, startPage]);
    let request = memberInFlight.get(key);
    if (!request || request.controller.signal.aborted) {
      const controller = new AbortController();
      const listeners = new Set();
      request = { controller: controller, listeners: listeners };
      const current = request;
      request.promise = Promise.resolve().then(function () {
        controller.signal.throwIfAborted();
        return NS.api.listWorkitems({
          spaceType: 'User',
          spaceIdentifier: memberId,
          scope: 'personal',
          category: '',
          conditionGroups: [[
            NS.api.cond.user('assignedTo', [memberId]),
            NS.api.cond.dateBetween(fieldId, start, end)
          ]],
          orderBy: { fieldIdentifier: fieldId, order: 'desc', className: 'date', format: 'input' },
          pageSize: PAGE_SIZE,
          maxPages: MAX_PAGES,
          startPage,
          signal: controller.signal,
          onProgress: function (loaded, total, items, page) {
            listeners.forEach(function (listener) {
              try { listener(loaded, total, items, page); } catch (e) { /* 一个入口的进度渲染不影响其它入口 */ }
            });
          }
        });
      }).finally(function () {
        if (memberInFlight.get(key) === current) memberInFlight.delete(key);
      });
      memberInFlight.set(key, request);
    }

    return new Promise(function (resolve, reject) {
      function release() {
        request.listeners.delete(onProgress);
        if (signal) signal.removeEventListener('abort', cancel);
      }
      function cancel() {
        release();
        // 切换区间只取消自己的等待，其它入口还在用时继续查。
        if (!request.listeners.size) request.controller.abort();
        reject(signal.reason);
      }
      request.listeners.add(onProgress);
      if (signal) signal.addEventListener('abort', cancel, { once: true });
      request.promise.then(function (result) {
        release();
        resolve(result);
      }, function (error) {
        release();
        reject(error);
      });
    });
  }

  function progressOf(draft, total) {
    const records = Object.values(draft.records);
    return {
      done: records.filter(record => record.done).length, total,
      loaded: records.reduce((sum, record) => sum + record.count, 0)
    };
  }

  async function fetchSnapshot(scope, opts) {
    const o = opts || {};
    const { signal, dateBasis = 'planEnd', start, end } = o;
    if (signal) signal.throwIfAborted();
    if (!start || !end || start > end) throw new Error('统计日期范围无效');
    const field = dateField(scope, dateBasis);
    const byFinish = dateBasis === 'finishTime';
    const qStart = byFinish ? U.toYMD(U.addDays(start, -FINISH_PAD_DAYS)) : start;
    const qEnd = byFinish ? U.toYMD(U.addDays(end, FINISH_PAD_DAYS)) : end;
    const members = scope.members || [];
    const draft = o.draft || { startedAt: Date.now(), records: {} };
    const records = draft.records;
    const normalize = function (items) {
      const rows = NS.stats.normalize(items, scope.fieldMap, {
        dateBasis, excludeCancelled: o.excludeCancelled !== false
      });
      return byFinish ? rows.filter(r => r.date && r.date >= start && r.date <= end) : rows;
    };
    const progress = function () {
      if (o.onProgress) o.onProgress(progressOf(draft, members.length));
    };
    progress();
    async function queryMember(member) {
      if (signal) signal.throwIfAborted();
      const id = '@' + member.id;
      const previous = records[id];
      if (previous && previous.done) return previous;
      // 同一轮个人和小组同步的成员顺序可能不同。已完成的成员也只取一次。
      if (o.batch && o.batch.has(id)) {
        records[id] = o.batch.get(id);
        progress();
        return records[id];
      }
      const startPage = previous ? previous.nextPage : 1;
      const prefix = previous ? previous.rows : [];
      const result = await fetchMember(scope, member.id, field.id, qStart, qEnd, startPage, signal,
        function (count, total, items, page) {
          // 只存连续完整的分页。中途加入共享请求的监听者不能跳过未收到的前几页。
          const last = records[id];
          if (count < total && (!previous || previous.total === total) &&
              page < MAX_PAGES && page === (last ? last.nextPage : 1) &&
              Array.isArray(items) && items.length === PAGE_SIZE) {
            records[id] = {
              nextPage: page + 1, count, total, rows: (last ? last.rows : []).concat(normalize(items))
            };
            if (o.checkpoint) o.checkpoint();
            progress();
          }
        });
      if (signal) signal.throwIfAborted();
      // 暂停期间列表增删会移动页边界。总数变化或页间重复时只重查该成员。
      if (previous) {
        const known = new Set(prefix.map(row => row.id));
        if (previous.total !== result.total || result.items.some(item => known.has(String(item.identifier)))) {
          delete records[id];
          return queryMember(member);
        }
      }
      const record = {
        done: true, truncated: !!result.truncated,
        count: (startPage - 1) * PAGE_SIZE + result.items.length,
        rows: prefix.concat(normalize(result.items))
      };
      records[id] = record;
      if (o.batch && !record.truncated) o.batch.set(id, record);
      if (o.checkpoint) o.checkpoint();
      progress();
      return record;
    }
    const results = await U.pmap(members, queryMember, o.concurrency || CONCURRENCY);
    if (signal) signal.throwIfAborted();

    const rows = new Map();
    const memberErrors = [];
    let truncated = false;
    results.forEach(function (result, i) {
      if (!result || result.__error) {
        memberErrors.push({
          id: members[i].id, name: members[i].name,
          error: errText(result && result.__error)
        });
        return;
      }
      if (result.truncated) truncated = true;
      for (const row of result.rows) {
        if (row.id && !rows.has(row.id)) rows.set(row.id, row);
      }
    });
    if (memberErrors.length && memberErrors.length === members.length) {
      throw new Error(memberErrors[0].error);
    }

    const key = cacheKey(scope, o);
    const snapshot = {
      savedAt: isFinite(Number(o.now)) ? Number(o.now) : Date.now(),
      start, end, dateBasis, rows: [...rows.values()], truncated, memberErrors
    };
    // 不完整结果仅供本次界面提示，不能覆盖上次完整查询或成为其它区间的数据源。
    if (!complete(snapshot)) return { ...snapshot, cacheKey: key };
    if (o.beforeSave) await o.beforeSave();
    if (signal) signal.throwIfAborted();
    const saved = await NS.store.setRangeSnapshot(key, snapshot, draft.startedAt, o.resume);
    return { ...saved, cacheKey: key };
  }

  // 同一区间的面板、合计条、自动同步共享整轮查询。手动暂停作用于整轮，关闭面板只退出自己的订阅。
  async function loadSnapshot(scope, opts, cached) {
    const { signal, force, onProgress } = opts;
    const key = cacheKey(scope, opts);
    const [hit, pending] = await Promise.all([
      cached === undefined ? NS.rangeData.readSnapshot(scope, opts) : cached,
      NS.store.getRangeProgress()
    ]);
    const prior = pending[key];
    if (signal && signal.reason !== 'pause') signal.throwIfAborted();
    if (!force && hit && !(prior && prior.paused) && !(signal && signal.aborted)) return { snapshot: hit };

    let job = queries.get(key);
    if (!job || (job.controller.signal.aborted && job.controller.signal.reason !== 'pause')) {
      job = { controller: new AbortController(), listeners: new Set() };
      queries.set(key, job);
    }
    const listener = { onProgress };
    job.listeners.add(listener);
    function cancel() {
      job.listeners.delete(listener);
      if (!job.listeners.size || signal.reason === 'pause') job.controller.abort(signal.reason);
    }
    if (signal && signal.aborted) cancel();
    else if (signal) signal.addEventListener('abort', cancel, { once: true });
    if (!job.promise) {
      job.promise = runQuery(scope, key, hit, prior, {
        ...opts, signal: job.controller.signal,
        onProgress(progress) {
          for (const client of job.listeners) {
            if (!client.onProgress) continue;
            try { client.onProgress(progress); }
            catch (error) { console.warn('[YXWT] 更新查询进度失败'); }
          }
        }
      }).finally(function () {
        if (queries.get(key) === job) queries.delete(key);
      });
    }
    try {
      const result = await job.promise;
      if (signal && signal.reason !== 'pause') signal.throwIfAborted();
      return result;
    } finally {
      job.listeners.delete(listener);
      if (signal) signal.removeEventListener('abort', cancel);
    }
  }

  async function runQuery(scope, key, hit, prior, opts) {
    const { signal, force, resume, background } = opts;
    const stopped = () => signal && signal.aborted && signal.reason === 'pause';
    const draft = prior && (prior.paused || resume || !force || background)
      ? prior : { startedAt: Date.now(), records: {} };
    const paused = (error, partial) => ({
      paused: true, progress: progressOf(draft, scope.members.length),
      snapshot: hit || partial || null, error
    });
    if (prior && prior.paused && !resume) return paused(prior.error ? new Error(prior.error) : null);

    // 节流落盘，暂停或请求失败时立即保存最后一页。断点与完整快照分开存。
    let timer;
    function checkpoint() {
      if (timer) return;
      timer = setTimeout(function () {
        timer = null;
        NS.store.saveRangeProgress(key, draft, resume).catch(() => console.warn('[YXWT] 保存查询进度失败'));
      }, 250);
    }
    draft.paused = false;
    delete draft.error;
    let error = null;
    let partial = null;
    let committing = false;
    try {
      const result = await NS.rangeData.fetchSnapshot(scope, {
        ...opts, draft, checkpoint, beforeSave: async function () {
          clearTimeout(timer);
          committing = true;
          if (opts.beforeSave) await opts.beforeSave();
        }
      });
      if (complete(result)) return { snapshot: result };
      partial = result;
      if (result.truncated) {
        clearTimeout(timer);
        await NS.store.discardRangeProgress(key, draft.startedAt);
        return { snapshot: hit || result, error: new Error('结果已截断，请缩小日期范围后查询。') };
      }
      error = new Error(result.memberErrors.length + ' 位成员查询失败，' + result.memberErrors[0].error);
    } catch (e) {
      if (committing && !stopped()) {
        await NS.store.discardRangeProgress(key, draft.startedAt);
        throw e;
      }
      if (signal && signal.aborted && !stopped()) throw e;
      if (!stopped()) error = e;
    } finally {
      clearTimeout(timer);
    }
    draft.paused = stopped() || !background;
    if (error) draft.error = errText(error);
    await NS.store.saveRangeProgress(key, draft, resume);
    return paused(error, partial);
  }

  function refreshThisMonthIfNeeded(scope, prefs, options) {
    const o = options || {};
    const range = currentMonthRange();
    const query = {
      start: range.start, end: range.end,
      dateBasis: (prefs && prefs.dateBasis) || 'planEnd',
      excludeCancelled: !prefs || prefs.excludeCancelled !== false
    };
    const key = cacheKey(scope, query);
    if (monthInFlight[key]) return monthInFlight[key];
    const now = isFinite(Number(o.now)) ? Number(o.now) : Date.now();
    const task = readSnapshot(scope, query).then(async function (hit) {
      const age = now - Number(hit && hit.savedAt);
      if (complete(hit) && isSameLocalDay(hit.savedAt, now) && age >= 0 && age < SYNC_MINUTES * 60000) {
        return { range, query, snapshot: hit, refreshed: false, error: null };
      }
      try {
        const result = await loadSnapshot(scope, {
          ...o, ...query, now, force: true, background: true
        }, hit);
        return { range, query, ...result, refreshed: !result.paused && !result.error, error: result.error || null };
      } catch (error) {
        return { range, query, snapshot: hit || null, refreshed: false, error };
      }
    }).finally(function () { delete monthInFlight[key]; });
    monthInFlight[key] = task;
    return task;
  }

  async function runSync() {
    const prefs = await NS.store.getPrefs();
    if (prefs.autoSync === false) return;
    // 页面能探测字段。无云效标签时 worker 仅沿用已确认账号的映射，无法验证就不查。
    const ctx = NS.detect ? await NS.detect.context(true) : await NS.store.getContext();
    if (!ctx || !ctx.userId || !ctx.orgId || ctx.stale) return;
    const org = String(ctx.orgId);
    const sameAccount = current => current && String(current.orgId) === org &&
      String(current.userId) === String(ctx.userId);
    if (!NS.detect && !sameAccount(await NS.api.me())) return;
    const [map, members, groups, contacts] = await Promise.all([
      NS.detect ? NS.detect.fieldMap() : NS.store.getFieldMap(org),
      NS.store.getMembers(org), NS.store.getGroups(org), NS.store.getContacts(org)
    ]);
    if (!map) return;
    const personal = buildScope(ctx, prefs, undefined, members, contacts, map);
    const ids = [...new Set(groups.flatMap(group => group.memberIds))];
    const scopes = [personal];
    if (ids.length) scopes.push(buildScope(ctx, prefs, ids.includes(ctx.userId), ids, contacts, map));

    const beforeSave = async function () {
      const [current, settings] = await Promise.all([NS.store.getContext(), NS.store.getPrefs()]);
      if (!sameAccount(current) || settings.autoSync === false) throw new Error('账号或同步设置已变更');
    };
    const batch = new Map();
    const results = await Promise.all(scopes.map(scope =>
      refreshThisMonthIfNeeded(scope, prefs, { beforeSave, batch, concurrency: CONCURRENCY })
    ));
    for (const result of results) {
      if (result.error) console.warn('[YXWT] 本月同步未完成');
    }
    return results;
  }

  let syncing;
  function syncCurrentMonth() {
    if (!syncing) {
      const task = typeof navigator !== 'undefined' && navigator.locks
        ? navigator.locks.request('yxwt-month-sync', { ifAvailable: true }, lock => lock && runSync())
        : runSync();
      syncing = task.finally(function () { syncing = null; });
    }
    return syncing;
  }

  NS.rangeData = {
    SYNC_MINUTES, syncCurrentMonth, loadSnapshot, selectSnapshot,
    FINISH_PAD_DAYS: FINISH_PAD_DAYS,
    rangeFromPrefs: rangeFromPrefs,
    currentMonthRange: currentMonthRange,
    isSameLocalDay: isSameLocalDay,
    resolve: resolve,
    cacheKey: cacheKey,
    readSnapshot: readSnapshot,
    fetchSnapshot: fetchSnapshot,
    refreshThisMonthIfNeeded: refreshThisMonthIfNeeded
  };
})();
