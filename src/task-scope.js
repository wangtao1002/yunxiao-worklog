/** 个人与小组共用任务状态选择器。应用前仅预览当前结果中的命中数。 */
(function () {
  'use strict';

  const NS = window.YXWT;

  function taskScopeButton({ root, prefs, orgId, rows, disabled }) {
    const scope = NS.stats.taskScopeFor(prefs, orgId);
    const label = NS.stats.taskScopeLabel(scope);
    const short = Array.isArray(scope) && scope.length > 1 ? scope.length + ' 项' : label;
    return NS.ui.h('button', {
      type: 'button', class: 'yx-btn yx-scope-trigger' + (scope === 'all' ? '' : ' is-on'),
      disabled: !orgId || !!disabled, title: '任务状态 · ' + label,
      dataset: { focusKey: 'task-status' },
      attrs: { 'aria-haspopup': 'dialog', 'aria-label': '任务状态，' + label },
      onClick: function () {
        chooseScope(root, orgId, scope, rows());
      }
    }, NS.ui.h('span', { class: 'yx-ellipsis', text: '任务状态 · ' + short }));
  }

  async function chooseScope(root, orgId, current, rows) {
    const h = NS.ui.h;
    const counts = new Map();
    let completed = 0;
    for (const row of rows) {
      const name = row.status || '';
      counts.set(name, (counts.get(name) || 0) + 1);
      if (row.isDone) completed++;
    }
    const chosen = new Set(Array.isArray(current) ? current : []);
    // 切换成员或日期后，仍能看见并取消上次选过、这次未出现的状态。
    for (const name of chosen) if (!counts.has(name)) counts.set(name, 0);

    let mode = Array.isArray(current) ? 'custom' : current;
    function form(apply) {
      const hint = h('div', { class: 'yx-sub', attrs: { role: 'status' } });
      const modes = h('div', { class: 'yx-seg yx-scope-modes', attrs: { role: 'group', 'aria-label': '统计范围' } });
      const list = h('div', { class: 'yx-scope-list' });
      const checks = new Map();
      const clear = h('button', { type: 'button', class: 'yx-btn is-ghost is-sm', text: '清空',
        onClick: function () { chosen.clear(); update('custom'); } });
      const selectAll = h('button', { type: 'button', class: 'yx-btn is-ghost is-sm', text: '全选',
        onClick: function () { counts.forEach((count, name) => chosen.add(name)); update('custom'); } });
      function update(next) {
        mode = next;
        for (const button of modes.children) {
          const active = button.value === mode;
          button.classList.toggle('is-on', active);
          button.setAttribute('aria-pressed', String(active));
        }
        let n = 0;
        checks.forEach(function (input, name) {
          input.checked = mode === 'custom' && chosen.has(name);
          if (input.checked) n += counts.get(name);
        });
        if (mode === 'completed') n = completed;
        if (mode === 'all') n = rows.length;
        clear.disabled = mode !== 'custom' || !chosen.size;
        apply.disabled = mode === 'custom' && !chosen.size;
        apply.textContent = '应用 · ' + n + ' 条';
        hint.textContent = mode === 'completed' ? '只统计云效已记录实际完成时间的任务。' :
          mode === 'all' ? '统计当前范围内的全部任务，包含以后新增的状态。' :
          !chosen.size ? '请至少选择一个状态。' :
          '已选 ' + chosen.size + ' 个状态，符合任意一个就计入统计。';
      }
      for (const [key, text] of [['all', '全部任务'], ['completed', '仅已完成'], ['custom', '指定状态']]) {
        modes.appendChild(h('button', { type: 'button', value: key, text,
          disabled: key === 'custom' && !counts.size, onClick: () => update(key) }));
      }
      for (const [name, count] of [...counts].sort((a, b) => b[1] - a[1])) {
        const input = h('input', { type: 'checkbox', value: name, onChange: function () {
          if (mode !== 'custom') chosen.clear();
          if (input.checked) chosen.add(name);
          else chosen.delete(name);
          update('custom');
        } });
        checks.set(name, input);
        list.appendChild(h('label', {}, input, h('span', { text: name || '(无状态)' }),
          h('span', { class: 'yx-num', text: count + ' 条' })));
      }
      update(mode);
      return h('div', {}, modes, hint, counts.size
        ? h('div', { class: 'yx-row yx-scope-tools' }, h('strong', { class: 'yx-grow', text: '任务状态（可多选）' }),
          selectAll, clear)
        : h('div', { class: 'yx-scope-note', text: '当前没有可选状态，查询到任务后可多选。' }),
      list, h('div', { class: 'yx-scope-note', text: '选择保存在本机，当前组织的个人统计、小组统计和合计条共用。' }));
    }

    if (!await NS.ui.confirmDialog(root, { title: '统计哪些任务', body: form })) return;
    try {
      await NS.store.setTaskScope(orgId, mode === 'custom' ? Array.from(chosen) : mode);
    } catch (error) {
      NS.ui.toast(root, '保存任务状态失败：' + error.message, 'error');
    }
  }

  NS.ui.taskScopeButton = taskScopeButton;
})();
