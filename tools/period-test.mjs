// node tools/period-test.mjs
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const window = {};
for (const name of ['util', 'period']) {
  runInNewContext(readFileSync(new URL('../src/' + name + '.js', import.meta.url), 'utf8'), { window, Date });
}
const { period, util } = window.YXWT;
const today = '2026-12-12';
const resolve = (key, day = today) => period.resolve({ key }, day);
const dates = range => [range.start, range.end];

assert.deepEqual(dates(resolve('today')), [today, today]);
assert.deepEqual(dates(resolve('yesterday', '2027-01-01')), ['2026-12-31', '2026-12-31']);
assert.deepEqual(dates(resolve('thisMonth', '2027-01-01')), ['2027-01-01', '2027-01-31']);
assert.deepEqual(dates(resolve('month:2026-12', '2027-01-01')), ['2026-12-01', '2026-12-31']);
assert.deepEqual(dates(resolve('week:2026-12:1')), ['2026-12-01', '2026-12-06']);
assert.deepEqual(dates(resolve('week:2026-12:2')), ['2026-12-07', '2026-12-13']);
assert.deepEqual(dates(resolve('week:2026-12:5')), ['2026-12-28', '2026-12-31']);
assert.deepEqual(dates(resolve('week:2026-08:6')), ['2026-08-31', '2026-08-31']);
assert.deepEqual(dates(resolve('month:2028-02', '2028-01-31')), ['2028-02-01', '2028-02-29']);
assert.deepEqual(dates(resolve('week:2027-03:1')), ['2027-03-01', '2027-03-07']);
for (const key of ['month:2026-05', 'month:2027-04', 'month:2026-13', 'month:2026-00', 'month:2026-07:1',
  'week:2026-12:6', 'week:2026-12:0', 'week:2026-12:01', 'week:2026-10:2:3', 'custom', 'unknown', '', null]) {
  assert.equal(resolve(key), null);
}
const custom = (start, end) => period.resolve({ key: 'custom', start, end }, today);
assert.ok(custom('2024-02-29', '2026-12-12'));
assert.equal(custom('2026-02-29', today), null);
assert.equal(custom('2026-11-31', today), null);
assert.equal(custom('2026-11-12 12:00:00', today), null);
assert.equal(custom('2026-12-13', today), null);
assert.equal(custom(today, null), null);
for (const { key, start, end } of util.rangePresets(today)) {
  assert.deepEqual(dates(resolve(key)), [start, end]);
}

// 逐月验证每个日期只出现一次，并且周一开周、周日收尾（首尾周允许截断）。
for (let i = 0; i < 48; i++) {
  const day = new Date(2026, i, 15);
  const id = util.toYMD(day).slice(0, 7);
  const whole = resolve('month:' + id, day);
  const days = [];
  for (let n = 1; n <= 6; n++) {
    const week = resolve('week:' + id + ':' + n, day);
    if (!week) break;
    if (week.start !== whole.start) assert.equal(util.parseYMD(week.start).getDay(), 1);
    if (week.end !== whole.end) assert.equal(util.parseYMD(week.end).getDay(), 0);
    days.push(...util.daysBetween(week.start, week.end));
  }
  assert.deepEqual(days, [...util.daysBetween(whole.start, whole.end)]);
}

window.YXWT.ui = {
  h(tag, props = {}) {
    return { tag, ...props, children: [], dataset: {},
      setAttribute(key, value) { this[key] = value; },
      appendChild(child) { this.children.push(child); return child; } };
  }
};
let change;
function controls(key, disabled) {
  const nodes = [];
  function visit(node) {
    nodes.push(node);
    node.children.forEach(visit);
  }
  visit(period.picker({ key, today, disabled, onChange: value => { change = value; } }));
  return id => nodes.find(node => node.dataset.focusKey === 'preset-' + id);
}
const view = controls('thisMonth');
assert.equal(view('thisMonth')['aria-pressed'], 'true');
assert.equal(view('wholeMonth')['aria-pressed'], 'true');
assert.equal(view('week:2026-12:1').children[0].text, '12/1–12/6');
view('week:2026-12:2').onclick();
assert.equal(change.key, 'week:2026-12:2');
const second = controls(change.key);
assert.equal(second('week:2026-12:2')['aria-pressed'], 'true');
assert.equal(second('wholeMonth')['aria-pressed'], 'false');
second('wholeMonth').onclick();
assert.deepEqual(dates(change), ['2026-12-01', '2026-12-31']);
second('prevMonth').onclick();
assert.equal(change.key, 'month:2026-11');
second('nextMonth').onclick();
assert.equal(change.key, 'month:2027-01');
const select = view('month');
assert.deepEqual(select.children.map(item => item.value), [
  '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12', '2027-01', '2027-02', '2027-03'
]);
select.value = '2026-10';
select.onchange();
assert.equal(select.value, '2026-12');
assert.equal(change.key, 'month:2026-10');
assert.equal(controls('month:2026-06')('prevMonth').disabled, true);
assert.equal(controls('month:2027-03')('nextMonth').disabled, true);
assert.equal(controls('today')('wholeMonth'), undefined);
assert.equal(controls('yesterday')('month').value, '');
assert.equal(controls('thisWeek')('thisMonth')['aria-pressed'], 'false');
const off = controls('thisMonth', true);
for (const key of ['today', 'month', 'nextMonth', 'wholeMonth', 'week:2026-12:3']) assert.ok(off(key).disabled);
const more = period.more({ key: 'thisWeek', today, onChange: value => { change = value; } });
assert.equal(more.value, 'thisWeek');
assert.deepEqual(more.children.map(item => item.text), ['更多快捷日期', '本周', '上周', '下周', '近7天', '近30天']);
more.value = 'lastWeek';
more.onchange();
assert.deepEqual(dates(change), ['2026-11-30', '2026-12-06']);
console.log('日期选择器通过，覆盖跨年、闰年、48 个月的首尾自然周、整月恢复、边界、旧预设和自定义日期。');
