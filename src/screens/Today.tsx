import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NewActivity, Tab } from '../../App';
import { Bar, Btn, Card, H, Muted, Stepper } from '../components/ui';
import { daysBetween, formatLongDate } from '../dates';
import { JOKERS_MAX, JOURS_POUR_JOKER, miniOfDay, nextRun, nextSession, type Summary } from '../logic';
import { accueil } from '../messages';
import { EXERCISES } from '../program';
import type { AppState } from '../storage';
import type { Theme } from '../theme';

const JOURS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

interface Props {
  theme: Theme;
  state: AppState;
  summary: Summary;
  today: string;
  onAdd: (a: NewActivity) => void;
  onUpdate: (fn: (s: AppState) => AppState) => void;
  onGo: (t: Tab) => void;
  onSettings: () => void;
}

export function TodayScreen({ theme, state, summary, today, onAdd, onUpdate, onGo, onSettings }: Props) {
  const rerolls = state.rerolls[today] ?? 0;
  const pick = useMemo(() => miniOfDay(today, rerolls, summary.totals.minis), [today, rerolls, summary.totals.minis]);
  const ex = EXERCISES[pick.def.exerciseId];
  const [amount, setAmount] = useState<number | null>(null);
  const shown = amount ?? pick.amount;
  const minisToday = state.activities.filter((a) => a.date === today && a.type === 'mini').length;

  const activeDays = [...new Set(state.activities.map((a) => a.date))].filter((d) => d < today).sort();
  const lastDay = activeDays[activeDays.length - 1];
  const gap = lastDay ? daysBetween(lastDay, today) - 1 : 0;
  const { level, streak, week } = summary;
  const session = nextSession(state.activities);
  const run = nextRun(state.activities, today);
  const unit = ex.kind === 'hold' ? ' s' : ex.perSide ? ' /côté' : '';

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Muted theme={theme}>{formatLongDate()}</Muted>
          <H theme={theme} size={26}>Bouge-toi</H>
        </View>
        <Pressable onPress={onSettings} accessibilityRole="button" accessibilityLabel="Réglages" hitSlop={12}>
          <Text style={{ fontSize: 26 }}>⚙️</Text>
        </Pressable>
      </View>

      {/* Niveau */}
      <Card theme={theme} style={{ backgroundColor: theme.accent, borderColor: theme.accent }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '700', opacity: 0.85 }}>Niveau {level.level}</Text>
          <Text style={{ color: '#FFFFFF', fontSize: 13, opacity: 0.85 }}>
            {level.into} / {level.span} XP
          </Text>
        </View>
        <Text style={{ color: '#FFFFFF', fontSize: 24, fontWeight: '900', marginVertical: 6 }}>{level.title}</Text>
        <Bar theme={{ ...theme, off: 'rgba(255,255,255,0.25)' }} ratio={level.into / level.span} color={theme.lime} height={12} />
      </Card>

      <Text style={[styles.hello, { color: theme.ink }]}>{accueil(gap, streak.todayActive, today.length + rerolls)}</Text>

      {/* Mini du jour */}
      <Card theme={theme} style={{ borderColor: streak.todayActive ? theme.green : theme.lime, borderWidth: 2 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ color: theme.muted, fontWeight: '800', fontSize: 13, letterSpacing: 1 }}>
            {minisToday ? `MINI FAIT ✓ ${minisToday > 1 ? `×${minisToday}` : ''}` : 'MINI DU JOUR'}
          </Text>
          {rerolls < 1 && (
            <Pressable
              accessibilityRole="button"
              hitSlop={10}
              onPress={() => {
                setAmount(null);
                onUpdate((s) => ({ ...s, rerolls: { ...s.rerolls, [today]: rerolls + 1 } }));
              }}
            >
              <Text style={{ color: theme.accent, fontWeight: '800' }}>🎲 Relancer</Text>
            </Pressable>
          )}
        </View>
        <View style={{ alignItems: 'center', marginVertical: 12 }}>
          <Text style={{ fontSize: 48 }}>{pick.def.emoji}</Text>
          <Text style={{ color: theme.ink, fontSize: 24, fontWeight: '900', textAlign: 'center', marginTop: 4 }}>{ex.name}</Text>
          <Muted theme={theme} style={{ textAlign: 'center', marginTop: 4 }}>
            {ex.cue}
          </Muted>
          <View style={{ marginTop: 14 }}>
            <Stepper theme={theme} value={shown} onChange={setAmount} step={ex.kind === 'hold' ? 5 : 1} min={1} suffix={unit} big />
          </View>
          {summary.records[ex.id] && (
            <Muted theme={theme} style={{ marginTop: 6 }}>
              Ton record : {summary.records[ex.id].value}
              {ex.kind === 'hold' ? ' s' : ''}
            </Muted>
          )}
        </View>
        <Btn
          theme={theme}
          kind={minisToday ? 'ghost' : 'lime'}
          label={minisToday ? 'J’en refais un (+5 XP)' : 'Fait ! (+10 XP)'}
          onPress={() => {
            onAdd({ type: 'mini', exerciseId: ex.id, amount: shown });
            setAmount(null);
          }}
        />
      </Card>

      {/* Série + jokers */}
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Card theme={theme} style={{ flex: 1 }}>
          <Text style={{ fontSize: 30 }}>🔥</Text>
          <Text style={[styles.big, { color: theme.ink }]}>{streak.streak}</Text>
          <Muted theme={theme}>jour{streak.streak > 1 ? 's' : ''} de série · record {streak.best}</Muted>
        </Card>
        <Card theme={theme} style={{ flex: 1 }}>
          <Text style={{ fontSize: 30 }}>🃏</Text>
          <Text style={[styles.big, { color: theme.ink }]}>
            {streak.jokers}/{JOKERS_MAX}
          </Text>
          <Muted theme={theme}>
            jokers · prochain dans {JOURS_POUR_JOKER - streak.jokerProgress} j actifs
          </Muted>
        </Card>
      </View>
      <Muted theme={theme} style={{ marginTop: -6, marginBottom: 14, textAlign: 'center' }}>
        Un jour sans rien ? Un joker te couvre automatiquement. Les jours de repos sont prévus.
      </Muted>

      {/* Semaine */}
      <Card theme={theme}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <H theme={theme} size={18}>Cette semaine</H>
          <Text style={{ color: week.count >= week.goal ? theme.green : theme.accent, fontWeight: '900', fontSize: 18 }}>
            {week.count}/{week.goal} séances {week.count >= week.goal ? '✓' : ''}
          </Text>
        </View>
        <View style={styles.week}>
          {Object.entries(week.days).map(([d, types], i) => {
            const real = types.filter((t) => t !== 'mini');
            const status = streak.status[d];
            const isToday = d === today;
            const emoji = real.includes('muscu') ? '🏋️' : real.includes('course') ? '👟' : real.includes('natation') ? '🐬' : types.length ? '🍬' : status === 'joker' ? '🃏' : '';
            return (
              <View key={d} style={{ alignItems: 'center', flex: 1 }}>
                <Text style={{ color: isToday ? theme.accent : theme.muted, fontWeight: '800', fontSize: 12 }}>{JOURS[i]}</Text>
                <View
                  style={[
                    styles.dayDot,
                    {
                      backgroundColor: real.length ? theme.accentSoft : types.length ? theme.limeSoft : theme.off,
                      borderColor: isToday ? theme.accent : 'transparent',
                    },
                  ]}
                >
                  <Text style={{ fontSize: 16 }}>{emoji}</Text>
                </View>
              </View>
            );
          })}
        </View>
        {week.count > week.goal && <Muted theme={theme}>Bonus : {week.count - week.goal} séance(s) en plus de l’objectif 🌟</Muted>}
      </Card>

      {/* Prochaines étapes */}
      <Card theme={theme}>
        <Muted theme={theme}>PROCHAINE SÉANCE</Muted>
        <Text style={[styles.next, { color: theme.ink }]}>
          {session.emoji} {session.id} · {session.name}
        </Text>
        <Muted theme={theme}>
          {session.minutes} min · {session.pitch}
        </Muted>
        <View style={{ marginTop: 10 }}>
          <Btn theme={theme} small label={state.draft ? 'Reprendre la séance en cours' : 'Voir la séance'} onPress={() => onGo('workout')} />
        </View>
      </Card>
      <Card theme={theme}>
        <Muted theme={theme}>PROCHAINE COURSE</Muted>
        <Text style={[styles.next, { color: theme.ink }]}>
          {run.workout.emoji} {run.workout.name} · {run.target}
        </Text>
        <Muted theme={theme}>{run.why}</Muted>
        <View style={{ marginTop: 10 }}>
          <Btn theme={theme} small kind="ghost" label="Saisir une course" onPress={() => onGo('run')} />
        </View>
      </Card>
      <Muted theme={theme} style={{ textAlign: 'center', marginBottom: 20 }}>
        Repère : 2 séances par semaine, c’est déjà très bien.
      </Muted>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, paddingBottom: 32 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  hello: { fontSize: 17, fontWeight: '700', marginBottom: 12, marginTop: 2 },
  big: { fontSize: 32, fontWeight: '900', marginTop: 2 },
  week: { flexDirection: 'row', marginTop: 12, marginBottom: 6 },
  dayDot: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', marginTop: 4, borderWidth: 2 },
  next: { fontSize: 19, fontWeight: '900', marginVertical: 4 },
});
