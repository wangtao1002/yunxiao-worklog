/** YXWT.bonus —— 依据当前小组工时试算奖金。金额以分为单位，系数以十分之一为单位。 */
(function () {
  'use strict';

  const NS = (window.YXWT = window.YXWT || {});
  const TEAM = [19, 16, 13, 10, 7, 0];
  const MEMBER = [15, 12, 9, 6];

  function parseCents(text) {
    const value = String(text == null ? '' : text).trim();
    if (!value) return null;
    if (!/^\d+(?:\.\d{1,2})?$/.test(value)) throw new Error('请输入非负金额，最多保留两位小数。');
    const [yuan, fraction = ''] = value.split('.');
    const cents = Number(yuan + fraction.padEnd(2, '0'));
    if (!Number.isSafeInteger(cents)) throw new Error('奖金总额过大。');
    return cents;
  }

  // 两级分摊均按最大余数补足分币，同余数时保留排名顺序。中间乘积可能超过安全整数。
  function splitCents(cents, weights) {
    const total = BigInt(weights.reduce((sum, weight) => sum + weight, 0));
    const remainders = [];
    const shares = weights.map(function (weight, index) {
      const product = BigInt(cents) * BigInt(weight);
      remainders.push({ index, value: Number(product % total) });
      return Number(product / total);
    });
    const left = cents - shares.reduce((sum, share) => sum + share, 0);
    remainders.sort((a, b) => b.value - a.value).slice(0, left).forEach(part => shares[part.index]++);
    return shares;
  }

  function checkGroups(groups, basis) {
    if (!groups.length) return '请先配置小组并查询工时。';
    if (groups.length > TEAM.length) return '奖金规则最多支持 6 个小组。';
    const ids = new Set();
    const people = new Set();
    for (const group of groups) {
      if (!group.id || ids.has(group.id)) return '请检查小组编号是否为空或重复。';
      ids.add(group.id);
      if (group.members.length < 3 || group.members.length > MEMBER.length + 2) {
        return '每组需有 3 至 6 人（含组长），请检查小组人数。';
      }
      if (!group.complete || !Number.isFinite(group[basis])) return '工时数据不完整，请重新查询。';
      for (const member of group.members) {
        if (!member.id || !member.complete || !Number.isFinite(member[basis])) return '工时数据不完整，请重新查询。';
        if (people.has(member.id)) return '存在重复成员，请确保每人只参与一个小组。';
        people.add(member.id);
      }
    }
    if (!groups.some(group => group[basis] > 0)) return '当前筛选范围内暂无计入的工时。';
    return '';
  }

  function calculate({ groups = [], basis = 'est', cents = null, leaders = {}, teamOrder, memberOrders = {} }) {
    const blocked = checkGroups(groups, basis);
    let reason = blocked;

    function ordered(items, order, compare) {
      if (Array.isArray(order) && order.length) {
        const positions = new Map(order.map((id, index) => [id, index]));
        if (positions.size === items.length && order.length === items.length && items.every(item => positions.has(item.id))) {
          return items.slice().sort((a, b) => positions.get(a.id) - positions.get(b.id));
        }
        reason = reason || '手动排名与当前名单不一致，请重置排名。';
      }
      return items.slice().sort(compare);
    }

    // 总工时精度为 0.01 小时。交叉相乘比较人均工时，避免展示值舍入造成假并列。
    const sorted = ordered(groups, teamOrder, (a, b) =>
      Math.round(b[basis] * 100) * a.members.length - Math.round(a[basis] * 100) * b.members.length);
    const teams = sorted.map(function (group, index) {
      const leader = group.members.find(member => member.id === leaders[group.id]);
      if (!leader) reason = reason || '请为每个小组选择组长。';
      const others = ordered(group.members.filter(member => member !== leader), memberOrders[group.id],
        (a, b) => b[basis] - a[basis] || a.name.localeCompare(b.name, 'zh-CN'));
      const members = others.map(function (member, i) {
        return {
          ...member, lead: false, rank: blocked ? null : i + 1, cents: null,
          coefficient: blocked || !leader ? null : (i === others.length - 1 ? 0 : MEMBER[i])
        };
      });
      if (leader) members.unshift({ ...leader, lead: true, rank: null, coefficient: null, cents: null });
      const coefficient = blocked ? null : TEAM[index];
      return {
        ...group, members, rank: blocked ? null : index + 1, coefficient,
        weight: blocked ? null : coefficient * (group.members.length - 1),
        cents: null, leadCents: null, memberPool: null
      };
    });
    if (!reason && cents === null) reason = '请输入奖金总额。';
    if (!reason && (!Number.isSafeInteger(cents) || cents < 0)) reason = '奖金总额无效，请重新输入。';
    if (reason) return { reason, paid: null, teams };

    const amounts = splitCents(cents, teams.map(team => team.weight));
    teams.forEach(function (team, index) {
      team.cents = amounts[index];
      team.leadCents = Number((BigInt(team.cents) + 2n) / 5n);
      team.memberPool = team.cents - team.leadCents;
      team.members[0].cents = team.leadCents;
      const members = team.members.slice(1);
      const shares = splitCents(team.memberPool, members.map(member => member.coefficient));
      members.forEach((member, i) => { member.cents = shares[i]; });
    });
    return { reason: '', paid: amounts.reduce((sum, amount) => sum + amount, 0), teams };
  }

  // 直接拆分十进制整数，避免大额金额除以 100 后丢失分位。
  function yuan(cents) {
    const digits = String(cents).padStart(3, '0');
    return digits.slice(0, -2) + '.' + digits.slice(-2);
  }

  function toCsv(result, { query, basis, taskScope, manual } = {}) {
    if (!result || result.reason || !Number.isSafeInteger(result.paid) || result.paid < 0 || !result.teams?.length) {
      throw new Error('请先完成奖金试算再导出。');
    }
    const { csvCell, csvSafeText, taskScopeLabel } = NS.stats;
    const dateLabels = { planEnd: '计划完成时间', finishTime: '实际完成时间', planStart: '计划开始时间' };
    const scope = [
      query.start, query.end, dateLabels[query.dateBasis], basis === 'act' ? '实际工时' : '预计工时',
      taskScopeLabel(taskScope), query.excludeCancelled ? '是' : '否', manual ? '手动调整' : '按工时自动排名'
    ];
    const rows = [[
      '小组', '小组名次', '小组人均工时（小时）', '姓名', '角色', '组员名次', '个人工时（小时）',
      '个人奖金（元）', '小组奖金（元）', '试算总计（元）',
      '开始日期', '结束日期', '归集口径', '工时口径', '任务状态', '排除已取消', '排名方式'
    ]];
    // 各级金额分列，小组奖金只在组长行列一次，按列求和都应等于试算总额。
    for (const team of result.teams) {
      for (const member of team.members) {
        rows.push([
          team.name, team.rank, basis === 'act' ? team.avgAct : team.avgEst,
          member.name, member.lead ? '组长' : '组员', member.rank, member[basis],
          yuan(member.cents), member.lead ? yuan(team.cents) : '', '', ...scope
        ]);
      }
    }
    rows.push(['总计', ...Array(8).fill(''), yuan(result.paid), ...scope]);
    const lines = rows.map(row => row.map(value =>
      csvCell(typeof value === 'string' ? csvSafeText(value) : value)).join(','));
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  NS.bonus = { parseCents, calculate, toCsv };
})();
