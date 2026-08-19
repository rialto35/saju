'use strict';

const assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const path = require('node:path');

const cli = path.join(__dirname, 'manse.cjs');

function runJson(args) {
  return JSON.parse(execFileSync(process.execPath, [cli, ...args, '--json'], { encoding: 'utf8' }));
}

// lunar-javascript v1.7.6 공식 테스트 기준: 2020-05-24 = 음력 2020년 윤4월 2일.
const leap = runJson(['2020-04-02', '13:00', '남', '음력', '윤달', '표준시']);
assert.deepEqual(leap.input.solarBefore, { year: 2020, month: 5, day: 24, hour: 13, minute: 0 });

const regular = runJson(['2020-04-02', '13:00', '남', '음력', '표준시']);
assert.notDeepEqual(regular.input.solarBefore, leap.input.solarBefore);

const seoul = runJson(['2020-05-24', '00:10', '남', '서울']);
assert.equal(seoul.input.offsetMin, -32);
assert.deepEqual(seoul.input.solarAfter, { year: 2020, month: 5, day: 23, hour: 23, minute: 38 });
assert.equal(seoul.input.dateShifted, true);

const invalidLeap = spawnSync(process.execPath, [cli, '2020-04-02', '13:00', '남', '윤달', '--json'], { encoding: 'utf8' });
assert.notEqual(invalidLeap.status, 0);
assert.match(invalidLeap.stderr, /윤달은 음력 입력과 함께/);

console.log('manse input tests passed');
