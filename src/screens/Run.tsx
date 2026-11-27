import React, { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NewActivity } from '../../App';
import { Bar, Bars, Btn, Card, Chip, H, Muted } from '../components/ui';
import { formatShortDate } from '../dates';
import { formatMinutes, formatPace, nextRun, sortActivities, type Summary } from '../logic';
import { RUN_GOALS, RUN_PLAN, RUN_STEPS, RUN_TIPS, RUN_WARMUP } from '../program';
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

const PAINS = [
  { v: 0, label: 'Aucune', emoji: '😌' },
  { v: 2, label: 'Légère', emoji: '🙂' },
  { v: 4, label: 'Gênante', emoji: '😬' },
  { v: 6, label: 'Forte', emoji: '🚨' },
];

export function RunScreen({ theme, state, summary, today, onAdd }: Props) {
  const sugg = nextRun(state.activities, today);
  const [libre, setLibre] = useState(false);
  const [minutes, setMinutes] = useState('');
  const [km, setKm] = useState('');
  const [feel, setFeel] = useState<1 | 2 | 3>(2);
  const [pain, setPain] = useState(0);
  const [warm, setWarm] = useState<Record<number, boolean>>({});
  const [showPlan, setShowPlan] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [warmOpen, setWarmOpen] = useState(false);
  const [showTips, setShowTips] = useState(false);
  const [swimMin, setSwimMin] = useState('');
  const [swimM, setSwimM] = useState('');

  const runs = sortActivities(state.activities).filter((a): a is Extract<Activity, { type: 'course' }> => a.type === 'course');
  const last = runs.slice(-10);
  const m = num(minutes);
  const k = num(km);
  const pace = m && k ? m / k : null;
  const { run } = summary;

  const goal = run.fiveK === null || run.fiveK >= 30 ? RUN_GOALS[0] : run.km < 8 ? RUN_GOALS[1] : RUN_GOALS[2];
  const goalRatio =
    goal.id === '5k30' ? (run.fiveK ? Math.min(1, 30 / run.fiveK) : Math.min(1, run.km / 5) * 0.8) : goal.id === '8k' ? Math.min(1, run.km / 8) : Math.min(1, run.km / 10);
  const step = sugg.step;
  const blocSteps = sugg.bloc.steps.length;
  const inBloc = sugg.index - RUN_STEPS.findIndex((s) => s.bloc === sugg.bloc);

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
      <View style={[styles.goal, { backgroundColor: theme.goldSoft }]}>
        <Text style={{ color: theme.ink, fontWeight: '800', fontSize: 14, flex: 1 }}>🎯 {goal.label}</Text>
        <Text style={{ color: theme.muted, fontSize: 13 }}>{run.fiveK ? `record ${formatMinutes(run.fiveK)}` : 'pas encore de 5 km'}</Text>
      </View>
      <View style={{ marginTop: -8, marginBottom: 14, paddingHorizontal: 4 }}>
        <Bar theme={theme} ratio={goalRatio} color={theme.gold} height={6} />
      </View>

      {sugg.pause ? (
        <Card theme={theme} style={{ borderColor: theme.fire, borderWidth: 2 }}>
          <Text style={[styles.title, { color: theme.ink }]}>🚦 Pause course conseillée</Text>
          <Text style={{ color: theme.ink, fontSize: 15, lineHeight: 22 }}>
            Douleur forte à ta dernière sortie. Encore {sugg.pause.days} jour{sugg.pause.days > 1 ? 's' : ''} sans courir : marche, vélo ou séance de
            muscu du haut du corps, ça garde ta série. Si la douleur te fait boiter ou dure plus d’une semaine, va voir un médecin ou un kiné.
          </Text>
        </Card>
      ) : null}

      <Card theme={theme} style={{ borderColor: theme.accent, borderWidth: 2 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Muted theme={theme}>
            ÉTAPE {sugg.index + 1}/{RUN_STEPS.length} · BLOC {sugg.blocIndex + 1} {sugg.bloc.emoji} {sugg.bloc.name.toUpperCase()}
          </Muted>
        </View>
        <Text style={[styles.title, { color: theme.ink }]}>
          {step.emoji} {step.name} · {sugg.minutes} min
        </Text>
        {sugg.note && <Text style={{ color: theme.fire, fontWeight: '800', marginBottom: 6 }}>{sugg.note}</Text>}
        {step.steps.map((s, i) => (
          <Text key={i} style={{ color: theme.ink, fontSize: 15, marginBottom: 3, lineHeight: 21 }}>
            {i + 1}. {i === 0 && step.kind === 'facile' && sugg.minutes !== step.minutes ? s.replace(String(step.minutes), String(sugg.minutes)) : s}
          </Text>
        ))}
        <Muted theme={theme} style={{ marginTop: 6 }}>
          {step.kind === 'facile'
            ? 'La plupart des sorties doivent être faciles : c’est ce qui construit l’endurance sans te blesser.'
            : step.kind === 'chrono'
              ? 'Le test pour voir le chemin parcouru. Départ prudent, accélère seulement si tu te sens bien.'
              : '« Vite » veut dire soutenu mais contrôlé, jamais un sprint à fond.'}
        </Muted>
        <View style={{ marginTop: 10 }}>
          <Bar theme={theme} ratio={(inBloc + 1) / blocSteps} />
          <Muted theme={theme} style={{ fontSize: 12, marginTop: 4 }}>
            Bloc {sugg.bloc.name} : {sugg.bloc.goal.toLowerCase()}
          </Muted>
        </View>
        <Pressable onPress={() => setWarmOpen((o) => !o)} style={{ marginTop: 12 }}>
          <Text style={{ color: theme.accent, fontWeight: '800' }}>🔥 Échauffement avant de partir {warmOpen ? '▲' : '▼'}</Text>
        </Pressable>
        {warmOpen &&
          RUN_WARMUP.map((w, i) => (
            <Text key={i} style={{ color: theme.ink, fontSize: 14, marginTop: 6 }}>
              {i + 1}. {w}
            </Text>
          ))}
        <View style={{ marginTop: 14 }}>
          <Btn theme={theme} kind="lime" label="J’ai couru ✓" onPress={() => { setLibre(false); setLogOpen(true); }} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
          <Pressable onPress={() => setShowPlan((s) => !s)} hitSlop={8}>
            <Text style={{ color: theme.accent, fontWeight: '700' }}>{showPlan ? 'Masquer le plan' : 'Voir tout le plan'}</Text>
          </Pressable>
          <Pressable onPress={() => { setLibre(true); setLogOpen(true); }} hitSlop={8}>
            <Text style={{ color: theme.muted, fontWeight: '700' }}>Sortie hors plan</Text>
          </Pressable>
        </View>
        {showPlan &&
          RUN_PLAN.map((b, bi) => (
            <View key={bi} style={{ marginTop: 10 }}>
              <Text style={{ color: theme.ink, fontWeight: '900' }}>
                {b.emoji} Bloc {bi + 1} · {b.name}
              </Text>
              {b.steps.map((s, si) => {
                const idx = RUN_STEPS.findIndex((x) => x.step === s);
                const done = idx < sugg.index;
                const cur = idx === sugg.index;
                return (
                  <Text key={si} style={{ color: cur ? theme.accent : done ? theme.muted : theme.ink, fontWeight: cur ? '900' : '500', fontSize: 14, marginTop: 2 }}>
                    {done ? '✓' : cur ? '▶︎' : '○'} {idx + 1}. {s.emoji} {s.name}, {s.minutes} min
                  </Text>
                );
              })}
            </View>
          ))}
      </Card>

      <Card theme={theme}>
        <Pressable onPress={() => setShowTips((s) => !s)} style={{ flexDirection: 'row', alignItems: 'center' }}>
          <H theme={theme} size={18}>🛡️ Courir sans se blesser</H>
          <Text style={{ color: theme.accent, marginLeft: 'auto', fontSize: 18 }}>{showTips ? '▲' : '▼'}</Text>
        </Pressable>
        {showTips &&
          RUN_TIPS.map((t) => (
            <View key={t.title} style={{ marginTop: 12 }}>
              <Text style={{ color: theme.ink, fontWeight: '800', fontSize: 15 }}>
                {t.emoji} {t.title}
              </Text>
              <Text style={{ color: theme.ink, fontSize: 14, lineHeight: 20, marginTop: 2 }}>{t.text}</Text>
            </View>
          ))}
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

      {state.settings.pauseEau ? (
        <Muted theme={theme} style={{ textAlign: 'center', marginTop: 4 }}>
          🐬 Natation en pause le temps de la cicatrisation (réglages).
        </Muted>
      ) : (
      <Card theme={theme}>
        <H theme={theme} size={18}>🐬 Natation</H>
        {(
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
      )}
      <Modal visible={logOpen} animationType="slide" transparent onRequestClose={() => setLogOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setLogOpen(false)} />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[styles.sheet, { backgroundColor: theme.card }]}>
        <ScrollView keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <H theme={theme} size={22}>{libre ? 'Sortie hors plan' : `${step.emoji} ${step.name}`}</H>
          <Pressable onPress={() => setLogOpen(false)} hitSlop={12} style={{ marginLeft: 'auto' }} accessibilityLabel="Fermer">
            <Text style={{ fontSize: 24, color: theme.muted }}>✕</Text>
          </Pressable>
        </View>
        <Muted theme={theme} style={{ marginBottom: 10, marginTop: 2 }}>
          {libre ? 'Compte pour l’XP et les records, sans faire avancer le plan.' : `Sortie ${sugg.index + 1} du plan. Recopie les chiffres de ton appli de course.`}
        </Muted>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Muted theme={theme}>Durée (min)</Muted>
            {input(minutes, setMinutes, String(sugg.minutes))}
          </View>
          <View style={{ flex: 1 }}>
            <Muted theme={theme}>Distance (km)</Muted>
            {input(km, setKm, '4,8')}
          </View>
        </View>
        {pace && <Muted theme={theme} style={{ marginTop: 6 }}>Allure : {formatPace(pace)} /km · {(60 / pace).toFixed(1).replace('.', ',')} km/h</Muted>}

        <Muted theme={theme} style={{ marginTop: 12 }}>Comment c’était ?</Muted>
        <View style={styles.choices}>
          {([1, 2, 3] as const).map((f) => (
            <Pressable key={f} onPress={() => setFeel(f)} style={[styles.choice, { backgroundColor: feel === f ? theme.accentSoft : theme.off, borderColor: feel === f ? theme.accent : 'transparent' }]}>
              <Text style={{ fontSize: 24 }}>{f === 1 ? '🥵' : f === 2 ? '🙂' : '🤩'}</Text>
              <Text style={{ color: theme.muted, fontSize: 11 }}>{f === 1 ? 'Très dur' : f === 2 ? 'Correct' : 'Facile'}</Text>
            </Pressable>
          ))}
        </View>

        <Muted theme={theme} style={{ marginTop: 12 }}>Une douleur (genou, tibia, cheville, tendon…) ?</Muted>
        <View style={styles.choices}>
          {PAINS.map((p) => (
            <Pressable key={p.v} onPress={() => setPain(p.v)} style={[styles.choice, { backgroundColor: pain === p.v ? (p.v >= 4 ? theme.fireSoft : theme.accentSoft) : theme.off, borderColor: pain === p.v ? (p.v >= 4 ? theme.fire : theme.accent) : 'transparent' }]}>
              <Text style={{ fontSize: 22 }}>{p.emoji}</Text>
              <Text style={{ color: theme.muted, fontSize: 11 }}>{p.label}</Text>
            </Pressable>
          ))}
        </View>
        <Muted theme={theme} style={{ fontSize: 12, marginBottom: 12 }}>
          Les courbatures musculaires ne comptent pas. On parle d’une douleur précise, à un endroit.
        </Muted>

        <Btn
          theme={theme}
          kind="lime"
          label="Enregistrer la sortie"
          disabled={!m}
          onPress={() => {
            onAdd({
              type: 'course',
              kind: libre ? 'libre' : step.kind,
              planStep: libre ? undefined : sugg.index,
              minutes: m,
              km: k,
              feel,
              pain,
            });
            setMinutes('');
            setKm('');
            setPain(0);
            setFeel(2);
            setLogOpen(false);
          }}
        />
        </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 19, fontWeight: '900', marginVertical: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginVertical: 10 },
  input: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 20, fontWeight: '800', marginTop: 4 },
  choices: { flexDirection: 'row', gap: 8, marginTop: 6, marginBottom: 4 },
  choice: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 14, borderWidth: 2 },
  goal: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, marginTop: 8, marginBottom: 14 },
  backdrop: { flex: 1, backgroundColor: 'rgba(10,6,20,0.45)' },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingBottom: 32, maxHeight: '90%' },
  check: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
});
