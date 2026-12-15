import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays, ageOn, detailsProblem, isMeetingLink, lagosTime, lastWeek, latestBirthDate, liveState, streak } from '../lib/rules.ts';

const TODAY = new Date('2027-04-10T12:00:00Z');
const ok = { phone: '0803 123 4567', dob: '2000-05-01', gender: 'female', location: 'Lagos' };

test('date of birth: real dates only, and age counts the birthday properly', () => {
  assert.equal(ageOn('2000-04-10', TODAY), 27);
  assert.equal(ageOn('2000-04-11', TODAY), 26);
  assert.equal(ageOn('2001-02-29', TODAY), null);
  assert.equal(ageOn('10/04/2000', TODAY), null);
  assert.equal(latestBirthDate(TODAY), '2014-04-10');
});

test('sign-up details: each problem gets a plain message', () => {
  assert.equal(detailsProblem(ok, TODAY), null);
  assert.match(detailsProblem({ ...ok, phone: 'call me' }, TODAY)!, /phone/);
  assert.match(detailsProblem({ ...ok, dob: '' }, TODAY)!, /date of birth/);
  assert.match(detailsProblem({ ...ok, dob: '2015-01-01' }, TODAY)!, /at least 13/);
  assert.match(detailsProblem({ ...ok, dob: '1900-01-01' }, TODAY)!, /year looks wrong/);
  assert.match(detailsProblem({ ...ok, gender: 'x' }, TODAY)!, /gender/);
  assert.match(detailsProblem({ ...ok, location: 'Paris' }, TODAY)!, /state/);
});

test('live classes: tutors type Nigerian time, which is UTC+1', () => {
  assert.equal(lagosTime('2027-04-10', '18:00')!.toISOString(), '2027-04-10T17:00:00.000Z');
  assert.equal(lagosTime('2027-04-10', '00:30')!.toISOString(), '2027-04-09T23:30:00.000Z');
  assert.equal(lagosTime('2027-02-30', '18:00'), null);
  assert.equal(lagosTime('2027-04-10', '6pm'), null);
});

test('live classes: the join link opens 15 minutes before, and the class ends on time', () => {
  const start = new Date('2027-04-10T17:00:00Z');
  const at = (min: number) => new Date(start.getTime() + min * 60_000);
  assert.equal(liveState(start, 60, at(-16)), 'later');
  assert.equal(liveState(start, 60, at(-15)), 'soon');
  assert.equal(liveState(start, 60, at(0)), 'live');
  assert.equal(liveState(start, 60, at(59)), 'live');
  assert.equal(liveState(start, 60, at(60)), 'ended');
  assert.ok(isMeetingLink('https://meet.google.com/abc-defg-hij'));
  assert.ok(!isMeetingLink('http://meet.google.com/abc'));
  assert.ok(!isMeetingLink('javascript:alert(1)'));
});

test('streak: days in a row, still alive until the day is over', () => {
  const today = '2027-04-10';
  assert.equal(streak(new Set([today, '2027-04-09', '2027-04-08', '2027-04-06']), today), 3);
  assert.equal(streak(new Set(['2027-04-09', '2027-04-08']), today), 2);
  assert.equal(streak(new Set(['2027-04-07']), today), 0);
  assert.equal(addDays('2027-03-01', -1), '2027-02-28');
});

test('week chart: seven days, oldest first, ending today', () => {
  const week = lastWeek(new Map([['2027-04-10', 2], ['2027-04-04', 1]]), '2027-04-10');
  assert.equal(week.length, 7);
  assert.deepEqual([week[0].day, week[0].count, week[0].label], ['2027-04-04', 1, 'Sun']);
  assert.deepEqual([week[6].day, week[6].count], ['2027-04-10', 2]);
});
