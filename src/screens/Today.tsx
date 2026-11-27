import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NewActivity, Tab } from '../../App';
import { AmbiancePicker } from '../components/AmbiancePicker';
import { ExerciseSheet } from '../components/ExerciseSheet';
import { Bar, Btn, Card, Muted, Stepper } from '../components/ui';
import { addDays, daysBetween, formatLongDate, parseKey } from '../dates';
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
  const [sheet, setSheet] = useState<string | null>(null);
  const [again, setAgain] = useState(false);
  const shown = amount ?? pick.amount;
  const minisToday = state.activities.filter((a) => a.date === today && a.type === 'mini').length;

  const activeDays = [...new Set(state.activities.map((a) => a.date))].filter((d) => d < today).sort();
  const lastDay = activeDays[activeDays.length - 1];
  const gap = lastDay ? daysBetween(lastDay, today) - 1 : 0;
  const { level, streak, week } = summary;
  const session = nextSession(state.activities);
  const run = nextRun(state.activities, today);
  const unit = ex.kind === 'hold' ? ' s' : ex.perSide ? ' /côté' : '';
  const dow = (parseKey(today).getDay() + 6) % 7;

  const lastWeek = useMemo(() => {
    const from = addDays(week.start, -7);
    const acts = state.activities.filter((a) => a.date >= from && a.date < week.start);
    return {
      total: acts.length,
      real: acts.filter((a) => a.type !== 'mini').length,
      minis: acts.filter((a) => a.type === 'mini').length,
      km: acts.reduce((n, a) => n + (a.type === 'course' ? a.km : 0), 0),
    };
  }, [state.activities, week.start]);

  const showMini = !streak.todayActive || again;

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Muted theme={theme}>{formatLongDate()}</Muted>
          <Text style={[styles.hello, { color: theme.ink }]}>{accueil(gap, streak.todayActive, today.length + rerolls)}</Text>
        </View>
        <Pressable onPress={onSettings} accessibilityRole="button" accessibilityLabel="Réglages" hitSlop={12} style={styles.gear}>
          <Text style={{ fontSize: 22 }}>⚙️</Text>
        </Pressable>
      </View>

      <Pressable onPress={() => onGo('progress')} style={styles.levelRow} accessibilityRole="button" accessibilityLabel={`Niveau ${level.level}, ${level.title}`}>
        <View style={[styles.levelBadge, { backgroundColor: theme.accent }]}>
          <Text style={{ color: theme.onAccent, fontWeight: '900', fontSize: 15 }}>{level.level}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
            <Text style={{ color: theme.ink, fontWeight: '800' }}>{level.title}</Text>
            <Text style={{ color: theme.muted, fontSize: 12 }}>
              {level.span - level.into} XP avant niv. {level.level + 1}
            </Text>
          </View>
          <Bar theme={theme} ratio={level.into / level.span} color={theme.accent} height={8} />
        </View>
      </Pressable>

      {showMini ? (
        <Card theme={theme} style={{ borderColor: theme.lime, borderWidth: 2, paddingTop: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={[styles.kicker, { color: theme.muted }]}>{again ? 'UN DE PLUS ?' : 'MINI DU JOUR · 2 MIN'}</Text>
            {rerolls < 1 && !again && (
              <Pressable
                accessibilityRole="button"
                hitSlop={12}
                onPress={() => {
                  setAmount(null);
                  onUpdate((s) => ({ ...s, rerolls: { ...s.rerolls, [today]: rerolls + 1 } }));
                }}
              >
                <Text style={{ color: theme.accent, fontWeight: '800' }}>🎲 Autre</Text>
              </Pressable>
            )}
          </View>
          <Pressable onPress={() => setSheet(ex.id)} style={{ alignItems: 'center', marginTop: 8 }} accessibilityHint="Ouvre la fiche de l’exercice">
            <Text style={{ fontSize: 44 }}>{pick.def.emoji}</Text>
            <Text style={[styles.miniName, { color: theme.ink }]}>{ex.name}</Text>
            <Text style={{ color: theme.accent, fontWeight: '700', marginTop: 2 }}>Comment faire ?</Text>
          </Pressable>
          <View style={{ alignItems: 'center', marginVertical: 14 }}>
            <Stepper theme={theme} value={shown} onChange={setAmount} step={ex.kind === 'hold' ? 5 : 1} min={1} suffix={unit} big />
            {summary.records[ex.id] && (
              <Muted theme={theme} style={{ marginTop: 4, fontSize: 13 }}>
                Record : {summary.records[ex.id].value}
                {ex.kind === 'hold' ? ' s' : ''}
              </Muted>
            )}
          </View>
          <Btn
            theme={theme}
            kind="lime"
            label={again ? 'Fait ! (+5 XP)' : 'Fait ! (+10 XP)'}
            onPress={() => {
              onAdd({ type: 'mini', exerciseId: ex.id, amount: shown });
              setAmount(null);
              setAgain(false);
            }}
          />
        </Card>
      ) : (
        <Card theme={theme} style={{ backgroundColor: theme.greenSoft, borderColor: theme.green }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ fontSize: 34, marginRight: 12 }}>✅</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.ink, fontWeight: '900', fontSize: 18 }}>Journée validée</Text>
              <Muted theme={theme}>{minisToday > 1 ? `${minisToday} minis aujourd’hui.` : 'Tout le reste est du bonus.'}</Muted>
            </View>
            <Pressable onPress={() => setAgain(true)} hitSlop={10}>
              <Text style={{ color: theme.accent, fontWeight: '800' }}>+ un mini</Text>
            </Pressable>
          </View>
        </Card>
      )}

      {!state.settings.ambiance && (
        <Card theme={theme}>
          <Text style={{ color: theme.ink, fontWeight: '900', fontSize: 17 }}>Choisis tes couleurs</Text>
          <Muted theme={theme}>Un tap pour essayer. Tu pourras changer quand tu veux dans les réglages.</Muted>
          <AmbiancePicker theme={theme} value={state.settings.ambiance} onChange={(id) => onUpdate((s) => ({ ...s, settings: { ...s.settings, ambiance: id } }))} />
        </Card>
      )}

      <Card theme={theme}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ fontSize: 26 }}>🔥</Text>
          <Text style={[styles.big, { color: theme.ink }]}> {streak.streak}</Text>
          <Text style={{ color: theme.muted, marginLeft: 6, flex: 1 }}>jour{streak.streak > 1 ? 's' : ''} de suite</Text>
          <Pressable
            hitSlop={10}
            onPress={() =>
              Alert.alert(
                '🃏 Jokers',
                `Un jour sans rien ? Un joker couvre ta série automatiquement. Tu en gagnes un tous les ${JOURS_POUR_JOKER} jours actifs (${JOKERS_MAX} max). Prochain dans ${JOURS_POUR_JOKER - streak.jokerProgress} jour(s) actif(s).`,
              )
            }
            style={[styles.jokers, { backgroundColor: theme.goldSoft }]}
          >
            <Text style={{ color: theme.ink, fontWeight: '800' }}>
              🃏 {streak.jokers}/{JOKERS_MAX}
            </Text>
          </Pressable>
        </View>

        <View style={[styles.sep, { backgroundColor: theme.line }]} />

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ color: theme.ink, fontWeight: '800' }}>Cette semaine</Text>
          <Text style={{ color: week.count >= week.goal ? theme.green : theme.muted, fontWeight: '800' }}>
            {week.count}/{week.goal} séances{week.count >= week.goal ? ' ✓' : ''}
          </Text>
        </View>
        <View style={styles.week}>
          {Object.entries(week.days).map(([d, types], i) => {
            const real = types.filter((t) => t !== 'mini');
            const isToday = d === today;
            const emoji = real.includes('muscu') ? '🏋️' : real.includes('course') ? '👟' : real.includes('natation') ? '🐬' : types.length ? '•' : streak.status[d] === 'joker' ? '🃏' : '';
            return (
              <View key={d} style={{ alignItems: 'center', flex: 1 }}>
                <View
                  style={[
                    styles.dayDot,
                    {
                      backgroundColor: real.length ? theme.accentSoft : types.length ? theme.limeSoft : theme.off,
                      borderColor: isToday ? theme.accent : 'transparent',
                    },
                  ]}
                >
                  <Text style={{ fontSize: emoji === '•' ? 22 : 15, color: theme.green, fontWeight: '900' }}>{emoji}</Text>
                </View>
                <Text style={{ color: isToday ? theme.accent : theme.muted, fontWeight: '700', fontSize: 11, marginTop: 3 }}>{JOURS[i]}</Text>
              </View>
            );
          })}
        </View>
        {dow <= 1 && lastWeek.total > 0 && (
          <Muted theme={theme} style={{ marginTop: 8, fontSize: 13 }}>
            Semaine dernière : {lastWeek.real} séance{lastWeek.real > 1 ? 's' : ''}, {lastWeek.minis} mini{lastWeek.minis > 1 ? 's' : ''}
            {lastWeek.km ? `, ${lastWeek.km.toFixed(1).replace('.', ',')} km` : ''}.
            {lastWeek.real >= week.goal ? ' Objectif tenu 👏' : ' Nouvelle semaine, nouvelle partie.'}
          </Muted>
        )}
      </Card>

      <Text style={[styles.kicker, { color: theme.muted, marginTop: 4, marginBottom: 8 }]}>ENVIE D’EN FAIRE PLUS ?</Text>
      <Card theme={theme} style={{ paddingVertical: 4 }}>
        <NextRow
          theme={theme}
          emoji={session.emoji}
          title={`Séance ${session.id} · ${session.name}`}
          sub={state.draft ? 'En cours : reprends où tu en étais' : `${session.minutes} min, ou 20 min en express`}
          onPress={() => onGo('workout')}
        />
        <View style={[styles.sep, { backgroundColor: theme.line, marginVertical: 0 }]} />
        <NextRow
          theme={theme}
          emoji={run.pause ? '🚦' : run.step.emoji}
          title={run.pause ? 'Course en pause' : `${run.step.name} · ${run.minutes} min`}
          sub={run.pause ? `Encore ${run.pause.days} j de repos conseillé` : `Sortie ${run.index + 1} du plan course`}
          onPress={() => onGo('run')}
        />
      </Card>

      <ExerciseSheet theme={theme} exerciseId={sheet} record={sheet ? summary.records[sheet] : undefined} onClose={() => setSheet(null)} onOpen={setSheet} />
    </ScrollView>
  );
}

function NextRow({ theme, emoji, title, sub, onPress }: { theme: Theme; emoji: string; title: string; sub: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.nextRow} accessibilityRole="button">
      <View style={[styles.nextIcon, { backgroundColor: theme.accentSoft }]}>
        <Text style={{ fontSize: 20 }}>{emoji}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: theme.ink, fontWeight: '800', fontSize: 16 }} numberOfLines={1}>
          {title}
        </Text>
        <Muted theme={theme} style={{ fontSize: 13 }}>
          {sub}
        </Muted>
      </View>
      <Text style={{ color: theme.accent, fontSize: 22, fontWeight: '700' }}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, paddingBottom: 32 },
  header: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  gear: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginRight: -8 },
  hello: { fontSize: 22, fontWeight: '900', letterSpacing: -0.3, marginTop: 2 },
  levelRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 12 },
  levelBadge: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  kicker: { fontWeight: '800', fontSize: 12, letterSpacing: 1 },
  miniName: { fontSize: 26, fontWeight: '900', textAlign: 'center', marginTop: 4, letterSpacing: -0.3 },
  big: { fontSize: 26, fontWeight: '900' },
  jokers: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  sep: { height: 1, marginVertical: 14 },
  week: { flexDirection: 'row', marginTop: 10 },
  dayDot: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  nextRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 12 },
  nextIcon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
