import { dayKey } from './dates';
import { computeSummary, miniOfDay } from './logic';
import { clearDelivered, rescheduleAll } from './notifications';
import { loadState, newId, saveState, type AppState } from './storage';
import { refreshWidget } from './widgetSync';

/** Propage un nouvel état partout : stockage, notifs, widget. */
export async function commit(state: AppState): Promise<AppState> {
  await saveState(state);
  await Promise.allSettled([rescheduleAll(state), refreshWidget(state)]);
  return state;
}

/** Le mini du jour tel qu'affiché aujourd'hui. */
export function todayMini(state: AppState, today = dayKey()) {
  const sum = computeSummary(state, today);
  return miniOfDay(today, state.rerolls[today] ?? 0, sum.totals.minis);
}

/** Valide le mini du jour depuis le widget (app fermée). */
export async function doMiniFromWidget(): Promise<AppState> {
  const state = await loadState();
  const now = new Date();
  const today = dayKey(now);
  if (!state.activities.some((a) => a.date === today)) {
    const pick = todayMini(state, today);
    state.activities = [
      ...state.activities,
      { id: newId(), type: 'mini', date: today, at: now.toISOString(), exerciseId: pick.def.exerciseId, amount: pick.amount },
    ];
  }
  await clearDelivered().catch(() => {});
  return commit(state);
}
