/** 小组奖金试算。仅显式保存总额，组长选择和手动排名在本次面板内有效。 */
(function () {
  'use strict';

  const NS = window.YXWT;
  const { h } = NS.ui;
  const CSS = `
.yxb{display:grid;gap:12px;margin-top:12px;font-variant-numeric:tabular-nums;}
.yxb-tools{gap:12px;padding:14px 16px;}
.yxb-total{display:flex;align-items:center;gap:8px;font-weight:600;}
.yxb-total input{width:174px;height:38px;font-size:17px;font-weight:600;}
.yxb-total input::placeholder{font-size:13px;font-weight:400;}
.yxb-total input[aria-invalid=true]{border-color:var(--yx-danger);}
.yxb-save{min-width:66px;height:38px;}
.yxb-save.is-saved:disabled{color:var(--yx-accent);border-color:transparent;background:var(--yx-accent-soft);opacity:1;}
.yxb-clear[hidden]{display:none;}
.yxb-tools [role=status]{flex:1 1 180px;overflow-wrap:anywhere;}
.yxb-ok{color:var(--yx-accent);font-weight:600;}
.yxb-error{color:color-mix(in srgb,var(--yx-danger) 76%,var(--yx-text));}
.yxb-columns{display:grid;gap:12px;grid-template-columns:minmax(0,1.42fr) minmax(0,1fr);align-items:start;}
.yxb-sheet{min-width:0;padding:0;overflow:hidden;}
.yxb-heading{display:flex;align-items:center;flex-wrap:wrap;justify-content:space-between;gap:4px 10px;padding:14px 16px 11px;}
.yxb-heading strong{font-size:15px;overflow-wrap:anywhere;}
.yxb-row{display:grid;align-items:center;gap:9px;padding:9px 14px;border-top:1px solid var(--yx-border);}
.yxb-team{grid-template-columns:54px minmax(85px,1.3fr) minmax(82px,1fr) minmax(84px,1fr) minmax(94px,1.15fr);}
.yxb-member{grid-template-columns:54px minmax(66px,1fr) minmax(65px,.86fr) minmax(94px,1.2fr);}
.yxb-row>*{min-width:0;overflow-wrap:anywhere;}
.yxb-row> :is(:nth-child(3),:last-child){text-align:right;}
.yxb-header{padding-block:8px;color:var(--yx-text-dim);font-size:12px;background:var(--yx-surface-2);}
.yxb-team.is-selected{box-shadow:inset 3px 0 var(--yx-accent);background:var(--yx-accent-soft);}
.yxb-row .yx-select{width:100%;padding-inline:6px;}
.yxb-lead-wrap{display:flex;align-items:center;gap:5px;}
.yxb-lead-wrap span{display:none;white-space:nowrap;}
.yxb-rank{font-weight:650;color:var(--yx-accent);}
.yxb-name{border:0;background:none;text-align:left;padding:0;cursor:pointer;color:var(--yx-text);font:inherit;font-weight:600;}
.yxb-name:hover,.yxb-name[aria-pressed=true]{color:var(--yx-accent);text-decoration:underline;text-underline-offset:3px;}
.yxb-amount{font-size:15px;font-weight:650;color:var(--yx-accent);}
.yxb-sheetfoot{padding:11px 14px;border-top:1px solid var(--yx-border);overflow-wrap:anywhere;}
.yxb-rule{font-size:12px;line-height:1.75;color:var(--yx-text-dim);}
.yxb-rule summary{cursor:pointer;color:var(--yx-accent);font-weight:600;}
.yxb-rule ol{margin:6px 0 0;padding-left:19px;}
@media(max-width:1190px){.yxb-columns{grid-template-columns:minmax(0,1fr);}}
@media(max-width:640px){
  .yxb-tools{gap:8px;}.yxb-total{display:grid;width:100%;grid-template-columns:minmax(0,1fr) auto auto;gap:5px;}
  .yxb-total label{grid-column:1/-1;}.yxb-total input{width:100%;}
  .yxb-save,.yxb-clear{padding-inline:6px;}
  .yxb-row{padding:9px;gap:6px;font-size:12px;}
  .yxb-team{grid-template-columns:46px minmax(58px,1fr) minmax(54px,.85fr) minmax(78px,1fr);}
  .yxb-header.yxb-team> :nth-child(4){display:none;}
  .yxb-lead-wrap{grid-column:2/4;grid-row:2;}
  .yxb-lead-wrap span{display:inline;}
  .yxb-team:not(.yxb-header)> :last-child{grid-column:4;grid-row:1/3;}
  .yxb-member{grid-template-columns:46px minmax(52px,1fr) minmax(50px,1fr) minmax(68px,1.15fr);}
  .yxb-amount{font-size:13px;}
}
`;

  function money(cents) {
    if (cents == null) return '—';
    const whole = Math.floor(cents / 100).toLocaleString('zh-CN');
    return '¥' + whole + '.' + String(cents % 100).padStart(2, '0');
  }

  function cell(text, cls) {
    return h('span', { text, class: cls || '' });
  }

  function header(type, labels) {
    return h('div', { class: 'yxb-row yxb-header yxb-' + type }, labels.map(text => cell(text)));
  }

  function select(cls, title, entries, value, onChange) {
    const node = h('select', { class: 'yx-select ' + cls, title, attrs: { 'aria-label': title } },
      entries.map(([value, text]) => h('option', { value, text })));
    node.value = value;
    node.onchange = () => onChange(node.value);
    return node;
  }

  function rankSelect(items, item, onOrder) {
    if (item.rank == null || items.length < 2) return cell(item.rank || '—', 'yxb-rank');
    const entries = items.map((_, i) => [i + 1, i + 1]);
    return select('yxb-rank', item.name + '的名次', entries, item.rank, value => {
      const ids = items.map(row => row.id);
      ids.splice(item.rank - 1, 1);
      ids.splice(Number(value) - 1, 0, item.id);
      onOrder(ids);
    });
  }

  function create({ savedCents = null, saveCents } = {}) {
    const whole = Math.floor(savedCents / 100);
    let amount = savedCents == null ? '' : String(whole) +
      (savedCents % 100 ? '.' + String(savedCents % 100).padStart(2, '0') : '');
    let saving = '';
    let saveError = '';
    let refreshAmount;
    let selectedId;
    let scopeKey;
    let teamOrder;
    let memberOrders = Object.create(null);
    const leaders = Object.create(null);

    async function persist(value) {
      if (saving || savedCents === value) return;
      const action = value === null ? '清除' : '保存';
      saving = action;
      saveError = '';
      refreshAmount();
      try {
        await saveCents(value);
        savedCents = value;
        if (value === null) amount = '';
      } catch {
        saveError = action + '失败，请重试。';
      } finally {
        saving = '';
        // 写入过程中可能切换日期或任务状态，只更新最近一次渲染的面板。
        refreshAmount();
      }
    }

    function manual() {
      return !!teamOrder || Object.keys(memberOrders).length > 0;
    }

    function resetOrder() {
      teamOrder = null;
      memberOrders = Object.create(null);
    }

    function render(host, { groups, roster, basis, query, taskScope }) {
      // 旧名次只对原有的成员、工时口径和统计范围有效。
      const key = JSON.stringify([query, basis, taskScope, roster.map(g => [g.id, g.memberIds])]);
      const reset = scopeKey !== key && manual();
      if (scopeKey !== key) resetOrder();
      scopeKey = key;
      for (const group of roster) {
        if (!group.memberIds.includes(leaders[group.id])) {
          leaders[group.id] = group.memberIds.includes(group.leaderId) ? group.leaderId : '';
        }
      }
      const field = basis === 'act' ? '实际' : '预计';
      const avg = basis === 'act' ? 'avgAct' : 'avgEst';
      const input = h('input', { class: 'yx-input yxb-input', id: 'yxb-total', type: 'text', value: amount,
        inputMode: 'decimal', autocomplete: 'off', placeholder: '输入金额后试算' });
      const save = h('button', { type: 'button', class: 'yx-btn yxb-save', title: '保存总额，下次打开自动带入' });
      const clear = h('button', { type: 'button', class: 'yx-btn is-ghost yxb-clear', text: '清除已存',
        title: '清除本机已保存的奖金总额并清空输入框', onClick: () => persist(null) });
      const status = h('div', { attrs: { role: 'status' } });
      const auto = h('button', { type: 'button', class: 'yx-btn', text: '恢复自动排名' });
      const download = h('button', { type: 'button', class: 'yx-btn is-primary', text: '导出试算 CSV' });
      const columns = h('div', { class: 'yxb-columns' });
      const mode = h('span', { class: 'yx-sub' });
      const tools = h('div', { class: 'yx-card yx-row yxb-tools' },
        h('div', { class: 'yxb-total' }, h('label', { htmlFor: input.id, text: '奖金总额（元）' }), input, save, clear),
        status, mode, auto, download);
      const rules = h('details', { class: 'yxb-rule yx-card' },
        h('summary', { text: '分配规则与同分处理' }),
        h('ol', {},
          h('li', { text: '支持 1 至 6 个小组，每组 3 至 6 人（含组长）。成员不能跨组重复。' }),
          h('li', { text: '小组按人均工时从高到低排名，同分时按小组配置顺序。小组奖金取决于名次和组员人数（不含组长），第 6 名没有奖金。' }),
          h('li', { text: '组长单独分配，不参与组员排名。组员按个人工时从高到低排名，同分时按姓名拼音排序，末位没有奖金。' }),
          h('li', { text: '可直接改名次，其他人或组顺延。更换日期、状态、工时口径或名单后恢复自动排名。组长金额四舍五入到分，组间和组内按最大余数补齐尾差。' })));
      host.appendChild(h('section', { class: 'yxb' }, h('style', { text: CSS }), tools,
        reset ? cell('统计范围已变化，已恢复自动排名。', 'yx-warn') : null, columns,
        cell('总额可保存在本机当前账号和组织下。组长选择和手动排名仅本次有效。导出文件含个人金额，请妥善保管。', 'yx-sub'), rules));
      refreshAmount = () => { input.value = amount; update(); };
      input.oninput = () => { amount = input.value; saveError = ''; update(); };
      auto.onclick = () => { resetOrder(); update(); };

      function update(focus) {
        let cents = null;
        let error = '';
        try { cents = NS.bonus.parseCents(amount); } catch (e) { error = e.message; }
        const result = NS.bonus.calculate({ groups, basis, cents, leaders, teamOrder, memberOrders });
        const { teams, paid, reason } = result;
        const valid = paid != null;
        const saved = savedCents !== null && cents === savedCents;
        input.readOnly = !!saving;
        input.setAttribute('aria-invalid', String(!!error));
        save.textContent = saving ? saving + '中…' : saved ? '已保存' : '保存';
        save.disabled = !!saving || saved || cents === null;
        save.classList.toggle('is-saved', saved && !saving);
        save.classList.toggle('is-on', !save.disabled);
        save.onclick = save.disabled ? null : () => persist(cents);
        clear.hidden = savedCents === null;
        clear.disabled = !!saving;
        status.className = saveError || error || (!valid && cents != null) ? 'yxb-error' : valid ? 'yxb-ok' : 'yx-dim';
        const prompt = savedCents === null ? '保存后，下次打开自动带入。' : '如需移除已存总额，请点“清除已存”。';
        status.textContent = saveError || error || (reason === '请输入奖金总额。' ? prompt : reason) ||
          '试算合计 ' + money(paid) + '  ·  差额 ' + money(cents - paid);
        mode.textContent = manual() ? '已手动调序' : '自动排名';
        auto.disabled = !manual();
        download.disabled = !valid;
        download.onclick = valid ? () => {
          try {
            const csv = NS.bonus.toCsv(result, { query, basis, taskScope, manual: manual() });
            NS.util.downloadText('奖金试算_' + query.start + '_' + query.end + '.csv', csv, 'text/csv;charset=utf-8');
          } catch (err) {
            NS.ui.toast(host.getRootNode(), '导出失败，' + err.message, 'error');
          }
        } : null;

        const selected = teams.find(g => g.id === selectedId) || teams[0];
        selectedId = selected.id;
        const sheet = h('section', { class: 'yx-card yxb-sheet' },
          h('div', { class: 'yxb-heading' }, h('strong', { text: '小组分配' }),
            cell('改名次可调序，点组名查看成员', 'yx-sub')),
          header('team', ['名次', '小组', '人均' + field, '组长', '小组奖金']));
        let toFocus;
        teams.forEach(team => {
          const rank = rankSelect(teams, team, ids => {
            teamOrder = ids;
            selectedId = team.id;
            update({ team: team.id });
          });
          const title = h('button', { class: 'yxb-name', type: 'button', text: team.name,
            attrs: { 'aria-pressed': String(selected === team) }, onClick() {
              selectedId = team.id;
              update({ name: team.id });
            } });
          const entries = [['', '选组长'], ...team.members.map(m => [m.id, m.name])];
          const lead = select('yxb-lead', team.name + '组长', entries, leaders[team.id], id => {
            selectedId = team.id;
            leaders[team.id] = id;
            delete memberOrders[team.id];
            update({ lead: team.id });
          });
          if (focus && focus.team === team.id) toFocus = rank;
          if (focus && focus.lead === team.id) toFocus = lead;
          if (focus && focus.name === team.id) toFocus = title;
          sheet.appendChild(h('div', { class: 'yxb-row yxb-team' + (team === selected ? ' is-selected' : '') },
            rank, h('div', {}, title, h('div', { class: 'yx-sub', text: team.members.length + ' 人' })),
            cell(team[avg] == null ? '—' : team[avg] + ' h'),
            h('label', { class: 'yxb-lead-wrap' }, cell('组长', 'yx-sub'), lead),
            cell(money(team.cents), 'yxb-amount')));
        });
        const detail = h('section', { class: 'yx-card yxb-sheet' },
          h('div', { class: 'yxb-heading' }, h('strong', { text: selected.name + ' · 组内分配' }),
            cell('共 ' + money(selected.cents), 'yx-sub')),
          header('member', ['名次', '成员', field + '工时', '个人奖金']));
        const others = selected.members.filter(m => !m.lead);
        selected.members.forEach(member => {
          const rank = member.lead ? cell('组长', 'yxb-ok') : !leaders[selected.id] ? cell('—')
            : rankSelect(others, member, ids => {
              memberOrders[selected.id] = ids;
              update({ member: member.id });
            });
          if (focus && focus.member === member.id) toFocus = rank;
          detail.appendChild(h('div', { class: 'yxb-row yxb-member' },
            rank, cell(member.name), cell(member.complete ? member[basis] + ' h' : '—'),
            cell(money(member.cents), 'yxb-amount')));
        });
        const note = !leaders[selected.id] ? '请先为该组选择组长，再调整组员名次。'
          : valid ? '组长 ' + money(selected.leadCents) + '  ·  组员合计 ' + money(selected.memberPool)
            : '可调整组员名次，组长不参与排名。';
        detail.appendChild(h('div', { class: 'yxb-sheetfoot yx-sub', text: note }));
        columns.replaceChildren(sheet, detail);
        if (toFocus) toFocus.focus({ preventScroll: true });
        if (focus && focus.name && detail.offsetTop > sheet.offsetTop) {
          detail.scrollIntoView({ block: 'nearest' });
        }
      }
      update();
    }

    return { render };
  }

  NS.bonusPanel = { create };
})();
