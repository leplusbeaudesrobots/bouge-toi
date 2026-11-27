import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import type { NewActivity } from '../../App';
import { ExerciseSheet } from '../components/ExerciseSheet';
import { Bar, Btn, Card, Chip, H, Muted, Stepper, tap } from '../components/ui';
import { neighbours, nextSession, targetFor, type Summary } from '../logic';
import {
  blockExercise,
  effectiveBlocks,
  EXERCISES,
  LADDERS,
  phaseFor,
  PHASES,
  SESSIONS,
  WARMUP,
  ZONES,
  type SessionTemplate,
  type Zone,
} from '../program';
import type { AppState } from '../storage';
import type { Theme } from '../theme';

interface Props {
  theme: Theme;
  state: AppState;
  summary: Summary;
  onAdd: (a: NewActivity) => void;
  onUpdate: (fn: (s: AppState) => AppState) => void;
}

const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

export function WorkoutScreen(props: Props) {
  const { state, summary, onUpdate } = props;
  const [sheet, setSheet] = useState<string | null>(null);
  const session = SESSIONS.find((s) => s.id === state.draft?.sessionId);

  const chooseVariant = (ladder: string, exerciseId: string) => {
    onUpdate((st) => {
      const variants = { ...st.settings.variants, [ladder]: exerciseId };
      let draft = st.draft;
      if (draft) {
        const sess = SESSIONS.find((s) => s.id === draft!.sessionId);
        const bi = sess ? sess.blocks.findIndex((b) => b.ladder === ladder) : -1;
        if (bi >= 0 && draft.sets[bi] && draft.sets[bi].values.length === 0) {
          draft = { ...draft, sets: draft.sets.map((s, i) => (i === bi ? { ...s, exerciseId } : s)) };
        }
      }
      return { ...st, draft, settings: { ...st.settings, variants } };
    });
    setSheet(exerciseId);
    tap('success');
  };

  const ladderCurrent = (id: string | null) => {
    if (!id) return undefined;
    for (const [k, ids] of Object.entries(LADDERS)) if (ids.includes(id)) return state.settings.variants[k] ?? undefined;
    return undefined;
  };

  return (
    <>
      {session ? <Running {...props} session={session} openSheet={setSheet} chooseVariant={chooseVariant} /> : <Picker {...props} openSheet={setSheet} />}
      <ExerciseSheet
        theme={props.theme}
        exerciseId={sheet}
        record={sheet ? summary.records[sheet] : undefined}
        current={ladderCurrent(sheet)}
        onClose={() => setSheet(null)}
        onChooseVariant={chooseVariant}
        onOpen={setSheet}
      />
    </>
  );
}

function Picker({ theme, state, summary, onUpdate, openSheet }: Props & { openSheet: (id: string) => void }) {
  const next = nextSession(state.activities);
  const hasKb = state.settings.kettlebellKg !== null;
  const [express, setExpress] = useState(false);
  const [libOpen, setLibOpen] = useState(false);
  const done = summary.totals.muscu;
  const phase = phaseFor(done);
  const nextPhase = PHASES.find((p) => p.from > done);

  const start = (s: SessionTemplate) =>
    onUpdate((st) => {
      const blocks = effectiveBlocks(s, done, express);
      return {
        ...st,
        draft: {
          sessionId: s.id,
          startedAt: new Date().toISOString(),
          express,
          sets: blocks.map((b) => {
            const t = targetFor(b, st.activities, st.settings);
            return { exerciseId: blockExercise(b, hasKb, st.settings.variants).id, values: [], weight: t.weight };
          }),
        },
      };
    });

  const byZone = useMemo(() => {
    const groups: Partial<Record<Zone, string[]>> = {};
    for (const ex of Object.values(EXERCISES)) (groups[ex.zone] ??= []).push(ex.id);
    return groups;
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <H theme={theme} size={26}>Séances</H>
      <Muted theme={theme} style={{ marginBottom: 14 }}>
        3 séances full body qui tournent : A, puis B, puis C. 2 ou 3 par semaine, dans l’ordre, quand tu veux.
      </Muted>

      <Card theme={theme} style={{ backgroundColor: theme.limeSoft, borderColor: theme.lime }}>
        <Text style={{ color: theme.ink, fontWeight: '900', fontSize: 17 }}>
          {phase.emoji} Phase {phase.name}
        </Text>
        <Muted theme={theme}>{phase.desc}</Muted>
        {nextPhase && (
          <>
            <View style={{ marginTop: 8 }}>
              <Bar theme={theme} ratio={(done - phase.from) / (nextPhase.from - phase.from)} color={theme.green} />
            </View>
            <Muted theme={theme} style={{ marginTop: 4, fontSize: 12 }}>
              Phase {nextPhase.name} dans {nextPhase.from - done} séance{nextPhase.from - done > 1 ? 's' : ''}
            </Muted>
          </>
        )}
      </Card>

      <Card theme={theme}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: theme.ink, fontWeight: '800', fontSize: 16 }}>⚡ Mode express (environ 20 min)</Text>
            <Muted theme={theme}>2 séries par exo. Pour les jours sans énergie : une séance courte vaut mieux que pas de séance.</Muted>
          </View>
          <Switch value={express} onValueChange={setExpress} />
        </View>
      </Card>

      {SESSIONS.map((s) => {
        const blocks = effectiveBlocks(s, done, express);
        const zones = [...new Set(blocks.map((b) => blockExercise(b, hasKb, state.settings.variants).zone))];
        const isNext = s.id === next.id;
        return (
          <Card key={s.id} theme={theme} style={isNext ? { borderColor: theme.accent, borderWidth: 2 } : undefined}>
            {isNext && <Text style={{ color: theme.accent, fontWeight: '900', fontSize: 12, letterSpacing: 1 }}>PROCHAINE</Text>}
            <Text style={[styles.title, { color: theme.ink }]}>
              {s.emoji} {s.id} · {s.name}
            </Text>
            <Muted theme={theme}>
              {express ? 20 : s.minutes} min · {s.pitch}
            </Muted>
            <View style={styles.chips}>
              {zones.map((z) => (
                <Chip key={z} theme={theme} label={`${ZONES[z].emoji} ${ZONES[z].label}`} />
              ))}
            </View>
            {blocks.map((b, i) => {
              const ex = blockExercise(b, hasKb, state.settings.variants);
              return (
                <Pressable key={i} onPress={() => openSheet(ex.id)} style={styles.exLine}>
                  <Text style={{ color: theme.ink, fontSize: 14, flex: 1 }}>
                    • {ex.name} : {b.sets} × {b.min}-{b.max}
                    {ex.kind === 'hold' ? ' s' : ''}
                    {ex.perSide ? ' /côté' : ''}
                  </Text>
                  <Text style={{ color: theme.accent, fontSize: 13, fontWeight: '700' }}>fiche ›</Text>
                </Pressable>
              );
            })}
            <View style={{ marginTop: 12 }}>
              <Btn theme={theme} kind={isNext ? 'primary' : 'ghost'} small label={`Commencer ${s.id}${express ? ' en express' : ''}`} onPress={() => start(s)} />
            </View>
          </Card>
        );
      })}

      <Card theme={theme}>
        <Pressable onPress={() => setLibOpen((o) => !o)} style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <H theme={theme} size={18}>📚 Tous les exercices</H>
            <Muted theme={theme}>{Object.keys(EXERCISES).length} fiches : comment faire, erreurs à éviter, vidéos.</Muted>
          </View>
          <Text style={{ color: theme.accent, fontSize: 20 }}>{libOpen ? '▲' : '▼'}</Text>
        </Pressable>
        {libOpen &&
          (Object.keys(ZONES) as Zone[]).map((z) =>
            byZone[z] ? (
              <View key={z} style={{ marginTop: 12 }}>
                <Text style={{ color: theme.muted, fontWeight: '800', marginBottom: 4 }}>
                  {ZONES[z].emoji} {ZONES[z].label}
                </Text>
                {byZone[z]!.map((id) => (
                  <Pressable key={id} onPress={() => openSheet(id)} style={styles.exLine}>
                    <Text style={{ color: theme.ink, flex: 1, fontSize: 15 }}>{EXERCISES[id].name}</Text>
                    <Text style={{ color: theme.accent }}>›</Text>
                  </Pressable>
                ))}
              </View>
            ) : null,
          )}
      </Card>
    </ScrollView>
  );
}

function Running({
  theme, state, summary, onAdd, onUpdate, session, openSheet, chooseVariant,
}: Props & { session: SessionTemplate; openSheet: (id: string) => void; chooseVariant: (ladder: string, id: string) => void }) {
  const draft = state.draft!;
  const [warm, setWarm] = useState<Record<number, boolean>>({});
  const [cool, setCool] = useState<Record<number, boolean>>({});
  const [pending, setPending] = useState<Record<string, number>>({});
  const [rest, setRest] = useState<{ until: number; total: number } | null>(null);
  const [now, setNow] = useState(Date.now());
  const restDone = useRef(false);

  const blocks = useMemo(() => effectiveBlocks(session, summary.totals.muscu, !!draft.express), [session, summary.totals.muscu, draft.express]);

  const targets = useMemo(
    () =>
      blocks.map((b, bi) => {
        const id = draft.sets[bi]?.exerciseId;
        const settings = id ? { ...state.settings, variants: { ...state.settings.variants, [b.ladder]: id } } : state.settings;
        return targetFor(b, state.activities, settings);
      }),
    [blocks, draft.sets, state.activities, state.settings],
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
  const totalSets = blocks.reduce((n, b) => n + b.sets, 0);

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
    Alert.alert('Abandonner la séance ?', 'Les séries validées seront perdues. Tu peux plutôt terminer maintenant : ça compte quand même.', [
      { text: 'Garder', style: 'cancel' },
      { text: 'Terminer quand même', onPress: finish },
      { text: 'Abandonner', style: 'destructive', onPress: () => onUpdate((st) => ({ ...st, draft: null })) },
    ]);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={[styles.page, { paddingBottom: rest ? 120 : 40 }]}>
        <H theme={theme} size={24}>
          {session.emoji} {session.id} · {session.name}
          {draft.express ? ' ⚡' : ''}
        </H>
        <Muted theme={theme}>
          {elapsed} min · {doneSets}/{totalSets} séries
          {session.circuit ? ' · circuit : une série de chaque exo, puis on recommence' : ''}
        </Muted>
        <View style={{ marginVertical: 10 }}>
          <Bar theme={theme} ratio={doneSets / totalSets} color={theme.lime} />
        </View>

        <Card theme={theme}>
          <H theme={theme} size={17}>🔥 Échauffement (5 min)</H>
          <Muted theme={theme}>Prépare articulations et muscles, ça évite les petites blessures bêtes.</Muted>
          {WARMUP.map((w, i) => (
            <Check key={i} theme={theme} checked={!!warm[i]} label={w} onPress={() => setWarm((s) => ({ ...s, [i]: !s[i] }))} />
          ))}
        </Card>

        {blocks.map((b, bi) => {
          const log = draft.sets[bi] ?? { exerciseId: blockExercise(b, false).id, values: [] };
          const ex = EXERCISES[log.exerciseId] ?? blockExercise(b, false);
          const t = targets[bi];
          const rec = summary.records[ex.id];
          const unit = ex.kind === 'hold' ? ' s' : '';
          const side = ex.perSide ? ' /côté' : '';
          const finished = log.values.length >= b.sets;
          const i = log.values.length;
          const key = `${bi}-${i}`;
          const value = pending[key] ?? t.values[Math.min(i, t.values.length - 1)];
          const step = ex.kind === 'hold' ? 5 : 1;
          const nb = neighbours(ex.id);
          const canSwap = log.values.length === 0 && ex.id !== b.kettlebellAlt;
          return (
            <Card key={bi} theme={theme} style={finished ? { borderColor: theme.green, borderWidth: 2 } : undefined}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Text style={[styles.title, { color: theme.ink, flex: 1 }]}>
                  {finished ? '✅ ' : ''}
                  {ex.name}
                </Text>
                <Chip theme={theme} label={`${ZONES[ex.zone].emoji} ${ZONES[ex.zone].label}`} />
              </View>
              <Muted theme={theme}>{ex.steps[0]}</Muted>
              <Pressable onPress={() => openSheet(ex.id)} style={{ marginTop: 6 }} hitSlop={6}>
                <Text style={{ color: theme.accent, fontWeight: '800' }}>📖 Fiche complète et vidéo</Text>
              </Pressable>

              <View style={[styles.target, { backgroundColor: theme.accentSoft }]}>
                <Text style={{ color: theme.accent, fontWeight: '800' }}>
                  🎯 Objectif : {t.values.join(' · ')}
                  {unit}
                  {side}
                  {t.weight ? ` à ${t.weight} kg` : ''}
                </Text>
                <Text style={{ color: theme.ink, fontSize: 13, marginTop: 2 }}>
                  {t.last
                    ? `La dernière fois : ${t.last.values.join(' · ')}${unit}${t.last.weight ? ` à ${t.last.weight} kg` : ''}`
                    : 'Première fois : prends tes marques, garde 2 répétitions en réserve.'}
                </Text>
                {t.levelUp && (
                  <Text style={{ color: theme.fire, fontSize: 13, fontWeight: '800', marginTop: 4 }}>
                    ⬆️ Tout au max la dernière fois ! {ex.load ? 'Monte la charge si tu peux' : 'Ralentis la descente'}
                    {nb.harder ? `, ou passe à la variante plus dure.` : '.'}
                  </Text>
                )}
                {canSwap && t.levelUp && nb.harder && (
                  <View style={{ marginTop: 8 }}>
                    <Btn theme={theme} small kind="lime" label={`⬆️ Passer à : ${EXERCISES[nb.harder].name}`} onPress={() => chooseVariant(blockLadder(b), nb.harder!)} />
                  </View>
                )}
                {canSwap && nb.easier && !t.levelUp && (
                  <Pressable onPress={() => chooseVariant(blockLadder(b), nb.easier!)} style={{ marginTop: 6 }} hitSlop={6}>
                    <Text style={{ color: theme.muted, fontSize: 13 }}>Trop dur aujourd’hui ? ↓ {lower(EXERCISES[nb.easier].name)}</Text>
                  </Pressable>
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
                <Text style={{ color: theme.gold, fontWeight: '900', marginTop: 6 }}>
                  🏆 Record en vue ! (actuel : {rec.value}
                  {unit})
                </Text>
              )}
              {!finished && <Muted theme={theme} style={{ fontSize: 12, marginTop: 6 }}>Repos après la série : {b.rest} s</Muted>}
            </Card>
          );
        })}

        <Card theme={theme}>
          <H theme={theme} size={17}>🧘 Retour au calme (3 min)</H>
          <Muted theme={theme}>Les étirements ne préviennent pas vraiment les blessures, mais ça fait du bien et ça marque la fin de séance.</Muted>
          {session.cooldown.map((w, i) => (
            <Check key={i} theme={theme} checked={!!cool[i]} label={w} onPress={() => setCool((s) => ({ ...s, [i]: !s[i] }))} />
          ))}
        </Card>

        <Btn theme={theme} label="Terminer la séance 🎉" kind="lime" onPress={finish} />
        <View style={{ height: 10 }} />
        <Btn theme={theme} small kind="ghost" label="Abandonner" onPress={abandon} />
        <Muted theme={theme} style={{ textAlign: 'center', marginTop: 12 }}>
          Fatigué ? Termine maintenant : une demi-séance compte.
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
          <Pressable onPress={() => setRest((r) => (r ? { ...r, until: r.until + 15000, total: r.total + 15 } : r))} hitSlop={10} style={{ marginLeft: 12 }}>
            <Text style={{ color: theme.bg, fontWeight: '800', fontSize: 15 }}>+15 s</Text>
          </Pressable>
          <Pressable onPress={() => setRest(null)} hitSlop={10} style={{ marginLeft: 16 }}>
            <Text style={{ color: theme.lime, fontWeight: '900', fontSize: 16 }}>Passer ›</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

function blockLadder(b: { ladder: string }) {
  return b.ladder;
}

function Check({ theme, checked, label, onPress }: { theme: Theme; checked: boolean; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.warm} accessibilityRole="checkbox" accessibilityState={{ checked }}>
      <Text style={{ fontSize: 18, marginRight: 8 }}>{checked ? '✅' : '⬜️'}</Text>
      <Text style={{ color: checked ? theme.muted : theme.ink, fontSize: 15, flexShrink: 1, textDecorationLine: checked ? 'line-through' : 'none' }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 19, fontWeight: '900', marginBottom: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginVertical: 8 },
  exLine: { flexDirection: 'row', alignItems: 'center', paddingVertical: 5 },
  warm: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  target: { borderRadius: 14, padding: 12, marginTop: 10 },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  check: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginLeft: 10 },
  rest: { position: 'absolute', left: 12, right: 12, bottom: 12, borderRadius: 20, padding: 16, flexDirection: 'row', alignItems: 'center' },
});
