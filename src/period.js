/** YXWT.period —— 个人与小组共用的日期选择器。 */
(function () {
  'use strict';

  const NS = window.YXWT;
  const U = NS.util;
  const MORE = ['thisWeek', 'lastWeek', 'nextWeek', 'last7', 'last30'];
  const CSS = `
.yx-period{display:flex;flex:1 1 405px;min-width:0;flex-direction:column;align-items:flex-start;gap:7px;container:yx-period / inline-size;}
.yx-period-nav{display:flex;align-items:center;gap:7px;flex-wrap:wrap;}
.yx-period .yx-seg button{height:28px;padding:0 9px;font-variant-numeric:tabular-nums;}
.yx-period button:disabled,.yx-period select:disabled{opacity:.48;cursor:not-allowed;}
.yx-period-month{width:114px;height:28px;font-weight:600;}
.yx-period-month.is-on{color:var(--yx-accent);border-color:var(--yx-accent);}
.yx-period-current{font-size:12px;font-weight:600;color:var(--yx-accent);}
.yx-period .yx-period-weeks{display:grid;grid-auto-flow:column;grid-template-columns:50px;grid-auto-columns:84px;}
.yx-period .yx-period-weeks button{height:42px;padding:0 4px;line-height:1.3;}
.yx-period-weeks small{display:block;font-size:11px;margin-top:2px;}
@container yx-period (max-width:576px){
  .yx-period .yx-period-weeks{width:100%;grid-auto-flow:row;grid-template-columns:46px repeat(3,minmax(0,1fr));}
  .yx-period .yx-period-weeks button:first-child{height:auto;grid-row:span 2;}
}
@container yx-period (max-width:310px){
  .yx-period .yx-period-weeks{grid-template-columns:46px repeat(2,minmax(0,1fr));}
  .yx-period .yx-period-weeks button:first-child{grid-row:span 3;}
}
`;

  // 月份以每月 1 号为锚点，避免 29 至 31 日切换到短月时跳过整个月。
  function months(today) {
    const base = U.parseYMD(today);
    if (!base) return [];
    const list = [];
    for (let offset = -6; offset <= 3; offset++) {
      const first = new Date(base.getFullYear(), base.getMonth() + offset, 1);
      const start = U.toYMD(first);
      const end = U.toYMD(new Date(first.getFullYear(), first.getMonth() + 1, 0));
      const id = start.slice(0, 7);
      list.push({ id, start, end, label: first.getFullYear() + '年' + (first.getMonth() + 1) + '月' });
    }
    return list;
  }

  // 自然周按周一切分。首尾截在所选月内，逐周汇总时每一天恰好出现一次。
  function weeks(month) {
    const list = [];
    let start = month.start;
    while (start <= month.end) {
      const sunday = U.toYMD(U.addDays(U.weekStart(start), 6));
      const end = sunday < month.end ? sunday : month.end;
      list.push({ key: 'week:' + month.id + ':' + (list.length + 1), start, end });
      start = U.toYMD(U.addDays(end, 1));
    }
    return list;
  }

  function whole(month) {
    return { key: 'month:' + month.id, start: month.start, end: month.end };
  }

  function validDay(value) {
    return typeof value === 'string' && U.toYMD(U.parseYMD(value)) === value;
  }

  // 快捷键随今天滚动，手选月份和月内周按所选年月恢复。
  function resolve(range, today = new Date()) {
    if (!range || typeof range.key !== 'string') return null;
    const { key, start, end } = range;
    if (key === 'custom') {
      return validDay(start) && validDay(end) && start <= end ? { key, start, end } : null;
    }
    if (!key.includes(':')) {
      const preset = U.rangePresets(today).find(item => item.key === key);
      return preset ? { key, start: preset.start, end: preset.end } : null;
    }
    const id = key.split(':')[1];
    const month = months(today).find(item => item.id === id);
    if (!month) return null;
    if (key === 'month:' + month.id) return whole(month);
    return weeks(month).find(item => item.key === key) || null;
  }

  function shortDate(ymd) {
    return Number(ymd.slice(5, 7)) + '/' + Number(ymd.slice(8));
  }

  function more({ key, onChange, disabled, today = new Date() }) {
    const { h } = NS.ui;
    const select = h('select', { class: 'yx-select' });
    const presets = U.rangePresets(today).filter(item => MORE.includes(item.key));
    const active = presets.some(item => item.key === key) ? key : '';
    select.dataset.focusKey = 'preset-more';
    select.setAttribute('aria-label', '更多快捷日期');
    select.disabled = !!disabled || !presets.length;
    select.appendChild(h('option', { text: '更多快捷日期', value: '', disabled: true }));
    for (const item of presets) select.appendChild(h('option', { text: item.label, value: item.key }));
    select.value = active;
    select.onchange = function () {
      const target = presets.find(item => item.key === select.value);
      select.value = active;
      if (target) onChange({ key: target.key, start: target.start, end: target.end });
    };
    return select;
  }

  function picker({ key, start, end, onChange, disabled, today = new Date() }) {
    const { h } = NS.ui;
    const root = h('div', { class: 'yx-period' });
    root.appendChild(h('style', { text: CSS }));
    const nav = root.appendChild(h('div', { class: 'yx-period-nav' }));

    function group(parent, label, cls) {
      const box = parent.appendChild(h('div', { class: 'yx-seg' + (cls ? ' ' + cls : '') }));
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', label);
      return box;
    }

    function button(parent, label, target, focusKey, selected) {
      const control = parent.appendChild(h('button', { class: selected ? 'is-on' : '', text: label }));
      control.type = 'button';
      control.disabled = !!disabled || !target;
      control.dataset.focusKey = 'preset-' + focusKey;
      if (selected !== undefined) control.setAttribute('aria-pressed', String(selected));
      if (target) {
        control.title = target.start + ' 至 ' + target.end;
        control.onclick = () => onChange(target);
      }
      return control;
    }

    const quick = group(nav, '快捷日期');
    for (const [id, label] of [['today', '今天'], ['yesterday', '昨天'], ['thisMonth', '本月']]) {
      button(quick, label, resolve({ key: id }, today), id, key === id);
    }

    const list = months(today);
    const current = resolve({ key, start, end }, today);
    const selected = current && (key === 'thisMonth' || key === 'lastMonth' || key.startsWith('month:') || key.startsWith('week:'));
    const activeId = selected ? current.start.slice(0, 7) : '';
    const index = list.findIndex(month => month.id === (activeId || U.toYMD(today).slice(0, 7)));
    const previous = list[index - 1];
    const next = list[index + 1];
    const monthNav = group(nav, '按月查询');
    button(monthNav, '上月', previous && whole(previous), 'prevMonth');
    const select = monthNav.appendChild(h('select', { class: 'yx-select yx-period-month' + (selected ? ' is-on' : '') }));
    select.dataset.focusKey = 'preset-month';
    select.setAttribute('aria-label', '选择月份');
    select.disabled = !!disabled;
    if (!selected) select.appendChild(h('option', { text: '选择月份', value: '', disabled: true }));
    for (const month of list) select.appendChild(h('option', { text: month.label, value: month.id }));
    select.value = activeId;
    select.onchange = function () {
      const target = list.find(month => month.id === select.value);
      // 编辑草稿可能使用户取消切换，待面板确认后再显示新月份。
      select.value = activeId;
      if (target) onChange(whole(target));
    };
    button(monthNav, '下月', next && whole(next), 'nextMonth');

    if (current && (MORE.includes(key) || key === 'custom')) {
      const label = key === 'custom' ? '自定义' : U.rangePresets(today).find(item => item.key === key).label;
      nav.appendChild(h('span', { class: 'yx-period-current', text: label + ' · ' +
        shortDate(current.start) + '–' + shortDate(current.end), title: current.start + ' 至 ' + current.end }));
    }
    if (selected) {
      const month = list[index];
      const segments = group(root, month.label + '统计范围', 'yx-period-weeks');
      const isWeek = key.startsWith('week:');
      button(segments, '整月', isWeek ? whole(month) : current, 'wholeMonth', !isWeek);
      weeks(month).forEach((week, i) => {
        const control = button(segments, '第' + (i + 1) + '周', week, week.key, key === week.key);
        const dates = week.start === week.end ? shortDate(week.start)
          : shortDate(week.start) + '–' + shortDate(week.end);
        control.appendChild(h('small', { text: dates }));
      });
    }
    return root;
  }

  NS.period = { resolve, picker, more };
})();
