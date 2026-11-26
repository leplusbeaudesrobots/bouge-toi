import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NewActivity } from '../../App';
import { Bar, Bars, Btn, Card, Chip, H, Muted } from '../components/ui';
import { formatShortDate } from '../dates';
import { formatMinutes, formatPace, nextRun, sortActivities, type Summary } from '../logic';
import { RUN_CHRONO, RUN_FUN, RUN_GOALS, type RunKind } from '../program';
import type { Activity, AppState } from '../storage';
import type { Theme } from '../theme';

interface Props {
  theme: Theme;
  state: AppState;
  summary: Summary;
  today: string;
  onAdd: (a: NewActivity) => void;
}

const num = (s: string) => {
  const v = parseFloat(s.replace(',', '.'));
  return Number.isFinite(v) && v > 0 ? v : 0;
};

export function RunScreen({ theme, state, summary, today, onAdd }: Props) {
  const sugg = nextRun(state.activities, today);
  const [kind, setKind] = useState<RunKind>(sugg.workout.kind);
  const [workoutId, setWorkoutId] = useState<string | undefined>(sugg.workout.kind === 'facile' ? undefined : sugg.workout.id);
  const [minutes, setMinutes] = useState('');
  const [km, setKm] = useState('');
  const [feel, setFeel] = useState<1 | 2 | 3>(2);
  const [swimMin, setSwimMin] = useState('');
  const [swimM, setSwimM] = useState('');

  const runs = sortActivities(state.activities).filter((a): a is Extract<Activity, { type: 'course' }> => a.type === 'course');
  const last = runs.slice(-10);
  const m = num(minutes);
  const k = num(km);
  const pace = m && k ? m / k : null;
  const { run } = summary;

  // Objectif du moment
  const goal5k = run.fiveK !== null && run.fiveK < 30 ? RUN_GOALS[1] : RUN_GOALS[0];
  const goalRatio = goal5k.id === '5k30' ? (run.fiveK ? Math.min(1, 30 / run.fiveK) : Math.min(1, run.km / 5) * 0.8) : Math.min(1, run.km / 8);

  const input = (value: string, set: (s: string) => void, placeholder: string) => (
    <TextInput
      value={value}
      onChangeText={set}
      placeholder={placeholder}
      placeholderTextColor={theme.muted}
      keyboardType="decimal-pad"
      style={[styles.input, { color: theme.ink, borderColor: theme.line, backgroundColor: theme.bg }]}
    />
  );

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <H theme={theme} size={26}>Course</H>
      <Muted theme={theme} style={{ marginBottom: 14 }}>
        1 à 2 sorties par semaine : une tranquille, une avec du rythme. Tu cours avec ton appli, tu recopies ici.
      </Muted>

      <Card theme={theme} style={{ backgroundColor: theme.goldSoft, borderColor: theme.gold }}>
        <Muted theme={theme}>OBJECTIF DU MOMENT</Muted>
        <Text style={[styles.title, { color: theme.ink }]}>🎯 {goal5k.label}</Text>
        <Bar theme={theme} ratio={goalRatio} color={theme.gold} />
        <Muted theme={theme} style={{ marginTop: 6 }}>
          {run.fiveK ? `Meilleur temps sur 5 km : ${formatMinutes(run.fiveK)}` : 'Pas encore de sortie de 5 km enregistrée.'}
          {run.pace ? ` · meilleure allure ${formatPace(run.pace)} /km` : ''}
        </Muted>
      </Card>

      <Card theme={theme} style={{ borderColor: theme.accent, borderWidth: 2 }}>
        <Muted theme={theme}>PROCHAINE SORTIE CONSEILLÉE</Muted>
        <Text style={[styles.title, { color: theme.ink }]}>
          {sugg.workout.emoji} {sugg.workout.name} · {sugg.target}
        </Text>
        {sugg.workout.steps.map((s, i) => (
          <Text key={i} style={{ color: theme.ink, fontSize: 15, marginBottom: 2 }}>
            {i + 1}. {s}
          </Text>
        ))}
        <Muted theme={theme} style={{ marginTop: 6 }}>
          {sugg.why}
        </Muted>
      </Card>

      <Card theme={theme}>
        <H theme={theme} size={18}>Saisir une course</H>
        <View style={styles.chips}>
          <Chip theme={theme} label="🌿 Facile" active={kind === 'facile'} onPress={() => { setKind('facile'); setWorkoutId(undefined); }} />
          {RUN_FUN.map((w) => (
            <Chip key={w.id} theme={theme} label={`${w.emoji} ${w.name}`} active={kind === 'fun' && workoutId === w.id} onPress={() => { setKind('fun'); setWorkoutId(w.id); }} />
          ))}
          <Chip theme={theme} label={`${RUN_CHRONO.emoji} ${RUN_CHRONO.name}`} active={kind === 'chrono'} onPress={() => { setKind('chrono'); setWorkoutId(RUN_CHRONO.id); }} />
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Muted theme={theme}>Durée (min)</Muted>
            {input(minutes, setMinutes, '32')}
          </View>
          <View style={{ flex: 1 }}>
            <Muted theme={theme}>Distance (km)</Muted>
            {input(km, setKm, '4,8')}
          </View>
        </View>
        {pace && <Muted theme={theme} style={{ marginTop: 6 }}>Allure : {formatPace(pace)} /km</Muted>}
        <Muted theme={theme} style={{ marginTop: 10 }}>Sensation</Muted>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 4, marginBottom: 12 }}>
          {([1, 2, 3] as const).map((f) => (
            <Pressable key={f} onPress={() => setFeel(f)} style={[styles.feel, { backgroundColor: feel === f ? theme.accentSoft : theme.off, borderColor: feel === f ? theme.accent : 'transparent' }]}>
              <Text style={{ fontSize: 26 }}>{f === 1 ? '🥵' : f === 2 ? '🙂' : '🤩'}</Text>
            </Pressable>
          ))}
        </View>
        <Btn
          theme={theme}
          kind="lime"
          label="Enregistrer la course"
          disabled={!m}
          onPress={() => {
            onAdd({ type: 'course', kind, workoutId, minutes: m, km: k, feel });
            setMinutes('');
            setKm('');
          }}
        />
      </Card>

      {last.length > 1 && (
        <Card theme={theme}>
          <H theme={theme} size={18}>Tes dernières sorties (km)</H>
          <View style={{ marginTop: 10 }}>
            <Bars theme={theme} values={last.map((r) => r.km)} labels={last.map((r) => formatShortDate(r.date))} />
          </View>
          {last.filter((r) => r.km >= 3).length > 1 && (
            <>
              <Muted theme={theme} style={{ marginTop: 14 }}>Vitesse (km/h), plus c’est haut mieux c’est</Muted>
              <Bars theme={theme} color={theme.fire} values={last.filter((r) => r.km >= 3).map((r) => Math.round((r.km / r.minutes) * 600) / 10)} />
            </>
          )}
        </Card>
      )}

      <Card theme={theme} style={state.settings.pauseEau ? { opacity: 0.7 } : undefined}>
        <H theme={theme} size={18}>🐬 Natation</H>
        {state.settings.pauseEau ? (
          <Muted theme={theme} style={{ marginTop: 4 }}>
            Pause eau activée (piercing ou tatouage qui cicatrise). Rien ne se perd : course et muscu prennent le relais. Désactive-la dans les réglages quand ton pierceur ou tatoueur te donne le feu vert.
          </Muted>
        ) : (
          <>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
              <View style={{ flex: 1 }}>
                <Muted theme={theme}>Durée (min)</Muted>
                {input(swimMin, setSwimMin, '30')}
              </View>
              <View style={{ flex: 1 }}>
                <Muted theme={theme}>Distance (m)</Muted>
                {input(swimM, setSwimM, '800')}
              </View>
            </View>
            <View style={{ marginTop: 12 }}>
              <Btn
                theme={theme}
                kind="ghost"
                label="Enregistrer la nage"
                disabled={!num(swimMin)}
                onPress={() => {
                  onAdd({ type: 'natation', minutes: num(swimMin), meters: num(swimM) });
                  setSwimMin('');
                  setSwimM('');
                }}
              />
            </View>
          </>
        )}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 19, fontWeight: '900', marginVertical: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginVertical: 10 },
  input: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 20, fontWeight: '800', marginTop: 4 },
  feel: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 14, borderWidth: 2 },
});
