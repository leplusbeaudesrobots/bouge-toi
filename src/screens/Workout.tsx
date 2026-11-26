import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NewActivity } from '../../App';
import { Bar, Btn, Card, Chip, H, Muted, Stepper, tap } from '../components/ui';
import { nextSession, targetFor, type Summary } from '../logic';
import { blockExercise, SESSIONS, WARMUP, ZONES, type SessionTemplate } from '../program';
import type { AppState } from '../storage';
import type { Theme } from '../theme';

const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

interface Props {
  theme: Theme;
  state: AppState;
  summary: Summary;
  onAdd: (a: NewActivity) => void;
  onUpdate: (fn: (s: AppState) => AppState) => void;
}

export function WorkoutScreen(props: Props) {
  const { state } = props;
  const session = SESSIONS.find((s) => s.id === state.draft?.sessionId);
  return session ? <Running {...props} session={session} /> : <Picker {...props} />;
}

function Picker({ theme, state, onUpdate }: Props) {
  const next = nextSession(state.activities);
  const hasKb = state.settings.kettlebellKg !== null;
  const start = (s: SessionTemplate) =>
    onUpdate((st) => ({
      ...st,
      draft: {
        sessionId: s.id,
        startedAt: new Date().toISOString(),
        sets: s.blocks.map((b) => {
          const t = targetFor(b, st.activities, st.settings);
          return { exerciseId: blockExercise(b, hasKb).id, values: [], weight: t.weight };
        }),
      },
    }));

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <H theme={theme} size={26}>Séances</H>
      <Muted theme={theme} style={{ marginBottom: 14 }}>
        3 séances full body qui tournent : A, puis B, puis C. Fais-en 2 ou 3 par semaine, dans l’ordre, quand tu veux.
      </Muted>
      {SESSIONS.map((s) => {
        const zones = [...new Set(s.blocks.map((b) => blockExercise(b, hasKb).zone))];
        const isNext = s.id === next.id;
        return (
          <Card key={s.id} theme={theme} style={isNext ? { borderColor: theme.accent, borderWidth: 2 } : undefined}>
            {isNext && <Text style={{ color: theme.accent, fontWeight: '900', fontSize: 12, letterSpacing: 1 }}>PROCHAINE</Text>}
            <Text style={[styles.title, { color: theme.ink }]}>
              {s.emoji} {s.id} · {s.name}
            </Text>
            <Muted theme={theme}>
              {s.minutes} min · {s.pitch}
            </Muted>
            <View style={styles.chips}>
              {zones.map((z) => (
                <Chip key={z} theme={theme} label={`${ZONES[z].emoji} ${ZONES[z].label}`} />
              ))}
            </View>
            {s.blocks.map((b, i) => {
              const ex = blockExercise(b, hasKb);
              return (
                <Text key={i} style={{ color: theme.ink, fontSize: 14, marginBottom: 2 }}>
                  • {ex.name} : {b.sets} × {b.min}-{b.max}
                  {ex.kind === 'hold' ? ' s' : ''}
                  {ex.perSide ? ' /côté' : ''}
                </Text>
              );
            })}
            <View style={{ marginTop: 12 }}>
              <Btn theme={theme} kind={isNext ? 'primary' : 'ghost'} small label={`Commencer ${s.id}`} onPress={() => start(s)} />
            </View>
          </Card>
        );
      })}
    </ScrollView>
  );
}

function Running({ theme, state, summary, onAdd, onUpdate, session }: Props & { session: SessionTemplate }) {
  const draft = state.draft!;
  const hasKb = state.settings.kettlebellKg !== null;
  const [warm, setWarm] = useState<Record<number, boolean>>({});
  const [pending, setPending] = useState<Record<string, number>>({});
  const [rest, setRest] = useState<{ until: number; total: number } | null>(null);
  const [now, setNow] = useState(Date.now());
  const restDone = useRef(false);

  const targets = useMemo(
    () => session.blocks.map((b) => targetFor(b, state.activities, state.settings)),
    [session, state.activities, state.settings],
  );

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (rest && now >= rest.until && !restDone.current) {
      restDone.current = true;
      tap('success');
      setRest(null);
    }
  }, [now, rest]);

  const elapsed = Math.floor((now - new Date(draft.startedAt).getTime()) / 60000);
  const doneSets = draft.sets.reduce((n, s) => n + s.values.length, 0);
  const totalSets = session.blocks.reduce((n, b) => n + b.sets, 0);

  const setDraft = (fn: (sets: typeof draft.sets) => typeof draft.sets) =>
    onUpdate((st) => (st.draft ? { ...st, draft: { ...st.draft, sets: fn(st.draft.sets) } } : st));

  const validate = (bi: number, value: number, restSec: number) => {
    tap('medium');
    setDraft((sets) => sets.map((s, i) => (i === bi ? { ...s, values: [...s.values, value] } : s)));
    restDone.current = false;
    setRest({ until: Date.now() + restSec * 1000, total: restSec });
  };

  const finish = () => {
    const sets = draft.sets.filter((s) => s.values.length);
    if (!sets.length) {
      Alert.alert('Aucune série', 'Valide au moins une série avant de terminer. Même une seule, ça compte.');
      return;
    }
    onUpdate((st) => ({ ...st, draft: null }));
    onAdd({ type: 'muscu', sessionId: session.id, sets });
  };

  const abandon = () =>
    Alert.alert('Abandonner la séance ?', 'Les séries validées seront perdues. Astuce : tu peux plutôt terminer maintenant, ça compte quand même.', [
      { text: 'Garder', style: 'cancel' },
      { text: 'Terminer quand même', onPress: finish },
      { text: 'Abandonner', style: 'destructive', onPress: () => onUpdate((st) => ({ ...st, draft: null })) },
    ]);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={[styles.page, { paddingBottom: rest ? 120 : 40 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <H theme={theme} size={24}>
            {session.emoji} {session.id} · {session.name}
          </H>
        </View>
        <Muted theme={theme}>
          {elapsed} min · {doneSets}/{totalSets} séries {session.circuit ? '· en circuit : 1 série de chaque, puis on recommence' : ''}
        </Muted>
        <View style={{ marginVertical: 10 }}>
          <Bar theme={theme} ratio={doneSets / totalSets} color={theme.lime} />
        </View>

        <Card theme={theme}>
          <H theme={theme} size={17}>
            🔥 Échauffement (5 min)
          </H>
          {WARMUP.map((w, i) => (
            <Pressable key={i} onPress={() => setWarm((s) => ({ ...s, [i]: !s[i] }))} style={styles.warm} accessibilityRole="checkbox" accessibilityState={{ checked: !!warm[i] }}>
              <Text style={{ fontSize: 18, marginRight: 8 }}>{warm[i] ? '✅' : '⬜️'}</Text>
              <Text style={{ color: warm[i] ? theme.muted : theme.ink, fontSize: 15, flexShrink: 1, textDecorationLine: warm[i] ? 'line-through' : 'none' }}>{w}</Text>
            </Pressable>
          ))}
        </Card>

        {session.blocks.map((b, bi) => {
          const ex = blockExercise(b, hasKb);
          const t = targets[bi];
          const log = draft.sets[bi] ?? { exerciseId: ex.id, values: [] };
          const rec = summary.records[ex.id];
          const unit = ex.kind === 'hold' ? ' s' : '';
          const side = ex.perSide ? ' /côté' : '';
          const finished = log.values.length >= b.sets;
          const i = log.values.length;
          const key = `${bi}-${i}`;
          const value = pending[key] ?? t.values[Math.min(i, t.values.length - 1)];
          const step = ex.kind === 'hold' ? 5 : 1;
          return (
            <Card key={bi} theme={theme} style={finished ? { borderColor: theme.green, borderWidth: 2 } : undefined}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Text style={[styles.title, { color: theme.ink, flex: 1 }]}>
                  {finished ? '✅ ' : ''}
                  {ex.name}
                </Text>
                <Chip theme={theme} label={`${ZONES[ex.zone].emoji} ${ZONES[ex.zone].label}`} />
              </View>
              <Muted theme={theme}>{ex.cue}</Muted>
              {(ex.easier || ex.harder) && (
                <Muted theme={theme} style={{ marginTop: 4, fontSize: 13 }}>
                  {ex.easier ? `Trop dur : ${lower(ex.easier)}. ` : ''}
                  {ex.harder ? `Trop facile : ${lower(ex.harder)}.` : ''}
                </Muted>
              )}

              <View style={[styles.target, { backgroundColor: theme.accentSoft }]}>
                <Text style={{ color: theme.accent, fontWeight: '800' }}>
                  🎯 Objectif : {t.values.join(' · ')}
                  {unit}
                  {side}
                  {t.weight ? ` à ${t.weight} kg` : ''}
                </Text>
                <Text style={{ color: theme.ink, fontSize: 13, marginTop: 2 }}>
                  {t.last ? `La dernière fois : ${t.last.values.join(' · ')}${unit}${t.last.weight ? ` à ${t.last.weight} kg` : ''}` : 'Première fois : prends tes marques, sans forcer.'}
                </Text>
                {t.levelUp && (
                  <Text style={{ color: theme.fire, fontSize: 13, fontWeight: '800', marginTop: 4 }}>
                    ⬆️ Tout au max la dernière fois : {ex.load ? 'monte la charge si tu peux, ' : ''}
                    {ex.harder ? `ou passe à « ${lower(ex.harder)} »` : 'garde le max et ralentis la descente'}
                  </Text>
                )}
              </View>

              {ex.load && (
                <View style={styles.row}>
                  <Text style={{ color: theme.muted, flex: 1 }}>{ex.load === 'dumbbells' ? 'Kg par haltère' : 'Kg kettlebell'}</Text>
                  <Stepper
                    theme={theme}
                    value={log.weight ?? t.weight ?? 0}
                    step={1}
                    min={0}
                    onChange={(w) => setDraft((sets) => sets.map((s, k) => (k === bi ? { ...s, weight: w } : s)))}
                    suffix=" kg"
                  />
                </View>
              )}

              {log.values.map((v, k) => (
                <View key={k} style={styles.row}>
                  <Text style={{ color: theme.muted, flex: 1 }}>Série {k + 1}</Text>
                  <Text style={{ color: theme.green, fontWeight: '900', fontSize: 18 }}>
                    {v}
                    {unit} ✓
                  </Text>
                  {k === log.values.length - 1 && (
                    <Pressable
                      hitSlop={10}
                      onPress={() => setDraft((sets) => sets.map((s, j) => (j === bi ? { ...s, values: s.values.slice(0, -1) } : s)))}
                      accessibilityLabel="Annuler la dernière série"
                    >
                      <Text style={{ marginLeft: 12, color: theme.muted, fontSize: 18 }}>↩︎</Text>
                    </Pressable>
                  )}
                </View>
              ))}

              {!finished && (
                <View style={[styles.row, { marginTop: 6 }]}>
                  <Text style={{ color: theme.ink, fontWeight: '800', flex: 1 }}>Série {i + 1}</Text>
                  <Stepper theme={theme} value={value} step={step} min={0} suffix={unit} onChange={(v) => setPending((p) => ({ ...p, [key]: v }))} />
                  <Pressable onPress={() => validate(bi, value, b.rest)} style={[styles.check, { backgroundColor: theme.green }]} accessibilityRole="button" accessibilityLabel="Valider la série">
                    <Text style={{ color: '#FFFFFF', fontSize: 22, fontWeight: '900' }}>✓</Text>
                  </Pressable>
                </View>
              )}
              {!finished && rec && value > rec.value && (
                <Text style={{ color: theme.gold, fontWeight: '900', marginTop: 6 }}>🏆 Record en vue ! (actuel : {rec.value}{unit})</Text>
              )}
            </Card>
          );
        })}

        <Btn theme={theme} label="Terminer la séance 🎉" kind="lime" onPress={finish} />
        <View style={{ height: 10 }} />
        <Btn theme={theme} small kind="ghost" label="Abandonner" onPress={abandon} />
        <Muted theme={theme} style={{ textAlign: 'center', marginTop: 12 }}>
          Fatigué·e ? Termine maintenant : une demi-séance compte.
        </Muted>
      </ScrollView>

      {rest && (
        <View style={[styles.rest, { backgroundColor: theme.ink }]}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: theme.bg, fontWeight: '900', fontSize: 20 }}>Repos {Math.max(0, Math.ceil((rest.until - now) / 1000))} s</Text>
            <View style={{ marginTop: 6 }}>
              <Bar theme={{ ...theme, off: 'rgba(255,255,255,0.2)' }} ratio={1 - Math.max(0, rest.until - now) / (rest.total * 1000)} color={theme.lime} />
            </View>
          </View>
          <Pressable onPress={() => setRest(null)} hitSlop={10} style={{ marginLeft: 16 }}>
            <Text style={{ color: theme.lime, fontWeight: '900', fontSize: 16 }}>Passer ›</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 19, fontWeight: '900', marginBottom: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginVertical: 8 },
  warm: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  target: { borderRadius: 14, padding: 12, marginTop: 10 },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  check: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginLeft: 10 },
  rest: { position: 'absolute', left: 12, right: 12, bottom: 12, borderRadius: 20, padding: 16, flexDirection: 'row', alignItems: 'center' },
});
