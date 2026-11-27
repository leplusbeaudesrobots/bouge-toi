/// <reference types="node" />
import assert from 'node:assert/strict';
import { addDays } from './dates';
import { computeStreak, computeSummary, levelInfo, miniOfDay, neighbours, nextRun, nextSession, targetFor, xpForLevel } from './logic';
import { effectiveBlocks, RUN_LOOP_FROM, RUN_STEPS, SESSIONS } from './program';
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
const run = (date: string, minutes: number, km: number, extra: { pain?: number; feel?: 1 | 2 | 3; libre?: boolean } = {}): Activity => ({
  id: `r${id++}`, type: 'course', date, at: at(date), kind: extra.libre ? 'libre' : 'facile', planStep: extra.libre ? undefined : 0,
  minutes, km, feel: extra.feel ?? 2, pain: extra.pain ?? 0,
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

test('plan course : avance, répète, recule', () => {
  assert.equal(nextRun([], D0).index, 0);
  assert.equal(nextRun([run(D0, 30, 4.5)], addDays(D0, 2)).index, 1);
  // douleur 3-4 : même étape
  const r2 = nextRun([run(D0, 30, 4.5), run(addDays(D0, 2), 33, 5, { pain: 4 })], addDays(D0, 4));
  assert.equal(r2.index, 1);
  assert.ok(r2.note);
  // douleur forte : recule + pause
  const r3 = nextRun([run(D0, 30, 4.5), run(addDays(D0, 2), 33, 5, { pain: 6 })], addDays(D0, 3));
  assert.equal(r3.index, 0);
  assert.ok(r3.pause);
  // sortie libre : ne bouge pas
  assert.equal(nextRun([run(D0, 20, 3, { libre: true })], addDays(D0, 1)).index, 0);
  // pause de 3 semaines : recule de 2
  const four = [0, 2, 4, 6].map((d) => run(addDays(D0, d), 30, 4.5));
  assert.equal(nextRun(four, addDays(D0, 6 + 21)).index, 2);
});

test('plan course : boucle après la fin, +10 % max', () => {
  const many = Array.from({ length: RUN_STEPS.length + 1 }, (_, i) => run(addDays(D0, i * 2), 40, 6));
  assert.equal(nextRun(many, addDays(D0, RUN_STEPS.length * 2 + 2)).index, RUN_LOOP_FROM + 1);
  const short = nextRun([run(D0, 20, 3, { libre: true })], addDays(D0, 2));
  assert.equal(short.minutes, 22);
});

test('phases et express', () => {
  const A = SESSIONS[0];
  assert.equal(effectiveBlocks(A, 0, false)[0].sets, 2);
  assert.equal(effectiveBlocks(A, 10, false)[0].sets, 3);
  assert.equal(effectiveBlocks(A, 30, false)[0].sets, 4);
  assert.equal(effectiveBlocks(A, 30, true)[0].sets, 2);
});

test('échelles de variantes', () => {
  assert.deepEqual(neighbours('pompes'), { harder: 'pompes_tempo', easier: 'pompes_inclinees' });
  const t = targetFor(SESSIONS[0].blocks[1], [], { ...DEFAULT_SETTINGS, variants: { pompes: 'pompes_declinees' } });
  assert.equal(t.last, null);
});

test('records course', () => {
  const sum = computeSummary(st([run(D0, 36, 5), run(addDays(D0, 3), 33, 5)]), addDays(D0, 3));
  assert.equal(sum.run.fiveK, 33);
  const last = Object.values(sum.results)[1];
  assert.ok(last.records.some((r) => r.label === 'Temps sur 5 km'));
});

console.log(`\n${n} tests OK`);
