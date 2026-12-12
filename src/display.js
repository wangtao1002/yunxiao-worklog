/** 投屏只读快照。只渲染汇总数据，成员、任务标题和奖金不进入投屏 DOM。 */
(function () {
  'use strict';

  const NS = window.YXWT;
  const { h, icon } = NS.ui;
  const CSS = `
.yx-display{
  --gap:clamp(14px,2.6vmin,48px);
  --blue:color-mix(in srgb,#5484ef 74%,var(--yx-text));
  --alert:color-mix(in srgb,var(--yx-danger) 74%,var(--yx-text));
  position:fixed;inset:0;z-index:2147483646;pointer-events:auto;
  display:flex;flex-direction:column;gap:var(--gap);padding:var(--gap) 3vw;
  font:clamp(16px,2.35vmin,44px)/1.4 var(--yx-font);font-variant-numeric:tabular-nums;
  background:var(--yx-bg);color:var(--yx-text);overscroll-behavior:none;
}
:host > [inert]{visibility:hidden!important;}
.yxd-head,.yxd-title,.yxd-line,.yxd-alert{display:flex;align-items:center;gap:.7em;min-width:0;}
.yxd-title{flex-wrap:wrap;gap:.2em .8em;}
.yxd-title h1,.yxd-line h2{font-size:1.55em;line-height:1.25;letter-spacing:.01em;margin:0;}
.yxd-line h2{font-size:1.28em;}
.yxd-meta{display:flex;gap:.4em 1em;margin-top:.36em;color:var(--yx-text-dim);}
.yxd-meta strong{color:var(--yx-text);white-space:nowrap;}
.yxd-head .yx-btn{font-size:.9em;padding:0 .9em;height:2.5em;}
.yxd-alert,.yxd-miss{color:var(--alert);background:color-mix(in srgb,var(--yx-danger) 10%,var(--yx-surface));}
.yxd-alert{padding:.48em .85em;border-left:.24em solid currentColor;font-weight:650;}
.yxd-main,.yxd-body,.yxd-status,.yxd-ranks{display:flex;flex-direction:column;min-height:0;flex:1;}
.yxd-main,.yxd-status,.yxd-ranks{overflow:auto;overscroll-behavior:contain;}
.yxd-main,.yxd-body{gap:var(--gap);}
.yxd-main:focus-visible,.yxd-status:focus-visible,.yxd-ranks:focus-visible{outline-offset:-2px;}
.yxd-body,.yxd-metrics{background:var(--yx-surface);border:1px solid var(--yx-border);border-radius:.8em;}
.yxd-body{padding:var(--gap);min-width:0;}
.yxd-line{justify-content:space-between;flex-wrap:wrap;}
.yxd-sub{font-size:.9em;color:var(--yx-text-dim);}
.yxd-empty{margin:auto;text-align:center;color:var(--yx-text-dim);font-size:1.2em;}
.yxd-metrics{display:grid;grid-auto-columns:minmax(0,1fr);grid-auto-flow:column;overflow:hidden;flex:none;}
.yxd-metric{padding:var(--gap);overflow-wrap:anywhere;color:var(--yx-text-dim);font-weight:550;}
.yxd-metric+.yxd-metric{border-left:1px solid var(--yx-border);}
.yxd-metric b{display:block;font-size:min(2.75em,4vw);line-height:1.15;color:var(--yx-text);margin-top:.12em;letter-spacing:-.03em;}
.yxd-metric small,.yxd-value small{font-size:.5em;font-weight:550;margin-left:.25em;}
.yxd-metric:first-child b,.yxd-value{color:var(--yx-accent);}
.yxd-miss,.yxd-metric.yxd-miss b{color:var(--alert);}
.yxd-split{display:grid;grid-template-columns:minmax(0,1.85fr) minmax(0,1fr);gap:var(--gap);flex:1 0 17em;min-height:0;}
.yxd-key{display:flex;align-items:center;gap:.4em;}
.yxd-key:before{content:"";width:.65em;height:.65em;background:var(--series);border-radius:2px;}
.yxd-plot{display:flex;flex:1;min-height:9em;gap:.7em;padding-top:.5em;}
.yxd-axis,.yxd-columns{margin-bottom:2.25em;position:relative;}
.yxd-axis{display:flex;flex-direction:column;justify-content:space-between;text-align:right;}
.yxd-axis span{height:0;line-height:0;}
.yxd-columns{flex:1;display:flex;border-bottom:1px solid var(--yx-border-strong);
  background:linear-gradient(var(--yx-border) 1px,transparent 1px) top / 100% 25%;}
.yxd-column{flex:1;position:relative;min-width:0;display:flex;align-items:flex-end;justify-content:center;gap:4%;}
.yxd-bar{background:var(--series);width:var(--width);max-width:3.6em;border-radius:.22em .22em 0 0;}
.yxd-tick{position:absolute;white-space:nowrap;top:calc(100% + .65em);}
.yxd-status{gap:1.3em;}
.yxd-status-item{display:grid;gap:.4em;grid-template-columns:minmax(0,1fr) auto;align-items:center;}
.yxd-status-item b{font-size:1.1em;}
.yxd-track{grid-column:1/-1;background:var(--yx-surface-2);height:.5em;overflow:hidden;border-radius:1em;}
.yxd-track i{display:block;height:100%;background:var(--yx-accent);border-radius:inherit;}
.yxd-rank{display:grid;align-items:center;gap:1em;grid-template-columns:2.8em minmax(8em,24%) minmax(0,1fr) 8em;
  border-top:1px solid var(--yx-border);flex:1 0 4.22em;max-height:16vh;}
.yxd-rank .yxd-track{grid-column:auto;height:.84em;}
.yxd-place{color:var(--yx-text-dim);font-size:1.45em;font-weight:650;text-align:center;}
.yxd-first .yxd-place{background:var(--yx-accent);color:var(--yx-on-accent);border-radius:.32em;line-height:1.8;}
.yxd-rank:not(.yxd-first) i{opacity:.72;}
.yxd-rank strong{display:block;font-size:1.22em;}
.yxd-value{text-align:right;font-size:1.76em;font-weight:700;line-height:1.22;}
.yxd-right{text-align:right;}
.yxd-pending{grid-column:3/-1;text-align:right;color:var(--alert);}
@media (max-width:920px){
  .yxd-split{grid-template-columns:100%;grid-template-rows:20em minmax(14em,auto);flex:none;}
  .yxd-status{gap:1em;}
  .yxd-rank{gap:.6em;}
  .yxd-head .yxd-sub{display:none;}
}
@media (max-width:650px){
  .yxd-head{align-items:flex-start;}
  .yxd-title h1{font-size:1.22em;}
  .yxd-title .yx-dim{display:none;}
  .yxd-meta{flex-wrap:wrap;font-size:.86em;}
  .yxd-metrics{grid-auto-flow:row;grid-template-columns:repeat(2,minmax(0,1fr));}
  .yxd-metric b{font-size:2em;}
  .yxd-metric:nth-child(odd){border-left:0;}
  .yxd-metric:nth-child(n+3){border-top:1px solid var(--yx-border);}
  .yxd-metric:last-child:nth-child(odd){grid-column:1/-1;}
  .yxd-line h2{font-size:1.08em;}
  .yxd-rank{grid-template-columns:2.15em minmax(0,1fr) auto;max-height:none;flex-basis:auto;padding:.75em 0;gap:.45em;}
  .yxd-place,.yxd-value{font-size:1.3em;}
  .yxd-rank strong{font-size:1.04em;}
  .yxd-rank .yxd-track{grid-area:2/2/3/-1;height:.5em;}
  .yxd-sub,.yxd-tick{font-size:.8em;}
  .yxd-tick.is-minor{display:none;}
}
`;

  function meter(value, max) {
    const width = max > 0 ? Math.max(0, value / max * 100) : 0;
    return h('div', { class: 'yxd-track', attrs: { 'aria-hidden': true } },
      h('i', { style: { width: width + '%' } }));
  }

  function empty(text) {
    return h('div', { class: 'yxd-empty', text });
  }

  function ranking({ summary, basis, rankMode }) {
    const average = rankMode === 'average';
    const hours = basis === 'act' ? '实际' : '预计';
    const avg = basis === 'act' ? 'avgAct' : 'avgEst';
    const field = average ? avg : basis;
    const groups = summary.groups;
    // 使用面板给出的排名（含并列和未参与排名的组）。重叠小组的工时不能相加。
    const max = groups.reduce((n, g) => g.complete ? Math.max(n, g[field]) : n, 0);
    const heading = h('div', { class: 'yxd-line' },
      h('h2', { text: (average ? '人均' + hours : hours + '总') + '工时排名' }),
      h('span', { class: 'yxd-sub', text: (average ? '人均含零工时成员 · ' : '') +
        summary.rankableCount + ' / ' + groups.length + ' 组参与排名' }));
    const list = h('div', { class: 'yxd-ranks', tabIndex: 0, attrs: { 'aria-label': '小组工时排名' } });
    if (!groups.length) list.appendChild(empty('暂无小组'));
    else if (!summary.incompleteCount && !groups.some(g => g.count)) {
      list.appendChild(empty('当前日期和状态下没有小组任务'));
    } else {
      for (const g of groups) {
        const detail = g.memberIds.length + ' 人' + (g.complete ? ' · ' + g.count + ' 条任务' : '');
        list.appendChild(h('div', { class: 'yxd-rank' + (g.rank === 1 ? ' yxd-first' : '') },
          h('span', { class: 'yxd-place', text: g.complete ? g.rank : '—' }),
          h('div', { class: 'yx-grow' }, h('strong', { class: 'yx-ellipsis', text: g.name, title: g.name }),
            h('span', { class: 'yxd-sub', text: detail })),
          g.complete ? meter(g[field], max) : null,
          g.complete ? h('div', { class: 'yxd-right' },
            h('div', { class: 'yxd-value' }, g[field], h('small', { text: 'h' })),
            h('div', { class: 'yxd-sub', text: (average ? '合计 ' + g[basis] : '人均 ' + g[avg]) + ' h' }))
            : h('span', { class: 'yxd-pending', text: '数据不完整' })));
      }
    }
    return h('section', { class: 'yxd-body' }, heading, list);
  }

  function statuses(rows) {
    const groups = NS.stats.groupBy(rows, 'status').sort((a, b) => b.count - a.count);
    const list = h('div', { class: 'yxd-status', tabIndex: 0, attrs: { 'aria-label': '任务状态分布' } });
    for (const group of groups) {
      list.appendChild(h('div', { class: 'yxd-status-item' },
        h('strong', { class: 'yx-ellipsis', title: group.label, text: group.label }),
        h('span', {}, h('b', { text: group.count + ' 条' }),
          h('span', { class: 'yxd-sub', text: ' · ' + Math.round(group.count / rows.length * 100) + '%' })),
        meter(group.count, rows.length)));
    }
    return h('section', { class: 'yxd-body' },
      h('div', { class: 'yxd-line' }, h('h2', { text: '任务状态' }),
        h('span', { class: 'yxd-sub', text: groups.length + ' 种状态' })), list);
  }

  function trend({ rows, start, end }, fields) {
    const days = NS.stats.byDay(rows, start, end);
    if (!days.length || days[days.length - 1].ymd !== end) return empty('区间超出每日工时图的显示范围');
    const size = days.length <= 14 ? 1 : days.length <= 84 ? 7 : 31;
    const points = [];
    for (let i = 0; i < days.length; i += size) {
      const slice = days.slice(i, i + size);
      const date = slice[0].ymd;
      const label = date.slice(5).replace('-', '/');
      const range = size === 1 ? date : date + ' 至 ' + slice[slice.length - 1].ymd;
      points.push({ label, range, ...NS.stats.summarize(slice) });
    }
    let max = 0;
    for (const p of points) for (const f of fields) max = Math.max(max, p[f.key]);
    const heading = h('div', { class: 'yxd-line' }, h('h2', { class: 'yx-grow',
      text: size === 1 ? '每日工时' : '每 ' + size + ' 天工时' }),
    fields.map(f => h('span', { class: 'yxd-key yxd-sub', style: { '--series': f.color }, text: f.name + ' (h)' })));
    const chart = h('section', { class: 'yxd-body' }, heading);
    if (!max) {
      chart.appendChild(empty('当前范围没有已记录的工时'));
      return chart;
    }
    const axis = h('div', { class: 'yxd-axis yxd-sub' });
    const step = Math.ceil(max / 4 * 100) / 100;
    for (let i = 4; i >= 0; i--) axis.appendChild(h('span', { text: Math.round(step * i * 100) / 100 }));
    const columns = h('div', { class: 'yxd-columns' });
    const stride = Math.ceil(points.length / 7);
    points.forEach((p, i) => {
      const text = p.range + ' · ' + fields.map(f => f.name + ' ' + p[f.key] + ' h').join(' · ');
      columns.appendChild(h('div', { class: 'yxd-column', title: text, attrs: { role: 'img', 'aria-label': text } },
        fields.map(f => h('div', { class: 'yxd-bar', style: { '--series': f.color,
          '--width': fields.length > 1 ? '35%' : '55%', height: Math.max(0, p[f.key]) / (step * 4) * 100 + '%' } })),
        i % stride ? null : h('span', { class: 'yxd-tick yxd-sub' + (i % (stride * 2) ? ' is-minor' : ''), text: p.label })));
    });
    chart.appendChild(h('div', { class: 'yxd-plot' }, axis, columns));
    return chart;
  }

  function metric(label, number, unit, warn) {
    return h('div', { class: 'yxd-metric' + (warn ? ' yxd-miss' : '') },
      warn ? icon('alert', '1.1em') : null, ' ' + label,
      h('b', {}, number, h('small', { text: unit })));
  }

  function personal(options) {
    const { rows, fieldMap, missingCounts, basis } = options;
    if (!rows.length) return empty('当前日期和状态下没有任务');
    const stats = NS.stats.summarize(rows);
    const fields = [
      { key: 'est', name: '预计', color: 'var(--yx-accent)', field: fieldMap && fieldMap.estimated },
      { key: 'act', name: '实际', color: 'var(--blue)', field: fieldMap && fieldMap.actual }
    ].filter(f => basis === 'both' || basis === f.key);
    const valid = fields.filter(f => f.field && f.field.id);
    const metrics = h('div', { class: 'yxd-metrics' },
      fields.map(f => valid.includes(f) ? metric(f.name + '工时', stats[f.key], 'h')
        : metric(f.name + '工时字段未识别', '—', '', true)),
      metric('任务总数', stats.count, '条'),
      missingCounts && valid.map((f, i) => metric('未填' + f.name + '工时', missingCounts[f.key], '条',
        missingCounts[f.key] > 0 && (!i || !missingCounts.est))));
    return [metrics, h('div', { class: 'yxd-split' },
      valid.length ? trend(options, valid) : empty('未识别工时字段，无法展示趋势'), statuses(rows))];
  }

  function open(options) {
    const { root, title, orgName, start, end, dateLabel, statusLabel, savedAt, summary, incomplete, onClose } = options;
    const exit = h('button', { type: 'button', class: 'yx-btn', onClick: close, title: '退出大屏 (Esc)' },
      icon('close', '1.2em'), '退出大屏');
    const scope = [dateLabel, statusLabel].filter(Boolean).join(' · ');
    const incompleteText = summary && summary.incompleteCount
      ? '数据不完整，' + summary.incompleteCount + ' 个小组暂不参与排名'
      : incomplete ? '数据不完整，仅展示已加载的结果' : '';
    const warning = [incompleteText, options.hasDraft && '包含尚未提交的工时修改'].filter(Boolean).join(' · ');
    const screen = h('div', { class: 'yx-display', attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-label': title } },
      h('style', { text: CSS }),
      h('header', { class: 'yxd-head' },
        h('div', { class: 'yx-grow' },
          h('div', { class: 'yxd-title' }, h('h1', { text: title }), h('span', { class: 'yx-dim yx-ellipsis', text: orgName })),
          h('div', { class: 'yxd-meta' }, h('strong', { text: start === end ? start : start + ' 至 ' + end }),
            h('span', { class: 'yx-ellipsis', text: scope, title: scope }))),
        savedAt ? h('span', { class: 'yxd-sub', text: '数据更新于 ' + new Date(savedAt).toLocaleString('zh-CN', { hour12: false }) }) : null,
        exit),
      warning ? h('div', { class: 'yxd-alert', attrs: { role: 'status' } }, icon('alert', '1.2em'), warning) : null,
      h('div', { class: 'yxd-main', tabIndex: 0, attrs: { 'aria-label': '统计图表' } },
        summary ? ranking(options) : personal(options)));

    root.appendChild(screen);
    const restoreFocus = NS.ui.focusDialog(root, screen, exit);
    const covered = Array.from(root.children).filter(el => el !== screen && el.tagName !== 'STYLE' && !el.inert);
    covered.forEach(el => { el.inert = true; });
    let closed = false;
    let entered = false;
    function ownsFullscreen() {
      // Shadow DOM 外 document.fullscreenElement 通常是宿主，实际全屏节点在 root 上。
      return root.fullscreenElement === screen || document.fullscreenElement === screen;
    }
    function onFullscreen() {
      if (ownsFullscreen()) entered = true;
      else if (entered) close();
    }
    function onKey(event) {
      if (event.key !== 'Escape' && event.key !== 'Esc') return;
      event.preventDefault();
      event.stopPropagation();
      close();
    }
    function close() {
      if (closed) return;
      closed = true;
      document.removeEventListener('keydown', onKey, { capture: true });
      document.removeEventListener('fullscreenchange', onFullscreen);
      if (ownsFullscreen()) document.exitFullscreen().catch(() => {});
      screen.remove();
      covered.forEach(el => { el.inert = false; });
      restoreFocus();
      if (onClose) onClose();
    }
    document.addEventListener('keydown', onKey, { capture: true });
    document.addEventListener('fullscreenchange', onFullscreen);
    // 浏览器不支持全屏或嵌入页禁用全屏时，仍保留覆盖整个视口的网页大屏。
    if (screen.requestFullscreen) screen.requestFullscreen().then(onFullscreen).catch(() => {});
    return close;
  }

  NS.display = { open };
})();
