import * as Notifications from 'expo-notifications';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState as RNAppState, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { Btn, Confetti, tap } from './src/components/ui';
import { dayKey } from './src/dates';
import { computeSummary, type ActivityResult } from './src/logic';
import { bravo } from './src/messages';
import { commit as propagate } from './src/actions';
import { clearDelivered, ensurePermission, rescheduleAll, setupNotifications } from './src/notifications';
import { ProgressScreen } from './src/screens/Progress';
import { RunScreen } from './src/screens/Run';
import { SettingsSheet } from './src/screens/Settings';
import { TodayScreen } from './src/screens/Today';
import { WorkoutScreen } from './src/screens/Workout';
import { EMPTY_STATE, loadState, newId, type Activity, type AppState } from './src/storage';
import { useTheme } from './src/theme';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

export type Tab = 'today' | 'workout' | 'run' | 'progress';

/** Nouvelle activité sans id ni horodatage : App les ajoute. */
export type NewActivity = Activity extends infer A ? (A extends Activity ? Omit<A, 'id' | 'date' | 'at'> : never) : never;

export default function App() {
  return (
    <SafeAreaProvider>
      <Root />
    </SafeAreaProvider>
  );
}

const TABS: { id: Tab; label: string; emoji: string }[] = [
  { id: 'today', label: 'Aujourd’hui', emoji: '🎲' },
  { id: 'workout', label: 'Séance', emoji: '🏋️' },
  { id: 'run', label: 'Course', emoji: '👟' },
  { id: 'progress', label: 'Progrès', emoji: '📈' },
];

function Root() {
  const [state, setState] = useState<AppState>(EMPTY_STATE);
  const theme = useTheme(state.settings.ambiance);
  const [loaded, setLoaded] = useState(false);
  const [today, setToday] = useState(dayKey());
  const [tab, setTab] = useState<Tab>('today');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [celebration, setCelebration] = useState<{ type: Activity['type']; result: ActivityResult } | null>(null);
  const [burst, setBurst] = useState(0);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    (async () => {
      const s = await loadState();
      setState(s);
      setLoaded(true);
      await setupNotifications().catch(() => {});
      await ensurePermission().catch(() => false);
      await propagate(s).catch(() => s);
    })();
    const sub = RNAppState.addEventListener('change', (st) => {
      if (st === 'active') {
        setToday(dayKey());
        // le widget a pu valider un mini pendant que l'app dormait
        loadState()
          .then((s) => {
            stateRef.current = s;
            setState(s);
            return rescheduleAll(s);
          })
          .catch(() => {});
      }
    });
    return () => sub.remove();
  }, []);

  const commit = useCallback((next: AppState) => {
    stateRef.current = next;
    setState(next);
    propagate(next).catch(() => next);
  }, []);

  const update = useCallback((fn: (s: AppState) => AppState) => commit(fn(stateRef.current)), [commit]);

  const addActivity = useCallback(
    (a: NewActivity) => {
      const now = new Date();
      const full = { ...a, id: newId(), date: dayKey(now), at: now.toISOString() } as Activity;
      const next = { ...stateRef.current, activities: [...stateRef.current.activities, full] };
      commit(next);
      clearDelivered().catch(() => {});
      const sum = computeSummary(next, dayKey(now));
      const result = sum.results[full.id];
      if (result) {
        const big = result.records.length > 0 || result.badges.length > 0 || result.levelUp !== null || result.weekGoalReached;
        tap('success');
        setCelebration({ type: full.type, result });
        setBurst((b) => b + (big ? 1000 : 1));
      }
      setToday(dayKey(now));
    },
    [commit],
  );

  const summary = useMemo(() => computeSummary(state, today), [state, today]);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: theme.bg }} />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }} edges={['top', 'left', 'right']}>
      <StatusBar style="auto" />
      <View style={{ flex: 1 }}>
        {tab === 'today' && (
          <TodayScreen
            theme={theme}
            state={state}
            summary={summary}
            today={today}
            onAdd={addActivity}
            onUpdate={update}
            onGo={setTab}
            onSettings={() => setSettingsOpen(true)}
          />
        )}
        {tab === 'workout' && <WorkoutScreen theme={theme} state={state} summary={summary} onAdd={addActivity} onUpdate={update} />}
        {tab === 'run' && <RunScreen theme={theme} state={state} summary={summary} today={today} onAdd={addActivity} />}
        {tab === 'progress' && <ProgressScreen theme={theme} state={state} summary={summary} today={today} onUpdate={update} />}
      </View>

      <SafeAreaView edges={['bottom']} style={[styles.tabs, { backgroundColor: theme.card, borderColor: theme.line }]}>
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <Pressable
              key={t.id}
              style={styles.tab}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => {
                tap();
                setTab(t.id);
              }}
            >
              <View style={[styles.tabPill, active && { backgroundColor: theme.accentSoft }]}>
                <Text style={{ fontSize: 20 }}>{t.emoji}</Text>
              </View>
              <Text style={{ fontSize: 11, fontWeight: active ? '800' : '600', color: active ? theme.accent : theme.muted }}>{t.label}</Text>
              {t.id === 'workout' && state.draft && <View style={[styles.dot, { backgroundColor: theme.fire }]} />}
            </Pressable>
          );
        })}
      </SafeAreaView>

      <SettingsSheet theme={theme} state={state} open={settingsOpen} settings={state.settings} onClose={() => setSettingsOpen(false)} onUpdate={update} />

      <Modal visible={celebration !== null} transparent animationType="fade" onRequestClose={() => setCelebration(null)}>
        <View style={styles.overlay}>
          {celebration && (
            <View style={[styles.celebrate, { backgroundColor: theme.card }]}>
              <ScrollView contentContainerStyle={{ alignItems: 'center' }}>
                <Text style={{ fontSize: 56 }}>{celebration.result.levelUp ? '🆙' : celebration.result.records.length ? '🏆' : '🎉'}</Text>
                <Text style={[styles.celebrateTitle, { color: theme.ink }]}>{bravo(celebration.type, burst)}</Text>
                <View style={[styles.xpPill, { backgroundColor: theme.lime }]}>
                  <Text style={{ fontWeight: '900', fontSize: 22, color: theme.onLime }}>+{celebration.result.xp} XP</Text>
                </View>
                {celebration.result.levelUp && (
                  <Line theme={theme} emoji="⬆️" text={`Niveau ${celebration.result.levelUp} : ${summary.level.title}`} strong />
                )}
                {celebration.result.weekGoalReached && <Line theme={theme} emoji="✅" text="Objectif de la semaine atteint !" strong />}
                {celebration.result.records.map((r, i) => (
                  <Line key={i} theme={theme} emoji="🏆" text={`Record : ${r.label}, ${r.value}`} />
                ))}
                {celebration.result.badges.map((b) => (
                  <Line key={b.id} theme={theme} emoji={b.emoji} text={`Badge débloqué : ${b.name}`} strong />
                ))}
                <View style={{ height: 16 }} />
                <View style={{ alignSelf: 'stretch' }}>
                  <Btn theme={theme} label="Trop bien" onPress={() => setCelebration(null)} />
                </View>
              </ScrollView>
            </View>
          )}
          <Confetti burstKey={burst} big={burst >= 1000} />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function Line({ theme, emoji, text, strong }: { theme: ReturnType<typeof useTheme>; emoji: string; text: string; strong?: boolean }) {
  return (
    <View style={styles.line}>
      <Text style={{ fontSize: 20, marginRight: 8 }}>{emoji}</Text>
      <Text style={{ color: theme.ink, fontSize: 15, fontWeight: strong ? '800' : '600', flexShrink: 1 }}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', borderTopWidth: 1, paddingTop: 6 },
  tab: { flex: 1, alignItems: 'center', paddingBottom: 6 },
  tabPill: { paddingHorizontal: 16, paddingVertical: 3, borderRadius: 999, marginBottom: 2 },
  dot: { position: 'absolute', top: 2, right: '28%', width: 9, height: 9, borderRadius: 5 },
  overlay: { flex: 1, backgroundColor: 'rgba(10,6,20,0.55)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  celebrate: { borderRadius: 28, padding: 24, width: '100%', maxWidth: 420, maxHeight: '85%' },
  celebrateTitle: { fontSize: 22, fontWeight: '900', textAlign: 'center', marginVertical: 8 },
  xpPill: { borderRadius: 999, paddingHorizontal: 18, paddingVertical: 6, marginVertical: 8 },
  line: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch', marginTop: 8 },
});
