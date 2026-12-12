/**
 * YXWT.teamPanel —— 独立的小组工时统计模块。
 * 只查询用户自定义小组中的成员；没有小组时不发工时统计请求。
 */
(function () {
  'use strict';

  const NS = (window.YXWT = window.YXWT || {});
  const U = NS.util;
  const HOST_ID = 'yxwt-team-host';
  const QUERY_CONCURRENCY = 6;
  const CSS = [
    '.tmt-mask.yx-hide{display:none !important;}',
    '.tmt-panel{max-width:1320px;height:min(920px,calc(100dvh - 56px));border-radius:18px;}',
    '.tmt-logo{width:36px;height:36px;display:grid;place-items:center;border-radius:10px;',
    '  background:var(--yx-accent);color:var(--yx-on-accent);font-weight:700;}',
    '.tmt-heading{min-width:0;}.tmt-heading .yx-title{font-size:17px;}',
    '.tmt-org{display:block;max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;',
    '  color:var(--yx-text-dim);font-size:12px;}',
    '.tmt-filter{display:flex;flex-direction:column;gap:8px;padding:12px 18px;',
    '  background:var(--yx-surface);border-bottom:1px solid var(--yx-border);}',
    '.tmt-filter .yx-row{gap:7px;}',
    '.tmt-filter .yx-seg{flex-wrap:wrap;}',
    '.tmt-filter .yx-seg button{height:30px;}',
    '.tmt-date{width:132px;}',
    '.tmt-filterrow{justify-content:space-between;align-items:flex-start;}',
    '.tmt-advanced{border:1px solid var(--yx-border);border-radius:8px;padding:8px 10px;}',
    '.tmt-advanced summary,.tmt-transfer summary{cursor:pointer;color:var(--yx-text-dim);}',
    '.tmt-advanced form,.tmt-transfer .yx-row{margin-top:8px;}',
    '.tmt-layout{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:14px;align-items:start;}',
    '.tmt-layout.is-bonus{display:block;}.tmt-layout.is-bonus .tmt-side{display:none;}',
    '.tmt-panel .yx-head,.tmt-reporthead{flex-wrap:wrap;}',
    '.tmt-reporthead .yx-seg button{height:30px;font-size:14px;font-weight:600;}',
    '@media(max-width:540px){.tmt-heading{flex:1 1 calc(100% - 72px);}}',
    '.tmt-side,.tmt-report{min-width:0;}',
    '.tmt-side{display:flex;flex-direction:column;gap:10px;}',
    '.tmt-sidehead,.tmt-reporthead{display:flex;align-items:center;gap:8px;justify-content:space-between;}',
    '.tmt-sidehead h2,.tmt-reporthead h2{font-size:14px;margin:0;}',
    '.tmt-reporthead h2{font-size:16px;white-space:nowrap;}',
    '.tmt-transfer{margin-top:6px;padding-top:9px;border-top:1px solid var(--yx-border);}',
    '.tmt-groupitem{display:flex;align-items:center;gap:6px;padding:8px 0;',
    '  border-bottom:1px solid var(--yx-border);}',
    '.tmt-groupitem:last-child{border-bottom:0;}',
    '.tmt-groupname{font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.tmt-sidehint{font-size:11px;color:var(--yx-text-dim);line-height:1.5;}',
    '.tmt-editor{display:flex;flex-direction:column;gap:9px;border-color:var(--yx-accent);}',
    '.tmt-editor h3{margin:0;font-size:13px;}',
    '.tmt-editor .yx-input{width:100%;}',
    '.tmt-people{max-height:230px;overflow:auto;border:1px solid var(--yx-border);',
    '  border-radius:8px;padding:3px 7px;}',
    '.tmt-person{display:flex;align-items:center;gap:7px;min-height:30px;padding:3px;',
    '  border-bottom:1px solid var(--yx-border);}',
    '.tmt-person:last-child{border-bottom:0;}',
    '.tmt-person label{min-width:0;display:flex;align-items:center;gap:7px;cursor:pointer;}',
    '.tmt-person span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.tmt-manual{display:grid;grid-template-columns:1fr 1fr;gap:6px;}',
    '.tmt-manual button{grid-column:1/-1;}',
    '.tmt-score{display:flex;flex-direction:column;gap:11px;}',
    '.tmt-scorecard{background:var(--yx-surface);border:1px solid var(--yx-border);',
    '  border-radius:12px;overflow:hidden;}',
    '.tmt-scoretop{display:grid;grid-template-columns:40px minmax(0,1fr) auto auto;',
    '  gap:12px;align-items:center;width:100%;padding:14px 16px;border:0;',
    '  background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;}',
    '.tmt-scoretop:hover{background:var(--yx-surface-2);}',
    '.tmt-scoretop:focus-visible{outline:2px solid var(--yx-accent);outline-offset:-2px;}',
    '.tmt-scoretitle{display:block;}',
    '.tmt-reportactions{display:flex;align-items:center;justify-content:flex-end;gap:6px;flex-wrap:wrap;}',
    '.tmt-expand{color:var(--yx-accent);font-size:12px;white-space:nowrap;}',
    '.tmt-rank{width:32px;height:32px;display:grid;place-items:center;border-radius:9px;',
    '  color:var(--yx-accent);background:var(--yx-accent-soft);font-weight:700;}',
    '.tmt-rank.is-incomplete{color:var(--yx-warn);background:var(--yx-surface-2);}',
    '.tmt-scoretitle{font-weight:650;font-size:14px;}',
    '.tmt-metrics{display:flex;gap:15px;justify-content:flex-end;font-size:12px;}',
    '.tmt-metrics>span{display:grid;min-width:50px;}',
    '.tmt-metrics strong{font-size:20px;color:var(--yx-text);font-variant-numeric:tabular-nums;}',
    '.tmt-metrics .is-main strong{color:var(--yx-accent);}',
    '.tmt-members{border-top:1px solid var(--yx-border);padding:3px 14px 8px;}',
    '.tmt-member{display:grid;grid-template-columns:minmax(0,1fr) 90px 90px 62px;',
    '  gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--yx-border);font-size:12px;}',
    '.tmt-member:last-child{border-bottom:0;}',
    '.tmt-member > :not(:first-child){text-align:right;font-variant-numeric:tabular-nums;}',
		'.tmt-memberlink{justify-self:start;max-width:100%;white-space:normal;text-align:left;color:var(--yx-accent);}',
		'.tmt-taskdetails{overflow:auto;padding:10px;background:var(--yx-surface-2);}',
		'.tmt-taskdetails[hidden]{display:none;}',
		'.tmt-tasktable{width:100%;border-collapse:collapse;font-size:12px;}',
		'.tmt-tasktable th,.tmt-tasktable td{padding:8px;text-align:left;border-bottom:1px solid var(--yx-border);}',
		'.tmt-tasktable td:first-child{min-width:180px;overflow-wrap:anywhere;}',
		'.tmt-tasktable :is(th,td):nth-child(3){white-space:nowrap;font-variant-numeric:tabular-nums;}',
		'.tmt-tasktable a{color:var(--yx-accent);}',
    '.tmt-member.is-head{color:var(--yx-text-dim);font-size:11px;}',
    '.tmt-member.is-failed{color:var(--yx-warn);}',
    '.tmt-note{font-size:12px;color:var(--yx-text-dim);line-height:1.55;overflow-wrap:anywhere;}',
    '.tmt-alert{padding:9px 11px;border-radius:8px;background:var(--yx-surface-2);',
    '  color:var(--yx-warn);font-size:12px;}',
    '.tmt-empty{padding:44px 20px;text-align:center;display:flex;flex-direction:column;',
    '  align-items:center;gap:10px;color:var(--yx-text-dim);}',
    '.tmt-empty strong{font-size:16px;color:var(--yx-text);}',
    '.tmt-footmsg{font-size:12px;color:var(--yx-text-dim);}',
    '@media(max-width:820px){.tmt-layout{grid-template-columns:1fr;}.tmt-scoretop{grid-template-columns:36px minmax(0,1fr) auto;}',
    '  .tmt-metrics{grid-column:2;justify-content:flex-start;}.tmt-expand{grid-column:3;grid-row:1/3;}',
    '  .tmt-member{grid-template-columns:minmax(0,1fr) 48px 48px 35px;}}',
    '@media(max-width:600px){.tmt-panel{height:100dvh;max-height:100dvh;}.tmt-filter{padding:10px 12px;}',
    '  .tmt-reportactions .yx-sub{width:100%;text-align:right;}.tmt-reporthead{margin-bottom:6px;}',
    '  .tmt-panel .yx-head,.tmt-panel .yx-body{padding-inline:12px;}.tmt-org{max-width:none;}}'
  ].join('\n');

  const state = {
    mounted: false,
    open: false,
    loading: false,
    paused: false,
    importing: false,
    ctx: null,
    prefs: {},
    groups: [],
    expandedGroupIds: Object.create(null),
    expandedMembers: new Set(),
    contacts: {},
    rangeKey: '',
    start: '',
    end: '',
    dateBasis: 'planEnd',
    dateDraft: null,
    filtersOpen: false,
    basis: 'est',
    rankMode: 'total',
    showBonus: false,
    bonus: null,
    savedCents: null,
    scope: null,
    snapshot: null,
    error: '',
    rangeError: '',
    progress: null,
    editingId: null,
    editName: '',
    editIds: [],
    saving: false,
    memberSearch: '',
    initSeq: 0,
    reqSeq: 0,
    loadController: null,
    scrollLock: null
  };
  const refs = {};

  function el(tag, cls, value) {
    return NS.ui.h(tag, { class: cls || '', text: value == null ? '' : String(value) });
  }

  function add(parent) {
    for (let i = 1; i < arguments.length; i++) {
      if (arguments[i]) parent.appendChild(arguments[i]);
    }
    return parent;
  }

  function clear(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
    return node;
  }

  function button(label, click, cls) {
    const b = el('button', 'yx-btn' + (cls ? ' ' + cls : ''), label);
    b.type = 'button';
    b.onclick = click;
    return b;
  }

  function input(type, value, placeholder, cls) {
    const node = el('input', 'yx-input' + (cls ? ' ' + cls : ''));
    node.type = type;
    node.value = value || '';
    if (placeholder) node.placeholder = placeholder;
    return node;
  }

  function note(message, cls) {
    return el('div', cls || 'tmt-note', message);
  }

  function toast(message, type) {
    NS.ui.toast(refs.root, message, type || 'info');
  }

  function errorText(error) {
    const value = error && error.message ? String(error.message) : String(error || '未知错误');
    return value === 'YXWT_NOT_LOGGED_IN' ? '未登录云效或登录已过期' : value;
  }

  function hours(value) {
    return value == null ? '—' : Number(value) + 'h';
  }

  function lockScroll() {
    const html = document.documentElement;
    const body = document.body;
    state.scrollLock = { html: html ? html.style.overflow : '', body: body ? body.style.overflow : '' };
    if (html) html.style.overflow = 'hidden';
    if (body) body.style.overflow = 'hidden';
  }

  function unlockScroll() {
    if (!state.scrollLock) return;
    if (document.documentElement) document.documentElement.style.overflow = state.scrollLock.html;
    if (document.body) document.body.style.overflow = state.scrollLock.body;
    state.scrollLock = null;
  }

  function ensureMounted() {
    if (state.mounted) return;
    const mounted = NS.ui.mount(HOST_ID, { modal: true });
    refs.root = mounted.root;
    refs.host = mounted.host;
    const style = document.createElement('style');
    style.textContent = CSS;
    refs.root.appendChild(style);
    const mask = el('div', 'yx-mask tmt-mask yx-hide');
    mask.onclick = function (event) { if (event.target === mask) close(); };
    const panel = el('div', 'yx-panel tmt-panel');
    refs.dialog = panel;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', HOST_ID + '-title');
    const head = el('div', 'yx-head');
    const title = el('h1', 'yx-title', '小组工时统计');
    title.id = HOST_ID + '-title';
    title.tabIndex = -1;
    refs.title = title;
    refs.org = el('span', 'tmt-org', '正在识别组织…');
    refs.display = button('大屏模式', null);
    refs.display.disabled = true;
    add(head,
      add(el('span', 'tmt-logo'), NS.ui.icon('users', 20)),
      add(el('div', 'tmt-heading'), title, refs.org),
      el('span', 'yx-grow'),
      refs.display,
      button('个人统计', openPersonal, 'is-ghost'),
      button('关闭', close, 'is-ghost')
    );
    refs.filters = el('div', 'tmt-filter');
    refs.body = el('div', 'yx-body');
    const foot = el('div', 'yx-foot');
    refs.foot = el('span', 'tmt-footmsg', '自定义小组只保存在本机当前浏览器。');
    refs.foot.setAttribute('role', 'status');
    add(foot, refs.foot);
    add(panel, head, refs.filters, refs.body, foot);
    add(mask, panel);
    refs.root.appendChild(mask);
    refs.mask = mask;
    refs.keydown = function (event) {
      if (!state.open || (event.key !== 'Escape' && event.key !== 'Esc')) return;
      if (refs.closeDisplay || refs.root.querySelector('.yx-dlgmask')) return;
      event.stopPropagation();
      close();
    };
    document.addEventListener('keydown', refs.keydown, true);
    NS.store.onChange(function (config) {
      NS.ui.setTheme(refs.host, config.prefs.theme);
      if (!state.open || !state.ctx) return;
      const orgId = state.ctx.orgId;
      const previous = state.prefs;
      state.prefs = config.prefs;
      if (!NS.stats.taskScopeChanged(previous, state.prefs, orgId)) return;
      // 保留右侧编辑中的小组与成员搜索，只按当前快照重算排名。
      renderFilters();
      renderReport();
    }, function (snapshots) {
      if (!state.open || state.loading || state.paused || !state.scope || !state.snapshot) return;
      const latest = NS.rangeData.selectSnapshot(snapshots, state.scope, currentQuery());
      if (!latest || latest.savedAt <= state.snapshot.savedAt) return;
      state.snapshot = latest;
      state.error = '';
      renderReport();
      renderFoot();
    });
    state.mounted = true;
  }

  function close() {
    if (!state.open) return;
    resetReport();
    state.open = false;
    cancelLoad();
    state.initSeq++;
    state.loading = false;
    state.progress = null;
    state.saving = false;
    state.importing = false;
    refs.mask.classList.add('yx-hide');
    unlockScroll();
    if (refs.restoreFocus) refs.restoreFocus();
  }

  function showOrgChanged() {
    resetReport();
    cancelLoad();
    state.initSeq++;
    state.loading = false;
    state.saving = false;
    state.importing = false;
    state.ctx = null;
    state.groups = [];
    state.contacts = {};
    state.scope = null;
    state.snapshot = null;
    state.editingId = null;
    state.error = '云效账号或组织已切换，请重新打开小组统计。';
    refs.org.textContent = '账号或组织已切换';
    render();
  }

  function cancelLoad() {
    state.paused = false;
    if (state.loadController) {
      state.loadController.abort();
      state.loadController = null;
    }
    return ++state.reqSeq;
  }

  async function ensureCurrentOrg(orgId, token) {
    const current = await NS.detect.context(true);
    if (!state.open || token !== state.initSeq) return false;
    if (current && current.stale) throw new Error('当前组织身份暂不可验证，请稍后重试。');
    if (String((current && current.orgId) || '') === String(orgId || '') &&
        current.userId === state.ctx.userId) return true;
    showOrgChanged();
    return false;
  }

  function openPersonal() {
    close();
    NS.panel.open();
  }

  function selectedIds() {
    const seen = Object.create(null);
    const ids = [];
    state.groups.forEach(function (group) {
      (group.memberIds || []).forEach(function (id) {
        const key = String(id || '');
        if (!key || seen[key]) return;
        seen[key] = true;
        ids.push(key);
      });
    });
    return ids.sort();
  }

  function selectedKey() {
    return JSON.stringify(selectedIds());
  }

  function rememberFilters(patch) {
    NS.store.setPanelState(state.ctx, 'team', patch).catch(error => {
      toast('本次选择已生效，保存筛选失败：' + errorText(error), 'error');
    });
  }

  function applyRangePreset(preset) {
    if (!state.ctx) return;
    if (!state.rangeError && state.rangeKey === preset.key &&
        state.start === preset.start && state.end === preset.end) return;
    state.rangeKey = preset.key;
    state.start = preset.start;
    state.end = preset.end;
    state.dateDraft = null;
    state.rangeError = '';
    state.filtersOpen = false;
    rememberFilters({ range: preset, defaultRange: state.prefs.defaultRange });
    if (!selectedIds().length) renderFilters();
    load(true);
  }

  function onCustomDate(start, end) {
    if (!start || !end || start > end) {
      state.rangeError = !start || !end ? '请选择完整的开始和结束日期。' : '开始日期不能晚于结束日期。';
      renderFilters();
      return;
    }
    applyRangePreset({ key: 'custom', start, end });
  }

  function renderFilters() {
    if (!refs.filters) return;
    const active = refs.root.activeElement;
    const focusKey = active && active.dataset.focusKey;
    const box = clear(refs.filters);
    const row = el('div', 'yx-row tmt-filterrow');
    const period = { key: state.rangeKey, start: state.start, end: state.end,
      onChange: applyRangePreset, disabled: !state.ctx };
    const presets = NS.period.picker(period);
    const refresh = button(state.loading ? '暂停查询' : state.paused ? '继续查询' : '刷新', function () {
      if (!state.loading) return load(false, null, state.paused);
      state.loadController.abort('pause');
      refresh.textContent = '正在暂停…';
      refresh.disabled = true;
    }, state.paused ? 'is-primary' : '');
    refresh.dataset.focusKey = 'refresh';
    refresh.disabled = !state.groups.length || !selectedIds().length || !state.start || !state.end;
    const sort = el('select', 'yx-select');
    sort.dataset.focusKey = 'rank';
    [['est', '预计工时'], ['act', '实际工时']].forEach(function ([key, label]) {
      const item = el('option', '', label);
      item.value = key;
      add(sort, item);
    });
    sort.value = state.basis;
    sort.disabled = !state.ctx;
    sort.onchange = function () {
      state.basis = sort.value;
      rememberFilters({ basis: state.basis });
      renderReport();
    };
    const rankMode = el('div', 'yx-seg');
    rankMode.setAttribute('role', 'group');
    rankMode.setAttribute('aria-label', '小组排名方式');
    for (const [key, label] of [['total', '总工时'], ['average', '人均工时']]) {
      const selected = state.rankMode === key;
      const control = button(label, function () {
        if (state.rankMode === key) return;
        state.rankMode = key;
        renderFilters();
        renderReport();
        NS.store.setPrefs({ teamRankMode: key }).catch(function (error) {
          toast('本次切换已生效，保存排名方式失败：' + errorText(error), 'error');
        });
      });
      control.className = selected ? 'is-on' : '';
      control.dataset.focusKey = 'rank-' + key;
      control.setAttribute('aria-pressed', String(selected));
      add(rankMode, control);
    }
    const status = NS.ui.taskScopeButton({
      root: refs.root,
      prefs: state.prefs,
      orgId: state.ctx && state.ctx.orgId,
      rows: () => state.snapshot ? state.snapshot.rows : [],
      disabled: !state.ctx
    });
    add(row, presets, add(el('div', 'yx-row'), status,
      add(el('label', 'yx-row'), el('span', 'yx-label', '排名口径'), sort),
      state.showBonus ? el('span', 'yx-sub', '奖金按人均工时排名') : rankMode, refresh));
    add(box, row);

    const advanced = el('details', 'tmt-advanced');
    advanced.open = state.filtersOpen;
    advanced.ontoggle = function () {
      if (advanced.isConnected) state.filtersOpen = advanced.open;
    };
    const title = el('summary', '', '日期与口径');
    title.dataset.focusKey = 'advanced';
    const form = el('form', 'yx-row');
    add(form, NS.period.more(period));
    const draft = state.dateDraft || (state.dateDraft = { start: state.start, end: state.end });
    for (const [key, label] of [['start', '开始日期'], ['end', '结束日期']]) {
      const control = input('date', draft[key], '', 'tmt-date');
      control.dataset.focusKey = key;
      control.oninput = function () { draft[key] = control.value; };
      if (state.rangeError) control.setAttribute('aria-invalid', 'true');
      add(form, add(el('label', 'yx-row'), el('span', 'yx-label', label), control));
    }
    const apply = button('应用日期');
    apply.type = 'submit';
    apply.dataset.focusKey = 'dates';
    form.onsubmit = function (event) {
      event.preventDefault();
      onCustomDate(draft.start, draft.end);
    };
    const dateBasis = el('select', 'yx-select');
    dateBasis.dataset.focusKey = 'basis';
    for (const [key, label] of [['planEnd', '计划完成时间'], ['finishTime', '实际完成时间'], ['planStart', '计划开始时间']]) {
      const item = el('option', '', label);
      item.value = key;
      add(dateBasis, item);
    }
    dateBasis.value = state.dateBasis;
    dateBasis.disabled = !state.ctx;
    dateBasis.onchange = function () {
      state.dateBasis = dateBasis.value;
      rememberFilters({ dateBasis: state.dateBasis });
      load(true);
    };
    add(form, apply, add(el('label', 'yx-row'), el('span', 'yx-label', '归集口径'), dateBasis));
    if (state.rangeError) add(form, note(state.rangeError, 'tmt-alert'));
    add(box, add(advanced, title, form));
    if (focusKey) {
      const control = box.querySelector('[data-focus-key="' + focusKey + '"]') ||
        (focusKey === 'dates' && title);
      if (control && !control.disabled) control.focus({ preventScroll: true });
    }
  }

  function render() {
    renderFilters();
    const body = clear(refs.body);
    const layout = refs.layout = el('div', 'tmt-layout');
    refs.side = el('div', 'tmt-side');
    refs.report = el('div', 'tmt-report');
    add(layout, refs.report, refs.side);
    add(body, layout);
    renderSide();
    renderReport();
    renderFoot();
  }

  function renderSide() {
    const side = clear(refs.side);
    const list = el('div', 'yx-card');
    const head = el('div', 'tmt-sidehead');
    const create = button('新建小组', function () { startEdit(null); }, 'is-primary is-sm');
    create.disabled = !state.ctx;
    add(head, el('h2', '', '管理小组'), create);
    add(list, head);
		const transfer = el('div', 'yx-row')
		const exportButton = button('导出小组配置', exportGroups, 'is-sm')
		const importButton = button('导入小组配置', () => file.click(), 'is-sm')
		const file = input('file')
		file.accept = '.json,application/json'
		file.hidden = true
		file.setAttribute('aria-label', '选择小组配置文件')
		const orgId = state.ctx && state.ctx.orgId
		const token = state.initSeq
		file.onchange = () => importGroups(file.files && file.files[0], orgId, token)
		exportButton.disabled = !orgId || !state.groups.length || state.saving
		importButton.disabled = !orgId || state.saving
		add(transfer, exportButton, importButton, file)
    const config = el('details', 'tmt-transfer');
    add(config, el('summary', '', '导入或导出配置'), transfer);
    state.groups.forEach(function (group) {
      const item = el('div', 'tmt-groupitem');
      const name = el('span', 'tmt-groupname', group.name);
      name.title = group.name;
      add(item,
        name,
        el('span', 'yx-grow'),
        el('span', 'yx-sub', group.memberIds.length + ' 人'),
        button('编辑', function () { startEdit(group); }, 'is-sm'),
        button('删除', function () { deleteGroup(group); }, 'is-ghost is-sm')
      );
      add(list, item);
    });
    add(list, config);
    add(side, list);
    if (state.editingId !== null) renderEditor();
    add(side, note('成员可加入多个组；每组独立统计，组间有重叠时不要把各组总工时相加。', 'tmt-sidehint'));
  }

	async function exportGroups() {
		const token = state.initSeq
		const orgId = state.ctx && state.ctx.orgId
		try {
			if (!await ensureCurrentOrg(orgId, token)) return
			const config = await NS.store.exportGroupConfig(orgId)
			if (!state.open || token !== state.initSeq) return
			U.downloadText('云效小组配置_' + orgId + '.json', JSON.stringify(config, null, 2), 'application/json;charset=utf-8')
			toast('已导出小组及成员 ID、姓名', 'success')
		} catch (error) {
			if (state.open && token === state.initSeq) toast('导出失败：' + errorText(error), 'error')
		}
	}

	async function importGroups(file, orgId, token) {
		if (!file || state.saving || !state.open || token !== state.initSeq) return
		state.saving = true
		renderSide()
		try {
			if (file.size > 2 * 1024 * 1024) throw new Error('配置文件不能超过 2 MB')
			const data = NS.store.validateGroupConfig(orgId, JSON.parse((await file.text()).replace(/^\uFEFF/, '')))
			if (!await ensureCurrentOrg(orgId, token)) return
			const confirmed = await NS.ui.confirmDialog(refs.root, {
				title: '导入小组配置',
				body: '导入 ' + data.groups.length + ' 个小组、' + data.members.length +
					' 位成员（ID 和姓名）。同 ID 小组更新，其他小组保留；成员同步写入设置页通讯录。',
				okText: '导入'
			})
			if (!confirmed || !await ensureCurrentOrg(orgId, token)) return
			const result = await NS.store.importGroupConfig(orgId, data)
			if (!state.open || token !== state.initSeq) return
			state.groups = result.groups
			state.contacts = result.contacts
			state.editingId = null
			state.editIds = []
			state.scope = null
			state.snapshot = null
			state.error = ''
			render()
			load(true)
			toast('小组已导入，成员 ID 和姓名已写入通讯录', 'success')
		} catch (error) {
			if (state.open && token === state.initSeq) toast('导入失败：' + errorText(error), 'error')
		} finally {
			if (state.open && token === state.initSeq) {
				state.saving = false
				renderSide()
			}
		}
	}

  function startEdit(group) {
    if (state.saving) return;
    state.editingId = group ? group.id : '';
    state.editName = group ? group.name : '';
    state.editIds = group ? group.memberIds.slice() : [];
    state.memberSearch = '';
    renderSide();
    if (refs.editNameInput) refs.editNameInput.focus();
  }

  function cancelEdit() {
    if (state.saving) return;
    state.editingId = null;
    state.editIds = [];
    renderSide();
  }

  function renderEditor() {
    const editor = el('div', 'yx-card tmt-editor');
    add(editor, el('h3', '', state.editingId ? '编辑小组' : '新建小组'));
    const name = input('text', state.editName, '小组名称，如研发一组');
    name.maxLength = 60;
    name.setAttribute('aria-label', '小组名称');
    name.oninput = function () { state.editName = name.value; };
    refs.editNameInput = name;
    add(editor, name);

    const search = input('search', state.memberSearch, '搜索姓名或成员 ID');
    search.setAttribute('aria-label', '搜索小组成员');
    add(editor, search);
    const list = el('div', 'tmt-people');
    const candidates = Object.create(null);
    Object.keys(state.contacts || {}).forEach(function (id) {
      candidates[id] = (state.contacts[id] && state.contacts[id].name) || id;
    });
    if (state.ctx && state.ctx.userId) candidates[String(state.ctx.userId)] = (state.ctx.name || '我') + '（我）';
    state.editIds.forEach(function (id) { if (!candidates[id]) candidates[id] = id; });
    const entries = [];
    Object.keys(candidates).sort(function (a, b) {
      return candidates[a].localeCompare(candidates[b], 'zh-Hans-CN');
    }).forEach(function (id) {
      const row = el('div', 'tmt-person');
      const label = el('label', '');
      const checkbox = el('input', '');
      checkbox.type = 'checkbox';
      checkbox.setAttribute('aria-label', '选择' + candidates[id]);
      checkbox.checked = state.editIds.indexOf(id) >= 0;
      checkbox.onchange = function () {
        const index = state.editIds.indexOf(id);
        if (checkbox.checked && index < 0) state.editIds.push(id);
        if (!checkbox.checked && index >= 0) state.editIds.splice(index, 1);
        if (refs.editCount) refs.editCount.textContent = '已选 ' + state.editIds.length + ' 人';
      };
      add(label, checkbox, el('span', '', candidates[id]));
      label.title = id;
      add(row, label);
      add(list, row);
      entries.push({ node: row, text: (candidates[id] + ' ' + id).toLowerCase() });
    });
    if (!entries.length) add(list, note('通讯录为空。可从当前视图导入同事，或手动填写成员 ID。'));
    const noMatch = note('没有匹配的成员');
    noMatch.classList.add('yx-hide');
    add(list, noMatch);
    search.oninput = function () {
      state.memberSearch = search.value;
      const key = search.value.trim().toLowerCase();
      let shown = 0;
      entries.forEach(function (entry) {
        const visible = !key || entry.text.includes(key);
        entry.node.classList.toggle('yx-hide', !visible);
        if (visible) shown++;
      });
      noMatch.classList.toggle('yx-hide', !key || shown > 0);
      list.scrollTop = 0;
    };
    search.oninput();
    add(editor, list);
    refs.editCount = note('已选 ' + state.editIds.length + ' 人');
    add(editor, refs.editCount);
    const importBtn = button(state.importing ? '正在扫描视图…' : '从当前视图导入同事', importMembers, 'is-sm');
    importBtn.disabled = state.importing;
    importBtn.title = '扫描当前项目或视图最多 600 条工作项的负责人，不包含没有任务的成员';
    add(editor, importBtn);

    const manual = el('div', 'tmt-manual');
    const manualId = input('text', '', '成员 ID');
    const manualName = input('text', '', '姓名（可选）');
    manualId.maxLength = 128;
    manualName.maxLength = 80;
    add(manual, manualId, manualName, button('按成员 ID 添加', async function () {
      const token = state.initSeq;
      const orgId = state.ctx && state.ctx.orgId;
      const id = manualId.value.trim();
      if (!id || id.length > 128 || /\s|[\u0000-\u001f\u007f]/.test(id) ||
        id === '__proto__' || id === 'constructor' || id === 'prototype') {
        toast('请输入有效的成员 ID（不含空格或控制字符）。', 'error');
        return;
      }
      const displayName = manualName.value.trim() || id;
      try {
        if (!await ensureCurrentOrg(orgId, token)) return;
        await NS.store.addContacts(orgId, { identifier: id, displayName: displayName });
        const contacts = await NS.store.getContacts(orgId);
        if (!state.open || token !== state.initSeq) return;
        state.contacts = contacts;
        if (state.editIds.indexOf(id) < 0) state.editIds.push(id);
        renderSide();
      } catch (error) {
        if (state.open && token === state.initSeq) toast('添加成员失败：' + errorText(error), 'error');
      }
    }, 'is-sm'));
    add(editor, manual);
    const actions = el('div', 'yx-row');
    const save = button(state.saving ? '正在保存…' : '保存小组', saveGroup, 'is-primary');
    save.disabled = state.saving;
    add(actions, save, button('取消', cancelEdit, 'is-ghost'));
    add(editor, actions);
    add(refs.side, editor);
  }

  async function importMembers() {
    if (state.importing || !state.ctx) return;
    const token = state.initSeq;
    const ctx = state.ctx;
    state.importing = true;
    renderSide();
    try {
      if (!await ensureCurrentOrg(ctx.orgId, token)) return;
      const result = await NS.memberSource.importCurrentView(ctx);
      const contacts = await NS.store.getContacts(ctx.orgId);
      if (!state.open || token !== state.initSeq) return;
      state.contacts = contacts;
      renderSide();
      if (!result.totalCount) toast('当前视图没有扫到负责人', 'info');
      else if (!result.colleagueCount) toast('当前视图只有自己的工作项，请切换项目列表或其他视图。', 'info');
      else toast('导入 ' + result.colleagueCount + ' 位同事' +
        (result.truncated ? '；只扫描了前 600 条工作项' : ''), 'success');
    } catch (error) {
      if (state.open && token === state.initSeq) toast('导入失败：' + errorText(error), 'error');
    } finally {
      if (state.open && token === state.initSeq) {
        state.importing = false;
        renderSide();
      }
    }
  }

  async function saveGroup() {
    if (state.saving) return;
    const token = state.initSeq;
    const orgId = state.ctx && state.ctx.orgId;
    const name = state.editName.trim().replace(/\s+/g, ' ');
    if (!name) { toast('请填写小组名称。', 'error'); return; }
    if (!state.editIds.length) { toast('请至少选择一位成员。', 'error'); return; }
    if (state.groups.some(function (group) {
      return group.name === name && group.id !== state.editingId;
    })) { toast('已有同名小组，请换一个名称。', 'error'); return; }
    const before = selectedKey();
    const next = state.groups.map(function (group) {
      return group.id === state.editingId
        ? { id: group.id, name: name, memberIds: state.editIds.slice() }
        : group;
    });
    if (!state.editingId) {
      const id = 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      next.push({ id: id, name: name, memberIds: state.editIds.slice() });
    }
    state.saving = true;
    renderSide();
    try {
      if (!await ensureCurrentOrg(orgId, token)) return;
      const groups = await NS.store.setGroups(orgId, next);
      if (!state.open || token !== state.initSeq) return;
      state.groups = groups;
      state.editingId = null;
      state.editIds = [];
      if (selectedKey() !== before) {
        state.scope = null;
        state.snapshot = null;
        state.error = '';
        render();
        load(true);
      } else {
        render();
      }
      toast('小组已保存', 'success');
    } catch (error) {
      if (state.open && token === state.initSeq) toast('保存小组失败：' + errorText(error), 'error');
    } finally {
      if (state.open && token === state.initSeq) {
        state.saving = false;
        renderSide();
      }
    }
  }

  async function deleteGroup(group) {
    if (state.saving) return;
    const token = state.initSeq;
    const orgId = state.ctx && state.ctx.orgId;
    const confirmed = await NS.ui.confirmDialog(refs.root, {
      title: '删除小组',
      body: '确定删除「' + group.name + '」吗？只会删除本地小组配置。',
      okText: '删除',
      danger: true
    });
    if (!confirmed || !state.open || token !== state.initSeq) return;
    const before = selectedKey();
    try {
      if (!await ensureCurrentOrg(orgId, token)) return;
      const groups = await NS.store.setGroups(orgId, state.groups.filter(function (item) {
        return item.id !== group.id;
      }));
      if (!state.open || token !== state.initSeq) return;
      state.groups = groups;
      if (state.editingId === group.id) state.editingId = null;
      const membersChanged = selectedKey() !== before;
      if (membersChanged) {
        cancelLoad();
        state.loading = false;
        state.progress = null;
        state.scope = null;
        state.snapshot = null;
        state.error = '';
      }
      render();
      if (state.groups.length && selectedIds().length && membersChanged) load(true);
    } catch (error) {
      if (state.open && token === state.initSeq) toast('删除失败：' + errorText(error), 'error');
    }
  }

  function renderFoot() {
    if (!refs.foot) return;
    const snapshotTime = state.snapshot ? new Date(state.snapshot.savedAt).toLocaleString() : '';
    if (state.loading || state.paused) {
      const progress = state.progress;
      const detail = progress ? progress.done + '/' + progress.total +
        ' 位成员，已取 ' + progress.loaded + ' 条工作项' : '小组成员工时';
      const label = state.loading ? '正在查询' : state.error ? '查询中断' : '查询已暂停';
      refs.foot.textContent = label + ' · ' + detail +
        (snapshotTime ? ' 当前快照 ' + snapshotTime : '');
    } else if (state.rangeError) {
      refs.foot.textContent = '日期范围无效，未查询工时。';
    } else if (state.snapshot) {
      refs.foot.textContent = '本地快照：' + snapshotTime +
        ' · 小组配置仅保存在本机当前浏览器';
    } else {
      refs.foot.textContent = '小组配置仅保存在本机当前浏览器；没有自定义小组时不查询工时。';
    }
  }

  function resetReport() {
    if (refs.closeDisplay) refs.closeDisplay();
    refs.display.onclick = null;
    if (state.showBonus) clear(refs.report);
    state.showBonus = false;
    state.bonus = null;
    state.savedCents = null;
  }

  function switchReport(bonus) {
    if (state.showBonus === bonus) return;
    state.showBonus = bonus;
    refs.body.scrollTop = 0;
    renderFilters();
    renderReport();
    refs.activeTab.focus({ preventScroll: true });
  }

  function renderReport() {
    if (!refs.report) return;
    refs.display.disabled = true;
    refs.display.onclick = null;
    if (!state.groups.length || !selectedIds().length) state.showBonus = false;
    refs.layout.classList.toggle('is-bonus', state.showBonus);
    const report = clear(refs.report);
    const header = el('div', 'tmt-reporthead');
    const actions = el('div', 'tmt-reportactions');
    add(actions, el('span', 'yx-sub', state.start && state.end
      ? state.start + ' 至 ' + state.end : ''));
    const tabs = el('div', 'yx-seg');
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', '小组统计视图');
    for (const [bonus, label] of [[false, '小组排名'], [true, '奖金试算']]) {
      const tab = button(label, () => switchReport(bonus));
      const selected = state.showBonus === bonus;
      tab.className = selected ? 'is-on' : '';
      tab.setAttribute('aria-pressed', String(selected));
      tab.disabled = bonus && (!state.ctx || !selectedIds().length);
      if (selected) refs.activeTab = tab;
      add(tabs, tab);
    }
    add(header, tabs, actions);
    add(report, header);
    if (!state.ctx && state.error) {
      const failure = el('div', 'yx-card tmt-empty');
      add(failure, el('strong', '', '无法读取当前组织'), note(state.error),
        button('重试', function () { close(); open(); }, 'is-primary'));
      add(report, failure);
      return;
    }
    if (!state.ctx) {
      add(report, el('div', 'yx-card tmt-empty', '正在识别当前组织…'));
      return;
    }
    if (!state.groups.length) {
      const empty = el('div', 'yx-card tmt-empty');
      add(empty,
        el('strong', '', '还没有自定义小组'),
        note('新建小组并选入成员后，才会查询这些人的工时并生成排名。'),
        button('新建第一个小组', function () { startEdit(null); }, 'is-primary')
      );
      add(report, empty);
      return;
    }
    if (!selectedIds().length) {
      add(report, el('div', 'yx-card tmt-empty', '请先给小组添加成员。'));
      return;
    }
    if (state.loading && !state.snapshot) {
      const loading = el('div', 'yx-card tmt-empty');
      add(loading, el('strong', '', '正在查询小组工时…'));
      add(report, loading);
      return;
    }
    if (state.paused) {
      const description = state.error || '查询已暂停';
      const previous = state.snapshot && !state.snapshot.memberErrors.length ? '，显示上次完整结果' : '';
      add(report, note(description + previous + '。点击“继续查询”可从已保存的进度恢复。', 'tmt-alert'));
      if (!state.snapshot) return;
    } else if (state.error) {
      const failure = el('div', 'yx-card tmt-empty');
      const message = state.snapshot ? '刷新失败，显示上次结果' : '统计未完成';
      add(failure, el('strong', '', message), note(state.error), button('重新查询', function () {
        load(false);
      }, 'is-primary'));
      add(report, failure);
      if (!state.snapshot) return;
    }
    if (!state.snapshot || !state.scope) {
      add(report, el('div', 'yx-card tmt-empty', '等待加载工时数据…'));
      return;
    }
    const selectedField = state.basis === 'act' ? 'actual' : 'estimated';
    const fieldMissing = !state.scope.fieldMap || !state.scope.fieldMap[selectedField] ||
      !state.scope.fieldMap[selectedField].id;
    const taskScope = NS.stats.taskScopeFor(state.prefs, state.ctx.orgId);
    const rows = NS.stats.filterByTaskScope(state.snapshot.rows, taskScope);
    const summary = NS.teamStats.aggregate(state.groups, state.scope.members, rows, {
      basis: state.basis,
      rankMode: state.rankMode,
      memberErrors: state.snapshot.memberErrors,
      truncated: state.snapshot.truncated || fieldMissing
    });
    const dateLabel = { planEnd: '计划完成时间', finishTime: '实际完成时间', planStart: '计划开始时间' }[state.dateBasis];
    refs.display.disabled = !rows.length;
    refs.display.onclick = function () {
      // 退出投屏时回到工时排名，避免暴露试算金额。保留本次试算方案。
      if (state.showBonus) switchReport(false);
      refs.closeDisplay = NS.display.open({
        root: refs.root, title: '小组工时统计', orgName: state.ctx.orgName,
        start: state.start, end: state.end, dateLabel,
        statusLabel: NS.stats.taskScopeLabel(taskScope), savedAt: state.snapshot.savedAt,
        rows, summary, basis: state.basis, rankMode: state.rankMode, fieldMap: state.scope.fieldMap,
        incomplete: !!(summary.incompleteCount || state.error || state.paused),
        onClose() { refs.closeDisplay = null; }
      });
    };
    const average = state.showBonus || state.rankMode === 'average';
    const statusNote = Array.isArray(taskScope)
      ? '只统计状态为“' + NS.stats.taskScopeLabel(taskScope) + '”的任务。'
      : taskScope === 'completed' ? '只统计有实际完成时间的任务。' : '统计全部任务。';
    add(report, note('按任务的' + dateLabel +
      '归集整条任务的预计和实际工时。' + statusNote +
      (average ? '人均工时按组内去重后的总人数计算，含零工时成员。' : '')));
    if (state.dateBasis === 'finishTime') add(report, note('实际完成口径先按计划完成时间扩展前后各 ' +
      NS.rangeData.FINISH_PAD_DAYS + ' 天查询，再按完成时间过滤；区间外任务可能遗漏。', 'tmt-alert'));
    if (state.scope.fieldWarn) add(report, note(state.scope.fieldWarn, 'tmt-alert'));
    if (fieldMissing) add(report, note('排名使用的工时字段未识别，暂不提供正式排名。', 'tmt-alert'));
    if (summary.incompleteCount) {
      add(report, note(summary.incompleteCount + ' 个小组数据不完整（成员加载失败、未查询、字段缺失或结果截断），暂不参与正式排名。', 'tmt-alert'));
    }
    if (!state.showBonus && taskScope !== 'all' && !summary.groups.some(group => group.count > 0)) {
      const empty = el('div', 'yx-card tmt-empty');
      add(empty, el('strong', '', '当前区间没有符合所选状态的小组任务'),
        note('在上方“任务状态”中选择“全部任务”，或换个日期范围。'));
      add(report, empty);
      return;
    }
    if (state.showBonus) {
      if (!state.bonus) {
        const ctx = state.ctx;
        state.bonus = NS.bonusPanel.create({
          savedCents: state.savedCents,
          // 使用打开面板时已校验的账号，无需为一次本地保存再请求云效。
          saveCents: bonusCents => NS.store.setPanelState(ctx, 'team', { bonusCents })
        });
      }
      const byId = new Map(summary.groups.map(group => [group.id, group]));
      state.bonus.render(report, {
        groups: state.groups.map(group => byId.get(group.id)),
        roster: state.groups, basis: state.basis, query: currentQuery(), taskScope
      });
      return;
    }
    const list = el('div', 'tmt-score');
    const scoreCards = [];
    function setExpanded(view, expanded) {
      view.people.hidden = !expanded;
      view.toggle.setAttribute('aria-expanded', String(expanded));
      view.hint.textContent = expanded ? '收起成员 ▲' : '展开成员 ▼';
      if (expanded) state.expandedGroupIds[view.id] = true;
      else delete state.expandedGroupIds[view.id];
    }
    add(actions,
      button('全部展开', function () {
        scoreCards.forEach(function (view) { setExpanded(view, true); });
      }),
      button('全部收起', function () {
        scoreCards.forEach(function (view) { setExpanded(view, false); });
      })
    );
    summary.groups.forEach(function (group, index) {
      const card = el('div', 'tmt-scorecard');
      const top = el('button', 'tmt-scoretop');
      top.type = 'button';
      const rank = el('span', 'tmt-rank' + (group.complete ? '' : ' is-incomplete'),
        group.complete ? String(group.rank) : '—');
      const name = el('span', '');
      add(name, el('span', 'tmt-scoretitle', group.name),
        el('span', 'yx-sub', group.members.length + ' 人 · ' + group.count + ' 条任务' +
          (average && group.complete ? ' · 合计 ' + group[state.basis] + 'h' : '') +
          (group.complete ? '' : ' · 数据不完整')));
      const metrics = el('span', 'tmt-metrics');
      add(metrics,
        metric(average ? '人均预计' : '预计', average ? group.avgEst : group.est, state.basis === 'est'),
        metric(average ? '人均实际' : '实际', average ? group.avgAct : group.act, state.basis === 'act')
      );
      const hint = el('span', 'tmt-expand');
      add(top, rank, name, metrics, hint);
      add(card, top);
      const people = el('div', 'tmt-members');
      people.id = HOST_ID + '-members-' + index;
      top.setAttribute('aria-controls', people.id);
      const view = { id: group.id, toggle: top, hint: hint, people: people };
      setExpanded(view, !!state.expandedGroupIds[group.id]);
      top.onclick = function () { setExpanded(view, people.hidden); };
      scoreCards.push(view);
      const columns = el('div', 'tmt-member is-head');
      add(columns,
        el('span', '', '成员'),
        el('span', '', '预计工时'),
        el('span', '', '实际工时'),
        el('span', '', '任务')
      );
      add(people, columns);
      group.members.forEach(function (member, memberIndex) {
        const row = el('div', 'tmt-member' + (member.complete ? '' : ' is-failed'));
        const details = el('div', 'tmt-taskdetails');
        details.id = people.id + '-detail-' + memberIndex;
        // 成员可能同时属于多个小组，筛选后排名和成员顺序也可能发生变化。
        const memberKey = JSON.stringify([group.id, member.id]);
        const label = button(member.name + (member.error ? '（加载失败）' : ''), function () {
          if (details.hidden) state.expandedMembers.add(memberKey);
          else state.expandedMembers.delete(memberKey);
          syncDetails();
        }, 'is-ghost is-sm tmt-memberlink');
        function syncDetails() {
          details.hidden = !state.expandedMembers.has(memberKey);
          if (!details.hidden && !details.firstChild) renderMemberTasks(details, member, rows);
          label.setAttribute('aria-expanded', String(!details.hidden));
        }
        syncDetails();
        label.setAttribute('aria-controls', details.id);
        label.title = member.error || member.id;
        add(row,
          label,
          el('span', '', member.error ? '—' : hours(member.est)),
          el('span', '', member.error ? '—' : hours(member.act)),
          el('span', '', member.error ? '—' : member.count)
        );
        add(people, row, details);
      });
      add(card, people);
      add(list, card);
    });
    add(report, list);
  }

	function renderMemberTasks(container, member, rows) {
		add(container, note(member.name + ' · ID：' + member.id + ' · ' + state.start + ' 至 ' + state.end))
		if (!member.complete) add(container, note(member.error || '数据不完整，以下仅展示已加载的任务。', 'tmt-alert'))
		const tasks = rows.filter(row => String(row.assigneeId || '') === member.id)
		if (!tasks.length) {
			add(container, note(member.complete ? '当前范围内没有任务。' : '暂无可展示的任务，请重新查询。'))
			return
		}
		add(container, note(tasks.length + ' 条任务 · 预计 ' + hours(member.est) + ' · 实际 ' + hours(member.act)))
		const table = el('table', 'tmt-tasktable')
		const head = el('tr')
		const titles = ['任务', '项目', '计划完成时间', '状态', '预计', '实际']
		titles.forEach(title => add(head, el('th', '', title)))
		add(table, add(el('thead'), head))
		const body = el('tbody')
		tasks.forEach(task => {
			const row = el('tr')
			const title = [task.sn, task.subject || task.id].filter(Boolean).join(' ')
			const link = el('a', '', title)
			if (typeof task.url === 'string' && /^https:\/\/devops\.aliyun\.com\//.test(task.url)) {
				link.href = task.url
				link.target = '_blank'
				link.rel = 'noopener noreferrer'
			}
			add(row, add(el('td'), link), el('td', '', task.project || '—'),
				el('td', '', task.planEnd || '—'), el('td', '', task.status || '—'),
				el('td', '', hours(task.est)), el('td', '', hours(task.act)))
			add(body, row)
		})
		add(table, body)
		add(container, table)
	}

  function metric(label, value, main) {
    const box = el('span', main ? 'is-main' : '');
    add(box, el('span', 'yx-sub', label + ' '), el('strong', '', hours(value)));
    return box;
  }

  function currentQuery() {
    return {
      start: state.start, end: state.end, dateBasis: state.dateBasis,
      excludeCancelled: state.prefs.excludeCancelled !== false
    };
  }

  async function load(preferCache, verifiedContext, resume) {
    const seq = cancelLoad();
    const token = state.initSeq;
    const ids = selectedIds();
    if (!state.groups.length || !ids.length || !state.ctx || !state.ctx.orgId) {
      state.loading = false;
      state.scope = null;
      state.snapshot = null;
      state.error = '';
      renderReport();
      renderFoot();
      return;
    }
    if (!state.start || !state.end || state.start > state.end) return;
    const controller = new AbortController();
    state.loadController = controller;
    state.loading = true;
    state.progress = null;
    state.error = '';
    // 手动刷新的是同一区间，等待期间可继续看上次的结果。
    if (preferCache) {
      state.scope = null;
      state.snapshot = null;
    }
    renderFilters();
    renderReport();
    renderFoot();
    try {
      // 首次打开时已在读取小组配置后重新核验过身份。
      if (verifiedContext !== state.ctx && !await ensureCurrentOrg(state.ctx.orgId, token)) return;
      if (seq !== state.reqSeq) return;
      const selfId = String(state.ctx.userId || '');
      const orgId = String(state.ctx.orgId);
      const scope = await NS.rangeData.resolve(state.prefs, {
        includeSelf: ids.indexOf(selfId) >= 0,
        memberIds: ids.filter(function (id) { return id !== selfId; })
      });
      if (seq !== state.reqSeq || !state.open) return;
      if (scope.ctx && scope.ctx.stale) throw new Error('当前组织身份暂不可验证，请稍后重试。');
      if (String((scope.ctx && scope.ctx.orgId) || '') !== orgId || scope.ctx.userId !== state.ctx.userId) {
        showOrgChanged();
        return;
      }
      const result = await NS.rangeData.loadSnapshot(scope, {
        ...currentQuery(), signal: controller.signal, force: !preferCache, resume,
        concurrency: QUERY_CONCURRENCY,
        onProgress: function (progress) {
          if (seq !== state.reqSeq || !state.open) return;
          state.progress = progress;
          renderFoot();
        }
      });
      if (seq !== state.reqSeq || !state.open) return;
      state.scope = scope;
      state.snapshot = result.snapshot || state.snapshot;
      state.paused = !!result.paused;
      state.progress = result.progress;
      if (result.error) state.error = errorText(result.error);
    } catch (error) {
      if (seq !== state.reqSeq || !state.open) return;
      state.error = errorText(error);
    } finally {
      if (seq === state.reqSeq && state.open) {
        state.loadController = null;
        state.loading = false;
        if (!state.paused) state.progress = null;
        renderFilters();
        renderReport();
        renderFoot();
      }
    }
  }

  async function open() {
    ensureMounted();
    if (state.open) return;
    const initSeq = ++state.initSeq;
    state.open = true;
    refs.mask.classList.remove('yx-hide');
    lockScroll();
    refs.restoreFocus = NS.ui.focusDialog(refs.root, refs.dialog, refs.title);
    state.error = '';
    state.scope = null;
    state.snapshot = null;
    state.ctx = null;
    state.groups = [];
    state.expandedGroupIds = Object.create(null);
    state.expandedMembers.clear();
    state.contacts = {};
    state.editingId = null;
    state.editIds = [];
    state.saving = false;
    state.importing = false;
    refs.org.textContent = '正在识别组织…';
    render();
    try {
      const prefs = await NS.store.getPrefs();
      if (!state.open || initSeq !== state.initSeq) return;
      NS.ui.setTheme(refs.host, prefs.theme);
      const ctx = await NS.detect.context(true);
      if (!state.open || initSeq !== state.initSeq) return;
      if (!ctx || !ctx.orgId) throw new Error('无法识别当前组织');
      if (ctx.stale) throw new Error('当前组织身份暂不可验证，请稍后重试。');
      const [groups, contacts, saved] = await Promise.all([
        NS.store.getGroups(ctx.orgId), NS.store.getContacts(ctx.orgId), NS.store.getPanelState(ctx, 'team')
      ]);
      const current = await NS.detect.context(true);
      if (!state.open || initSeq !== state.initSeq) return;
      if (current && current.stale) throw new Error('当前组织身份暂不可验证，请稍后重试。');
      if (String((current && current.orgId) || '') !== String(ctx.orgId) || current.userId !== ctx.userId) {
        showOrgChanged();
        return;
      }
      state.ctx = current;
      state.prefs = prefs;
      state.rankMode = state.prefs.teamRankMode === 'average' ? 'average' : 'total';
      state.groups = groups;
      state.contacts = contacts;
      refs.org.textContent = current.orgName || current.orgId;
      const preset = (saved.defaultRange === prefs.defaultRange && NS.period.resolve(saved.range)) ||
        NS.rangeData.rangeFromPrefs(prefs);
      state.rangeKey = preset.key;
      state.start = preset.start;
      state.end = preset.end;
      state.dateDraft = null;
      state.rangeError = '';
      state.dateBasis = ['planStart', 'planEnd', 'finishTime'].includes(saved.dateBasis)
        ? saved.dateBasis : prefs.dateBasis;
      state.basis = ['act', 'est'].includes(saved.basis) ? saved.basis : (prefs.hoursBasis === 'actual' ? 'act' : 'est');
      state.savedCents = Number.isSafeInteger(saved.bonusCents) && saved.bonusCents >= 0 ? saved.bonusCents : null;
      state.editingId = null;
      render();
      if (state.groups.length && selectedIds().length) load(true, current);
    } catch (error) {
      if (!state.open || initSeq !== state.initSeq) return;
      state.error = errorText(error);
      state.ctx = null;
      state.groups = [];
      render();
      toast(state.error, 'error');
    }
  }

  NS.teamPanel = { open: open, close: close, isOpen: function () { return state.open; } };
})();
