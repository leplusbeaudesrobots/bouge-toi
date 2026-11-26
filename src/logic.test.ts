/// <reference types="node" />
import assert from 'node:assert/strict';
import { addDays } from './dates';
import { computeStreak, computeSummary, levelInfo, miniOfDay, nextRun, nextSession, targetFor, xpForLevel } from './logic';
import { SESSIONS } from './program';
import { DEFAULT_SETTINGS, EMPTY_STATE, type Activity, type AppState } from './storage';

let n = 0;
function test(name: string, fn: () => void) {
  fn();
  n++;
  console.log(`✓ ${name}`);
}

const D0 = '2026-11-02'; // un lundi
const at = (date: string, h = 19) => `${date}T${String(h).padStart(2, '0')}:00:00`;
let id = 0;
const mini = (date: string, amount = 10, exerciseId = 'pompes'): Activity => ({ id: `m${id++}`, type: 'mini', date, at: at(date), exerciseId, amount });
const muscu = (date: string, sessionId: string, sets: { exerciseId: string; values: number[]; weight?: number }[]): Activity => ({
  id: `s${id++}`, type: 'muscu', date, at: at(date), sessionId, sets,
});
const run = (date: string, minutes: number, km: number, kind: 'facile' | 'fun' | 'chrono' = 'facile'): Activity => ({
  id: `r${id++}`, type: 'course', date, at: at(date), kind, minutes, km, feel: 2,
});
const st = (activities: Activity[]): AppState => ({ ...EMPTY_STATE, activities });

test('niveaux', () => {
  assert.equal(xpForLevel(1), 0);
  assert.equal(levelInfo(0).level, 1);
  assert.equal(levelInfo(99).level, 1);
  assert.equal(levelInfo(100).level, 2);
  assert.equal(levelInfo(300).level, 3);
});

test('série : un jour raté consomme un joker, aujourd’hui ne compte pas comme raté', () => {
  const days = new Set([D0, addDays(D0, 1), addDays(D0, 3)]);
  const s = computeStreak(days, addDays(D0, 4));
  assert.equal(s.streak, 3);
  assert.equal(s.jokers, 1);
  assert.equal(s.status[addDays(D0, 2)], 'joker');
  assert.equal(s.todayActive, false);
});

test('série : sans joker elle repart, le record reste', () => {
  const days = new Set([D0, addDays(D0, 1), addDays(D0, 5)]);
  const s = computeStreak(days, addDays(D0, 5));
  assert.equal(s.best, 2);
  assert.equal(s.streak, 1);
});

test('record de pompes battu en mini', () => {
  const sum = computeSummary(st([mini(D0, 10), mini(addDays(D0, 1), 12)]), addDays(D0, 1));
  const last = Object.values(sum.results)[1];
  assert.equal(last.records.length, 1);
  assert.equal(sum.records.pompes.value, 12);
  assert.equal(sum.totals.pompes, 22);
});

test('objectif hebdo : bonus une seule fois', () => {
  const acts = [
    muscu(D0, 'A', [{ exerciseId: 'pompes', values: [8, 8, 7] }]),
    run(addDays(D0, 2), 32, 4.6),
    muscu(addDays(D0, 4), 'B', [{ exerciseId: 'curl', values: [12, 12], weight: 6 }]),
  ];
  const sum = computeSummary(st(acts), addDays(D0, 4));
  assert.equal(sum.weeksOk, 1);
  assert.equal(sum.week.count, 3);
  assert.equal(sum.badges.semaine1, D0.slice(0, 8) + '04');
});

test('rotation des séances A → B → C → A', () => {
  assert.equal(nextSession([]).id, 'A');
  assert.equal(nextSession([muscu(D0, 'A', [])]).id, 'B');
  assert.equal(nextSession([muscu(D0, 'C', [])]).id, 'A');
});

test('double progression', () => {
  const block = SESSIONS[0].blocks[1]; // pompes 3 × 6-12
  const t0 = targetFor(block, [], DEFAULT_SETTINGS);
  assert.deepEqual(t0.values, [6, 6, 6]);
  const t1 = targetFor(block, [muscu(D0, 'A', [{ exerciseId: 'pompes', values: [10, 8, 7] }])], DEFAULT_SETTINGS);
  assert.deepEqual(t1.values, [11, 9, 8]);
  const t2 = targetFor(block, [muscu(D0, 'A', [{ exerciseId: 'pompes', values: [12, 12, 12] }])], DEFAULT_SETTINGS);
  assert.equal(t2.levelUp, true);
  const squat = targetFor(SESSIONS[0].blocks[0], [], DEFAULT_SETTINGS);
  assert.equal(squat.weight, 6);
});

test('kettlebell remplace le soulevé de terre', () => {
  const t = targetFor(SESSIONS[0].blocks[2], [], { ...DEFAULT_SETTINGS, kettlebellKg: 12 });
  assert.equal(t.weight, 12);
});

test('mini du jour stable et relançable', () => {
  const a = miniOfDay(D0, 0, 0);
  assert.deepEqual(miniOfDay(D0, 0, 0), a);
  assert.ok(a.amount > 0);
  const big = miniOfDay(D0, 0, 200);
  assert.ok(big.amount <= a.def.amount * 2 + 5);
});

test('course : alterne facile et fun, +10 % max', () => {
  const s0 = nextRun([], D0);
  assert.equal(s0.workout.kind, 'facile');
  assert.equal(s0.workout.minutes, 33);
  const s1 = nextRun([run(D0, 35, 5)], addDays(D0, 2));
  assert.equal(s1.workout.kind, 'fun');
  const s2 = nextRun([run(D0, 35, 5), run(addDays(D0, 2), 33, 5, 'fun')], addDays(D0, 4));
  assert.equal(s2.workout.minutes, 38);
});

test('records course', () => {
  const sum = computeSummary(st([run(D0, 36, 5), run(addDays(D0, 3), 33, 5)]), addDays(D0, 3));
  assert.equal(sum.run.fiveK, 33);
  const last = Object.values(sum.results)[1];
  assert.ok(last.records.some((r) => r.label === 'Temps sur 5 km'));
});

console.log(`\n${n} tests OK`);
