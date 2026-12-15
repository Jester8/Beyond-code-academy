import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COURSES } from '../db/catalogue.ts';
import { ALL_COURSES, findCourse, lessonText } from '../lib/courses.ts';
import { upcoming, WEEKLY } from '../lib/live.ts';
import { cleanCode, CODE_SPACE, type Course, examNeeds, formatCode, isMeetingLink, isPromoCode, lanes, moduleReady, nextStep, openLessons, progress, publishProblems, QUESTIONS, safePath, suggest } from '../lib/rules.ts';

const lesson = (id: string, ready = true) => ({ id, position: 1, title: id, minutes: 5, ready, video: null, channel: null });
const course = (code: string, kind: Course['kind'], weeks: string[][], companions: string[] = [], ready = true): Course => ({
  code, kind, category: 'Data', title: code, summary: '', outcomes: [], weeks: weeks.length, free: false, status: 'open', companions,
  modules: weeks.map((ids, i) => ({ id: `${code}-${i}`, position: i + 1, title: `Week ${i + 1}`, lessons: ids.map((id) => lesson(id, ready)) })),
});
const mk = course('MK101', 'business', [['mk1'], ['mk2']]);
const sl = course('SL101', 'business', [['sl1']]);
const da = course('DA101', 'tech', [['da1'], ['da2'], ['da3']], ['MK101', 'SL101']);

test('a week with one unwritten lesson stays closed', () => {
  assert.equal(moduleReady({ id: 'm', position: 1, title: '', lessons: [lesson('a'), lesson('b', false)] }), false);
  assert.equal(moduleReady({ id: 'm', position: 1, title: '', lessons: [] }), false);
});

test('selling weeks run beside tech weeks, marketing before sales', () => {
  assert.deepEqual(lanes(da, [mk, sl]).map((w) => [w.learn?.lessons[0].id, w.sell?.module.lessons[0].id]), [['da1', 'mk1'], ['da2', 'mk2'], ['da3', 'sl1']]);
});

test('the next step finishes a week in both lanes before moving on', () => {
  const step = (...done: string[]) => nextStep(da, [mk, sl], new Set(done))?.lesson.id;
  assert.equal(step(), 'da1');
  assert.equal(step('da1'), 'mk1');
  assert.equal(step('da1', 'mk1'), 'da2');
  assert.equal(step('da1', 'mk1', 'da2', 'mk2', 'da3', 'sl1'), undefined);
});

test('the exam stays locked until the marketing and sales courses are finished', () => {
  const tech = new Set(['da1', 'da2', 'da3']);
  assert.deepEqual(examNeeds(da, [mk, sl], tech).map((n) => n.code), ['MK101', 'SL101']);
  assert.deepEqual(examNeeds(da, [mk, sl], new Set([...tech, 'mk1', 'mk2', 'sl1'])), []);
});

test('an unwritten lesson counts as unfinished, so progress never claims 100% early', () => {
  const c = course('X', 'tech', [['a']], ['MK101']);
  c.modules.push({ id: 'x2', position: 2, title: '', lessons: [lesson('b', false)] });
  assert.equal(progress(c, new Set(['a'])).percent, 50);
  assert.equal(progress(c, new Set(['a'])).complete, false);
});

test('a tech course cannot be published without a marketing or sales course', () => {
  assert.match(publishProblems(course('FE201', 'tech', [['a']]))[0], /marketing or sales/);
  assert.deepEqual(publishProblems(da), []);
  assert.deepEqual(publishProblems(mk), []);
  assert.match(publishProblems(course('AI102', 'ai', []))[0], /outline/);
});

test('every set of onboarding answers leads to real courses', () => {
  const codes = new Set(COURSES.map((c) => c.code));
  for (const level of Object.keys(QUESTIONS.level.options)) for (const interest of Object.keys(QUESTIONS.interest.options))
    for (const goal of Object.keys(QUESTIONS.goal.options)) for (const hours of Object.keys(QUESTIONS.hours.options)) {
      const picks = suggest({ level, interest, goal, hours });
      assert.ok(picks.length >= 2 && picks.every((p) => codes.has(p.code)));
      assert.equal(new Set(picks.map((p) => p.code)).size, picks.length);
    }
});

test('codes are easy to read and forgiving to type', () => {
  const code = formatCode(Array.from({ length: 8 }, (_, i) => i * 37));
  assert.match(code, /^BC27-[2-9A-Z]{4}-[2-9A-Z]{4}$/);
  assert.equal(cleanCode(` ${code.toLowerCase().replaceAll('-', ' ')} `), code);
  assert.equal(CODE_SPACE, 30);
});

test('people are only sent back to pages on this site', () => {
  assert.equal(safePath('/learn/DA101'), '/learn/DA101');
  for (const bad of ['https://evil.test', '//evil.test', '/\\evil.test', 'javascript:alert(1)', null]) assert.equal(safePath(bad), '/dashboard');
});

test('promo codes are accepted in the Beyond Code 2027 format only', () => {
  const code = formatCode([1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(isPromoCode(code), true);
  assert.equal(isPromoCode(cleanCode(code.toLowerCase().replaceAll('-', ''))), true);
  for (const bad of ['', 'BC27-0000-0000', 'BC26-2345-6789', 'BC27-2345-678', 'hello']) assert.equal(isPromoCode(bad), false, bad);
});

test('courses are built from the code files, with no database', () => {
  assert.equal(ALL_COURSES.length, COURSES.length);
  const ids = ALL_COURSES.flatMap((c) => c.modules.flatMap((m) => m.lessons.map((l) => l.id)));
  assert.equal(new Set(ids).size, ids.length, 'lesson ids are unique');
  for (const c of ALL_COURSES) for (const l of openLessons(c)) {
    const text = lessonText(l.id);
    assert.ok(text && (text.video || (text.body && text.questions.length)), `${c.code} ${l.id}`);
  }
  assert.equal(findCourse('da101')?.code, 'DA101');
});

test('live classes repeat weekly, point at real courses and never show an ended class', () => {
  for (const w of WEEKLY) {
    assert.ok(!w.course || findCourse(w.course), w.key);
    assert.ok(!w.link || isMeetingLink(w.link), w.key);
  }
  const now = new Date('2027-04-07T17:50:00Z'); // a Wednesday, 6:50pm in Lagos
  const list = upcoming({ now });
  assert.equal(list.length, WEEKLY.length * 2 - 1, 'two weeks, less the class that has ended today');
  assert.ok(list.every((l) => l.state !== 'ended'));
  assert.deepEqual(list.map((l) => l.startsAt.getTime()), list.map((l) => l.startsAt.getTime()).toSorted((a, b) => a - b));
  assert.equal(list[0].state, 'soon', 'office hours at 7pm: the link opens 15 minutes before');
  assert.ok(upcoming({ now, course: 'FE101' }).every((l) => l.courseCode === 'FE101'));
});

test('every video in the catalogue was checked, and every pairing points to a real course', async () => {
  const { default: videos } = await import('../db/videos.json', { with: { type: 'json' } });
  const codes = new Set(COURSES.map((c) => c.code));
  assert.equal(codes.size, COURSES.length, 'course codes are unique');
  for (const c of COURSES) {
    assert.ok(c.modules.length > 0 && c.outcomes.length > 0, c.code);
    for (const code of c.companions ?? []) assert.ok(codes.has(code) && COURSES.find((x) => x.code === code)!.kind === 'business', `${c.code} → ${code}`);
    if (c.kind === 'tech') assert.ok(c.companions?.length, `${c.code} needs marketing or sales`);
    for (const m of c.modules) for (const l of m.lessons) if (typeof l !== 'string' && 'video' in l) assert.ok(l.video in videos, `${c.code}: ${l.video}`);
  }
});

test('every written lesson is short and has a valid quiz', () => {
  for (const c of COURSES) for (const m of c.modules) for (const l of m.lessons) {
    if (typeof l === 'string' || 'video' in l) continue;
    assert.ok(l.minutes <= 15, l.title);
    assert.ok(l.quiz.length >= 2, l.title);
    for (const [prompt, options, answer, why] of l.quiz) assert.ok(prompt && why && options.length === 3 && options[answer], `${l.title}: ${prompt}`);
  }
});
