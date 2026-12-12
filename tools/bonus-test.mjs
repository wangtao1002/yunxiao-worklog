// node tools/bonus-test.mjs
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const window = {};
for (const name of ['stats', 'team-stats', 'bonus']) {
  runInNewContext(readFileSync(new URL(`../src/${name}.js`, import.meta.url), 'utf8'), { window });
}
const { teamStats, bonus } = window.YXWT;

function fixture(sizes, options = {}) {
  const members = [], rows = [], leaders = {};
  const config = sizes.map((size, i) => {
    const id = 'g' + i;
    const memberIds = Array.from({ length: size }, (_, j) => id + '-' + j);
    leaders[id] = memberIds[0];
    memberIds.forEach((assigneeId, j) => {
      members.push({ id: assigneeId, name: ['丙', '乙', '甲', '丁', '戊', '己', '庚'][j] });
      rows.push({ assigneeId, est: 10 - i, act: j });
    });
    return { id, memberIds, name: id };
  });
  const result = teamStats.aggregate(config, members, rows, options);
  const groups = config.map(group => result.groups.find(item => item.id === group.id));
  return { groups, leaders };
}

function blocked(input, explanation) {
  const result = bonus.calculate(input);
  assert.match(result.reason, explanation);
  assert.equal(result.paid, null);
  for (const team of result.teams) {
    assert.equal(team.cents, null);
    assert.equal(team.leadCents, null);
    assert.equal(team.memberPool, null);
    for (const member of team.members) assert.equal(member.cents, null);
  }
  return result.teams;
}

for (const text of [null, undefined, '', '  ']) assert.equal(bonus.parseCents(text), null);
for (const [text, cents] of [['0', 0], ['01.2', 120], [' 0.29 ', 29], ['90071992547409.91', Number.MAX_SAFE_INTEGER]]) {
  assert.equal(bonus.parseCents(text), cents);
}
for (const text of ['-1', '1.005', '1e4', 'NaN', '2元', '1,00', '90071992547409.92']) {
  assert.throws(() => bonus.parseCents(text), /金额|总额/);
}

const input = { ...fixture([5, 6]), cents: 157 };
const before = JSON.stringify(input);
const preview = blocked({ ...input, cents: null }, /总额/);
assert.deepEqual(preview.map(t => t.rank), [1, 2]);
assert.deepEqual(Array.from(preview[0].members, m => m.rank), [null, 1, 2, 3, 4]);
const unassigned = blocked({ ...input, leaders: {} }, /组长/);
assert.ok(unassigned.every(t => t.members.every(m => !m.lead && m.coefficient === null)));
const { teams } = bonus.calculate(input);
assert.deepEqual(teams.map(t => t.id), ['g0', 'g1']); // 第一组总工时较少，人均工时较高。
assert.deepEqual(teams.map(t => t.weight), [76, 80]);
assert.deepEqual(teams.map(t => t.cents), [76, 81]);
assert.deepEqual(Array.from(teams[0].members, m => m.name), ['丙', '丁', '甲', '戊', '乙']);
assert.deepEqual(Array.from(teams[0].members, m => m.cents), [15, 26, 20, 15, 0]);
assert.deepEqual(Array.from(teams[1].members, m => m.cents), [16, 23, 19, 14, 9, 0]);
const actual = bonus.calculate({ ...input, basis: 'act' });
assert.equal(actual.teams[0].id, 'g1');
assert.equal(actual.teams[0].members[1].id, 'g1-5');
const manual = bonus.calculate({
  ...input, teamOrder: ['g1', 'g0'], memberOrders: { g0: ['g0-1', 'g0-2', 'g0-3', 'g0-4'] }
});
assert.equal(manual.teams[0].id, 'g1');
assert.equal(manual.teams[1].members[1].id, 'g0-1');
assert.equal(manual.teams[1].members[4].cents, 0);
assert.equal(JSON.stringify(input), before);

const tie = fixture([3, 4]);
tie.groups[1].est = 40;
tie.groups.reverse();
assert.equal(bonus.calculate(tie).teams[0].id, 'g1');
tie.groups[0].est = 39.99;
assert.equal(bonus.calculate(tie).teams[0].id, 'g0');
assert.deepEqual(bonus.calculate({ ...fixture([4, 3, 4]), cents: 64 }).teams.map(t => t.cents), [29, 16, 19]);
assert.deepEqual(Array.from(bonus.calculate({ ...fixture([5]), cents: 8 }).teams[0].members, m => m.cents), [2, 3, 2, 1, 0]);
assert.equal(bonus.calculate({ ...fixture([3]), cents: 9007199254740987 }).teams[0].leadCents, 1801439850948197);

blocked(fixture([]), /小组/);
blocked(fixture([3, 3, 3, 3, 3, 3, 3]), /最多/);
for (const n of [2, 7]) blocked(fixture([n]), /人数/);
blocked({ ...fixture([3], { truncated: true }), cents: 100 }, /不完整/);
blocked({ ...fixture([3], { memberErrors: [{ id: 'g0-1' }] }), cents: 100 }, /不完整/);
const duplicate = fixture([3, 3]);
duplicate.groups[1].members[1].id = duplicate.groups[0].members[0].id;
blocked({ ...duplicate, cents: 100 }, /重复成员/);
const empty = fixture([3]);
empty.groups[0].est = 0;
blocked({ ...empty, cents: 100 }, /暂无/);
blocked({ ...input, teamOrder: ['g0', 'g0'] }, /重置/);
blocked({ ...input, memberOrders: { g1: ['g1-1'] } }, /重置/);
for (const cents of [-1, 1.1, Infinity, Number.MAX_SAFE_INTEGER + 1]) blocked({ ...input, cents }, /无效/);

const full = fixture([6, 5, 4, 3, 6, 5]);
for (const cents of [...Array(301).keys(), 1234567, Number.MAX_SAFE_INTEGER]) {
  const result = bonus.calculate({ ...full, cents });
  assert.equal(result.reason, '');
  assert.equal(result.paid, cents);
  assert.deepEqual(result.teams.map(t => t.coefficient), [19, 16, 13, 10, 7, 0]);
  assert.equal(result.teams[5].cents, 0);
  assert.equal(result.teams.reduce((sum, t) => sum + t.cents, 0), cents);
  for (const team of result.teams) {
    assert.equal(team.members[0].cents, team.leadCents);
    assert.equal(team.members[team.members.length - 1].cents, 0);
    assert.equal(team.leadCents + team.memberPool, team.cents);
    assert.equal(team.members.reduce((sum, m) => sum + m.cents, 0), team.cents);
  }
}
const query = { start: '2026-01-01', end: '2026-01-31', dateBasis: 'planStart', excludeCancelled: true };
const report = { query, basis: 'est', taskScope: ['进行中', ''], manual: true };
assert.throws(() => bonus.toCsv(bonus.calculate({ ...input, cents: null }), report), /试算/);
assert.throws(() => bonus.toCsv(bonus.calculate({ ...input, leaders: {} }), report), /试算/);
const csv = bonus.toCsv(manual, report);
assert.equal(csv.charCodeAt(0), 0xfeff);
assert.ok(csv.endsWith('\r\n'));
const [header, ...rows] = csv.slice(1, -2).split('\r\n').map(line => line.split(','));
assert.equal(rows.length, 12);
assert.ok(rows.every(row => row.length === header.length));
assert.equal(header.length, 17);
assert.doesNotMatch(csv, /系数|组长占比|20%/);
assert.deepEqual(rows[0].slice(0, 7), ['g1', '1', '9', '丙', '组长', '', '9']);
assert.deepEqual(rows[7].slice(0, 7), ['g0', '2', '10', '乙', '组员', '1', '10']);
assert.deepEqual(rows[0].slice(10), [query.start, query.end, '计划开始时间', '预计工时', '进行中、(无状态)', '是', '手动调整']);
for (const [column, count] of [[7, 11], [8, 2], [9, 1]]) {
  const amounts = rows.map(row => row[column]).filter(Boolean);
  assert.equal(amounts.length, count);
  assert.ok(amounts.every(text => /^\d+\.\d{2}$/.test(text)));
  assert.equal(amounts.reduce((sum, amount) => sum + bonus.parseCents(amount), 0), manual.paid);
}
assert.equal(rows[11][0], '总计');
assert.equal(rows[11][9], '1.57');
const actualCsv = bonus.toCsv(actual, {
  query: { ...query, dateBasis: 'finishTime', excludeCancelled: false }, basis: 'act', taskScope: 'completed', manual: false
});
assert.ok(actualCsv.includes('g1,1,2.5,己,组员,1,5,'));
assert.ok(actualCsv.includes('实际完成时间,实际工时,仅已完成,否,按工时自动排名'));
const unsafe = fixture([3]);
unsafe.groups[0].name = '  =1+1';
unsafe.groups[0].members[0].name = '@名字,"引号"\n换行';
const escaped = bonus.toCsv(bonus.calculate({ ...unsafe, cents: 0 }), { ...report, taskScope: ['+SUM(2,3)'] });
assert.ok(escaped.includes("'  =1+1,"));
assert.ok(escaped.includes("\"'@名字,\"\"引号\"\"\n换行\""));
assert.ok(escaped.includes("\"'+SUM(2,3)\""));
assert.ok(escaped.includes(',0.00,0.00,'));
const high = bonus.toCsv(bonus.calculate({ ...fixture([3]), cents: Number.MAX_SAFE_INTEGER }), { ...report, taskScope: 'all' });
assert.ok(high.includes(',90071992547409.91,'));
assert.ok(high.includes(',全部任务,'));
console.log('奖金试算通过：金额、排名、手调、异常数据、分币尾差与 CSV 导出。');
