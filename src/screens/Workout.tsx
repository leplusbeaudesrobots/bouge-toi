import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useKeepAwake } from 'expo-keep-awake';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import type { NewActivity } from '../../App';
import { ExerciseSheet } from '../components/ExerciseSheet';
import { HoldTimer, RestTimer, type RestState } from '../components/Timers';
import { Bar, Btn, Card, Chip, H, Muted, Stepper, tap } from '../components/ui';
import { neighbours, nextSession, targetFor, type Summary } from '../logic';
import { cancelRestEnd, scheduleRestEnd } from '../notifications';
import {
  blockExercise,
  effectiveBlocks,
  EXERCISES,
  LADDERS,
  phaseFor,
  PHASES,
  ROUND_REST,
  SESSIONS,
  TRANSITION_REST,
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

  const [openId, setOpenId] = useState<string>(next.id);

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <H theme={theme} size={26}>Séances</H>
      <Pressable
        onPress={() => Alert.alert(`${phase.emoji} Phase ${phase.name}`, `${phase.desc}${nextPhase ? `\n\nPhase ${nextPhase.name} dans ${nextPhase.from - done} séance(s).` : ''}`)}
        style={[styles.phase, { backgroundColor: theme.limeSoft }]}
      >
        <Text style={{ color: theme.ink, fontWeight: '800', fontSize: 13 }}>
          {phase.emoji} Phase {phase.name}
          {nextPhase ? ` · ${done - phase.from}/${nextPhase.from - phase.from}` : ''}
        </Text>
        <Text style={{ color: theme.muted, fontSize: 13 }}> ⓘ</Text>
      </Pressable>

      {SESSIONS.map((s) => {
        const blocks = effectiveBlocks(s, done, express);
        const isNext = s.id === next.id;
        const open = s.id === openId;
        if (!open) {
          return (
            <Pressable key={s.id} onPress={() => setOpenId(s.id)} style={[styles.collapsed, { backgroundColor: theme.card, borderColor: theme.line }]}>
              <Text style={{ fontSize: 22, marginRight: 10 }}>{s.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.ink, fontWeight: '800', fontSize: 16 }}>
                  {s.id} · {s.name}
                </Text>
                <Muted theme={theme} style={{ fontSize: 13 }}>
                  {s.minutes} min · {blocks.length} exercices{isNext ? ' · la prochaine' : ''}
                </Muted>
              </View>
              <Text style={{ color: theme.muted, fontSize: 18 }}>›</Text>
            </Pressable>
          );
        }
        const zones = [...new Set(blocks.map((b) => blockExercise(b, hasKb, state.settings.variants).zone))];
        return (
          <Card key={s.id} theme={theme} style={{ borderColor: theme.accent, borderWidth: 2 }}>
            {isNext && <Text style={[styles.kicker, { color: theme.accent }]}>TA PROCHAINE SÉANCE</Text>}
            <Text style={[styles.title, { color: theme.ink, fontSize: 22 }]}>
              {s.emoji} {s.id} · {s.name}
            </Text>
            <Muted theme={theme}>
              {express ? '≈ 20' : s.minutes} min · {zones.map((z) => ZONES[z].label.replace('Haut : ', '')).join(', ').toLowerCase()}
            </Muted>
            <View style={{ marginTop: 10 }}>
              {blocks.map((b, i) => {
                const ex = blockExercise(b, hasKb, state.settings.variants);
                return (
                  <Pressable key={i} onPress={() => openSheet(ex.id)} style={styles.exLine}>
                    <Text style={{ color: theme.muted, width: 22, fontWeight: '700' }}>{i + 1}</Text>
                    <Text style={{ color: theme.ink, fontSize: 15, flex: 1 }}>{ex.name}</Text>
                    <Text style={{ color: theme.muted, fontSize: 13 }}>
                      {b.sets} × {b.min}-{b.max}
                      {ex.kind === 'hold' ? ' s' : ''}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Muted theme={theme} style={{ fontSize: 12, marginTop: 4 }}>
              Touche un exercice pour voir comment le faire.
            </Muted>
            <View style={{ marginTop: 14 }}>
              <Btn theme={theme} label={`C’est parti${express ? ' (express)' : ''}`} onPress={() => start(s)} />
            </View>
            <Pressable onPress={() => setExpress((e) => !e)} style={styles.expressRow} accessibilityRole="switch" accessibilityState={{ checked: express }}>
              <Text style={{ color: theme.ink, flex: 1 }}>
                ⚡ Version express <Text style={{ color: theme.muted }}>(2 séries, pour les jours sans énergie)</Text>
              </Text>
              <Switch value={express} onValueChange={setExpress} />
            </Pressable>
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
  const [warmDone, setWarmDone] = useState(false);
  const [warmOpen, setWarmOpen] = useState(false);
  const [focus, setFocus] = useState<number | null>(null);
  const [pending, setPending] = useState<Record<string, number>>({});
  const [rest, setRest] = useState<RestState | null>(null);
  const [now, setNow] = useState(Date.now());
  const [timerOpen, setTimerOpen] = useState(false);
  useKeepAwake();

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
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => () => void cancelRestEnd(), []);

  const counts = blocks.map((_, bi) => draft.sets[bi]?.values.length ?? 0);
  const firstOpen = nextBlock(blocks, counts, !!session.circuit);
  const active = focus ?? (firstOpen === -1 ? null : firstOpen);
  const allDone = firstOpen === -1;

  const startRest = (seconds: number, label: string, next: string) => {
    const sec = Math.max(10, seconds);
    setRest({ until: Date.now() + sec * 1000, total: sec, label, next });
    scheduleRestEnd(sec, next).catch(() => {});
  };
  const stopRest = () => {
    setRest(null);
    cancelRestEnd().catch(() => {});
  };
  const describeNext = (bi: number, setIndex: number) => {
    const ex = EXERCISES[draft.sets[bi]?.exerciseId] ?? blockExercise(blocks[bi], false);
    const t = targets[bi]?.values[Math.min(setIndex, (targets[bi]?.values.length ?? 1) - 1)];
    const unit = ex.kind === 'hold' ? ' s' : '';
    return `${ex.name}, série ${setIndex + 1}${t ? ` (objectif ${t}${unit})` : ''}`;
  };
  const firstTime = targets.every((t) => !t.last);

  const elapsed = Math.floor((now - new Date(draft.startedAt).getTime()) / 60000);
  const doneSets = draft.sets.reduce((n, s) => n + s.values.length, 0);
  const totalSets = blocks.reduce((n, b) => n + b.sets, 0);

  const setDraft = (fn: (sets: typeof draft.sets) => typeof draft.sets) =>
    onUpdate((st) => (st.draft ? { ...st, draft: { ...st.draft, sets: fn(st.draft.sets) } } : st));

  const validate = (bi: number, value: number) => {
    tap('medium');
    setDraft((sets) => sets.map((s, i) => (i === bi ? { ...s, values: [...s.values, value] } : s)));
    setFocus(null);
    const after = counts.map((c, i) => (i === bi ? c + 1 : c));
    const nb = nextBlock(blocks, after, !!session.circuit);
    if (nb === -1) {
      stopRest();
      return;
    }
    const offset = state.settings.restOffset ?? 0;
    if (session.circuit) {
      const roundDone = after.every((c, i) => c >= Math.min(after[bi], blocks[i].sets));
      if (roundDone && nb <= bi) startRest(ROUND_REST + offset, `Fin du tour ${after[bi]}, souffle`, describeNext(nb, after[nb]));
      else startRest(blocks[bi].rest + offset, 'Pause, exercice suivant', describeNext(nb, after[nb]));
    } else if (nb === bi) {
      startRest(blocks[bi].rest + offset, 'Repos entre les séries', describeNext(bi, after[bi]));
    } else {
      startRest(Math.max(TRANSITION_REST, blocks[bi].rest) + offset, 'Exercice terminé, installe-toi', describeNext(nb, after[nb]));
    }
  };

  const finish = () => {
    const sets = draft.sets.filter((s) => s.values.length);
    if (!sets.length) {
      Alert.alert('Aucune série', 'Valide au moins une série pour enregistrer la séance. Même une seule, ça compte.');
      return;
    }
    onUpdate((st) => ({ ...st, draft: null }));
    onAdd({ type: 'muscu', sessionId: session.id, sets });
  };

  const abandon = () =>
    Alert.alert('Abandonner la séance ?', 'Tes séries seront perdues. Tu peux plutôt terminer maintenant, et elles compteront.', [
      { text: 'Garder', style: 'cancel' },
      { text: 'Terminer quand même', onPress: finish },
      { text: 'Abandonner', style: 'destructive', onPress: () => onUpdate((st) => ({ ...st, draft: null })) },
    ]);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={[styles.page, { paddingBottom: rest ? 210 : 40 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <H theme={theme} size={22}>
              {session.emoji} {session.id} · {session.name}
              {draft.express ? ' ⚡' : ''}
            </H>
          </View>
          <Pressable onPress={() => setTimerOpen((o) => !o)} style={[styles.iconBtn, { backgroundColor: timerOpen ? theme.accent : theme.accentSoft }]} accessibilityLabel="Minuteur" hitSlop={6}>
            <Text style={{ fontSize: 20 }}>⏱️</Text>
          </Pressable>
          <Pressable
            onPress={() => Linking.openURL('https://music.youtube.com').catch(() => {})}
            style={[styles.iconBtn, { backgroundColor: theme.accentSoft, marginLeft: 8 }]}
            accessibilityLabel="Ouvrir YouTube Music"
            hitSlop={6}
          >
            <Text style={{ fontSize: 20 }}>🎵</Text>
          </Pressable>
        </View>
        {timerOpen && (
          <View style={[styles.presets, { backgroundColor: theme.card, borderColor: theme.line }]}>
            <Text style={{ color: theme.muted, fontWeight: '700', marginBottom: 8 }}>Minuteur libre</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {[30, 60, 90, 120].map((sec) => (
                <Pressable
                  key={sec}
                  onPress={() => {
                    tap();
                    setTimerOpen(false);
                    startRest(sec, 'Minuteur', 'à toi de jouer');
                  }}
                  style={[styles.preset, { backgroundColor: theme.accentSoft }]}
                >
                  <Text style={{ color: theme.accent, fontWeight: '900', fontSize: 16 }}>{sec < 60 ? `${sec} s` : sec % 60 ? `1:30` : `${sec / 60} min`}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}
        <Muted theme={theme}>
          {elapsed} min · {doneSets}/{totalSets} séries
          {session.circuit ? ' · circuit : une série de chaque exo, puis on recommence' : ''}
        </Muted>
        <View style={{ marginVertical: 10 }}>
          <Bar theme={theme} ratio={doneSets / totalSets} color={theme.lime} />
        </View>

        <Card theme={theme} style={warmDone ? { paddingVertical: 12 } : undefined}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Pressable onPress={() => setWarmDone((d) => !d)} hitSlop={8} accessibilityRole="checkbox" accessibilityState={{ checked: warmDone }}>
              <Text style={{ fontSize: 22, marginRight: 10 }}>{warmDone ? '✅' : '⬜️'}</Text>
            </Pressable>
            <Pressable style={{ flex: 1 }} onPress={() => setWarmOpen((o) => !o)}>
              <Text style={{ color: warmDone ? theme.muted : theme.ink, fontWeight: '800', fontSize: 16 }}>Échauffement · 5 min</Text>
            </Pressable>
            <Pressable onPress={() => setWarmOpen((o) => !o)} hitSlop={8}>
              <Text style={{ color: theme.accent, fontWeight: '700' }}>{warmOpen ? 'Masquer' : 'Voir'}</Text>
            </Pressable>
          </View>
          {warmOpen &&
            WARMUP.map((w, i) => (
              <Text key={i} style={{ color: theme.ink, fontSize: 15, marginTop: 8, marginLeft: 32 }}>
                {i + 1}. {w}
              </Text>
            ))}
        </Card>
        {firstTime && (
          <Muted theme={theme} style={{ marginBottom: 12, textAlign: 'center' }}>
            Première fois : prends tes marques et garde 2 répétitions en réserve.
          </Muted>
        )}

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
          if (bi !== active) {
            return (
              <Pressable key={bi} onPress={() => setFocus(bi)} style={[styles.collapsed, { backgroundColor: theme.card, borderColor: finished ? theme.green : theme.line }]}>
                <Text style={{ fontSize: 18, width: 28 }}>{finished ? '✅' : log.values.length ? '◐' : '○'}</Text>
                <Text style={{ color: finished ? theme.muted : theme.ink, fontWeight: '700', fontSize: 15, flex: 1 }} numberOfLines={1}>
                  {ex.name}
                </Text>
                <Text style={{ color: theme.muted, fontSize: 13 }}>
                  {finished ? log.values.join(' · ') + unit : `${log.values.length}/${b.sets}`}
                </Text>
              </Pressable>
            );
          }
          return (
            <Card key={bi} theme={theme} style={{ borderColor: theme.accent, borderWidth: 2 }}>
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
                {t.last && (
                  <Text style={{ color: theme.ink, fontSize: 13, marginTop: 2 }}>
                    La dernière fois : {t.last.values.join(' · ')}
                    {unit}
                    {t.last.weight ? ` à ${t.last.weight} kg` : ''}
                  </Text>
                )}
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

              {!finished && ex.kind === 'hold' && !rest && <HoldTimer key={key} theme={theme} target={value} onStop={(sec) => validate(bi, sec)} />}
              {!finished && (
                <View style={[styles.row, { marginTop: 6 }]}>
                  <Text style={{ color: theme.ink, fontWeight: '800', flex: 1 }}>Série {i + 1}</Text>
                  <Stepper theme={theme} value={value} step={step} min={0} suffix={unit} onChange={(v) => setPending((p) => ({ ...p, [key]: v }))} />
                  <Pressable onPress={() => validate(bi, value)} style={[styles.check, { backgroundColor: theme.green }]} accessibilityRole="button" accessibilityLabel="Valider la série">
                    <Text style={{ color: '#FFFFFF', fontSize: 22, fontWeight: '900' }}>✓</Text>
                  </Pressable>
                </View>
              )}
              {!finished && (
                <Muted theme={theme} style={{ fontSize: 12, marginTop: 6 }}>
                  Le repos ({b.rest + (state.settings.restOffset ?? 0)} s) démarre tout seul quand tu valides.
                </Muted>
              )}
              {!finished && rec && value > rec.value && (
                <Text style={{ color: theme.gold, fontWeight: '900', marginTop: 6 }}>
                  🏆 Record en vue ! (actuel : {rec.value}
                  {unit})
                </Text>
              )}
              {finished && (
                <Pressable onPress={() => setFocus(null)} style={{ marginTop: 10 }}>
                  <Text style={{ color: theme.accent, fontWeight: '800' }}>Continuer ›</Text>
                </Pressable>
              )}
            </Card>
          );
        })}

        {allDone && (
          <Card theme={theme}>
            <Text style={{ color: theme.ink, fontWeight: '800', fontSize: 16 }}>🧘 Retour au calme · 3 min</Text>
            {session.cooldown.map((w, i) => (
              <Text key={i} style={{ color: theme.ink, fontSize: 15, marginTop: 8 }}>
                {i + 1}. {w}
              </Text>
            ))}
          </Card>
        )}

        <Btn theme={theme} label={allDone ? 'Terminer la séance 🎉' : 'Terminer maintenant'} kind={allDone ? 'lime' : 'ghost'} onPress={finish} />
        {!allDone && (
          <Muted theme={theme} style={{ textAlign: 'center', marginTop: 8 }}>
            Plus d’énergie ? Termine ici, une demi-séance compte.
          </Muted>
        )}
        <Pressable onPress={abandon} style={{ alignSelf: 'center', marginTop: 16, padding: 8 }}>
          <Text style={{ color: theme.muted, textDecorationLine: 'underline' }}>Abandonner sans enregistrer</Text>
        </Pressable>
      </ScrollView>

      {rest && (
        <RestTimer
          theme={theme}
          rest={rest}
          onAdjust={(d) =>
            setRest((r) => {
              if (!r) return r;
              const until = Math.max(Date.now() + 3000, r.until + d * 1000);
              scheduleRestEnd((until - Date.now()) / 1000, r.next).catch(() => {});
              return { ...r, until, total: Math.max(r.total + d, 5) };
            })
          }
          onSkip={stopRest}
          onDone={() => setRest(null)}
        />
      )}
    </View>
  );
}

/** Prochain exercice à faire. Circuit : une série de chaque, dans l'ordre, tour après tour. */
function nextBlock(blocks: { sets: number }[], counts: number[], circuit: boolean): number {
  if (!circuit) return blocks.findIndex((b, i) => counts[i] < b.sets);
  const open = blocks.map((b, i) => i).filter((i) => counts[i] < blocks[i].sets);
  if (!open.length) return -1;
  const min = Math.min(...open.map((i) => counts[i]));
  return open.find((i) => counts[i] === min)!;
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
  collapsed: { flexDirection: 'row', alignItems: 'center', borderRadius: 18, borderWidth: 1, paddingVertical: 14, paddingHorizontal: 16, marginBottom: 10 },
  phase: { flexDirection: 'row', alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6, marginTop: 6, marginBottom: 14 },
  kicker: { fontWeight: '900', fontSize: 12, letterSpacing: 1 },
  expressRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  iconBtn: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  presets: { borderWidth: 1, borderRadius: 18, padding: 14, marginTop: 10 },
  preset: { flex: 1, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  rest: { position: 'absolute', left: 12, right: 12, bottom: 12, borderRadius: 20, padding: 16, flexDirection: 'row', alignItems: 'center' },
});
