import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Bar, Bars, Card, Chip, H, Muted, Stepper } from '../components/ui';
import { addDays, formatShortDate } from '../dates';
import { BADGES, sortActivities, type Summary } from '../logic';
import { EXERCISES, SESSIONS, ZONES, type Zone } from '../program';
import type { Activity, AppState } from '../storage';
import type { Theme } from '../theme';

interface Props {
  theme: Theme;
  state: AppState;
  summary: Summary;
  today: string;
  onUpdate: (fn: (s: AppState) => AppState) => void;
}

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1).replace('.', ','));

function describe(a: Activity): string {
  if (a.type === 'mini') {
    const ex = EXERCISES[a.exerciseId];
    return `🍬 Mini : ${a.amount}${ex?.kind === 'hold' ? ' s' : ''} ${ex?.name ?? ''}`;
  }
  if (a.type === 'muscu') {
    const s = SESSIONS.find((x) => x.id === a.sessionId);
    return `🏋️ Séance ${a.sessionId}${s ? ` · ${s.name}` : ''} (${a.sets.reduce((n, x) => n + x.values.length, 0)} séries)`;
  }
  if (a.type === 'course') return `👟 Course : ${fmt(a.km)} km en ${Math.round(a.minutes)} min`;
  return `🐬 Natation : ${a.meters} m en ${Math.round(a.minutes)} min`;
}

export function ProgressScreen({ theme, state, summary, today, onUpdate }: Props) {
  const acts = useMemo(() => sortActivities(state.activities), [state.activities]);
  const tracked = useMemo(() => {
    const ids = new Set<string>();
    for (const a of acts) {
      if (a.type === 'muscu') a.sets.forEach((s) => ids.add(s.exerciseId));
      if (a.type === 'mini') ids.add(a.exerciseId);
    }
    return [...ids].filter((id) => EXERCISES[id]);
  }, [acts]);
  const [selected, setSelected] = useState<string | null>(null);
  const [seg, setSeg] = useState<'courbes' | 'badges' | 'corps' | 'journal'>('courbes');
  const exId = selected && tracked.includes(selected) ? selected : tracked.includes('pompes') ? 'pompes' : tracked[0];

  const history = useMemo(() => {
    if (!exId) return [];
    const pts: { date: string; best: number; weight?: number }[] = [];
    for (const a of acts) {
      if (a.type === 'muscu') {
        const s = a.sets.find((x) => x.exerciseId === exId && x.values.length);
        if (s) pts.push({ date: a.date, best: Math.max(...s.values), weight: s.weight });
      } else if (a.type === 'mini' && a.exerciseId === exId) pts.push({ date: a.date, best: a.amount });
    }
    return pts.slice(-12);
  }, [acts, exId]);

  // Répartition des séries par zone sur 28 jours
  const zones = useMemo(() => {
    const from = addDays(today, -27);
    const count: Partial<Record<Zone, number>> = {};
    for (const a of acts) {
      if (a.date < from) continue;
      if (a.type === 'muscu') for (const s of a.sets) {
        const z = EXERCISES[s.exerciseId]?.zone;
        if (z) count[z] = (count[z] ?? 0) + s.values.length;
      }
      if (a.type === 'mini') {
        const z = EXERCISES[a.exerciseId]?.zone;
        if (z) count[z] = (count[z] ?? 0) + 1;
      }
      if (a.type === 'course' || a.type === 'natation') count.cardio = (count.cardio ?? 0) + 3;
    }
    return count;
  }, [acts, today]);
  const zoneMax = Math.max(1, ...Object.values(zones).map((v) => v ?? 0));

  const { totals, records, level } = summary;
  const unlocked = BADGES.filter((b) => summary.badges[b.id]).length;

  const remove = (a: Activity) =>
    Alert.alert('Supprimer ?', `${describe(a)}\n${formatShortDate(a.date)}`, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => onUpdate((s) => ({ ...s, activities: s.activities.filter((x) => x.id !== a.id) })) },
    ]);

  const ex = exId ? EXERCISES[exId] : null;

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <H theme={theme} size={26}>Progrès</H>
      <Muted theme={theme} style={{ marginBottom: 12 }}>
        {summary.xp} XP au total · niveau {level.level}, {level.title}
      </Muted>
      <View style={[styles.seg, { backgroundColor: theme.off }]}>
        {([
          ['courbes', 'Courbes'],
          ['badges', `Badges ${unlocked}`],
          ['corps', 'Corps'],
          ['journal', 'Journal'],
        ] as const).map(([id, label]) => (
          <Pressable key={id} onPress={() => setSeg(id)} style={[styles.segItem, seg === id && { backgroundColor: theme.card }]} accessibilityRole="tab" accessibilityState={{ selected: seg === id }}>
            <Text style={{ color: seg === id ? theme.ink : theme.muted, fontWeight: seg === id ? '800' : '600', fontSize: 14 }}>{label}</Text>
          </Pressable>
        ))}
      </View>

      {seg === 'courbes' && (<>

      <View style={styles.grid}>
        {[
          { e: '🍬', v: totals.minis, l: 'minis' },
          { e: '🏋️', v: totals.muscu, l: 'séances' },
          { e: '👟', v: fmt(Math.round(totals.km * 10) / 10), l: 'km courus' },
        ].map((x) => (
          <View key={x.l} style={[styles.stat, { backgroundColor: theme.card, borderColor: theme.line }]}>
            <Text style={{ fontSize: 22 }}>{x.e}</Text>
            <Text style={{ color: theme.ink, fontSize: 22, fontWeight: '900' }}>{x.v}</Text>
            <Text style={{ color: theme.muted, fontSize: 12 }}>{x.l}</Text>
          </View>
        ))}
      </View>

      <Card theme={theme}>
        <H theme={theme} size={18}>Courbe par exercice</H>
        {!ex ? (
          <Muted theme={theme} style={{ marginTop: 6 }}>Fais un mini ou une séance, ta première courbe apparaîtra ici.</Muted>
        ) : (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8, marginHorizontal: -18 }} contentContainerStyle={{ paddingHorizontal: 18 }}>
              {tracked.map((id) => (
                <Chip key={id} theme={theme} label={EXERCISES[id].name} active={id === exId} onPress={() => setSelected(id)} />
              ))}
            </ScrollView>
            <Muted theme={theme}>Meilleure série à chaque fois{ex.kind === 'hold' ? ' (secondes)' : ' (répétitions)'}. En or : ton record.</Muted>
            <View style={{ marginTop: 8 }}>
              <Bars theme={theme} values={history.map((h) => h.best)} labels={history.map((h) => (history.length > 6 ? String(Number(h.date.slice(8))) : formatShortDate(h.date)))} />
            </View>
            {history.some((h) => h.weight) && (
              <>
                <Muted theme={theme} style={{ marginTop: 12 }}>Charge (kg)</Muted>
                <Bars theme={theme} color={theme.fire} values={history.map((h) => h.weight ?? 0)} highlightMax={false} />
              </>
            )}
          </>
        )}
      </Card>

      <Card theme={theme}>
        <H theme={theme} size={18}>🏆 Records</H>
        {Object.keys(records).length === 0 && <Muted theme={theme} style={{ marginTop: 6 }}>Ta première séance pose les bases, la deuxième bat des records.</Muted>}
        {Object.entries(records).map(([id, r]) => {
          const e = EXERCISES[id];
          if (!e) return null;
          return (
            <View key={id} style={styles.recRow}>
              <Text style={{ color: theme.ink, flex: 1, fontSize: 15 }}>{e.name}</Text>
              <Text style={{ color: theme.ink, fontWeight: '900' }}>
                {r.value}
                {e.kind === 'hold' ? ' s' : ''}
                {r.weight ? ` · ${fmt(r.weight)} kg` : ''}
              </Text>
            </View>
          );
        })}
        {summary.run.km > 0 && (
          <View style={styles.recRow}>
            <Text style={{ color: theme.ink, flex: 1, fontSize: 15 }}>Plus longue course</Text>
            <Text style={{ color: theme.ink, fontWeight: '900' }}>{fmt(summary.run.km)} km</Text>
          </View>
        )}
      </Card>

      {Object.values(zones).some((v) => (v ?? 0) > 0) && (
      <Card theme={theme}>
        <H theme={theme} size={18}>Zones travaillées (4 semaines)</H>
        <Muted theme={theme}>En nombre de séries. Si une barre est vide, la prochaine séance s’en occupe.</Muted>
        {(Object.keys(ZONES) as Zone[]).map((z) => (
          <View key={z} style={{ marginTop: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: theme.ink, fontWeight: '700' }}>
                {ZONES[z].emoji} {ZONES[z].label}
              </Text>
              <Text style={{ color: theme.muted }}>{zones[z] ?? 0}</Text>
            </View>
            <Bar theme={theme} ratio={(zones[z] ?? 0) / zoneMax} />
          </View>
        ))}
      </Card>
      )}

      </>)}

      {seg === 'badges' && (
      <Card theme={theme}>
        <H theme={theme} size={18}>
          Collection {unlocked}/{BADGES.length}
        </H>
        <View style={styles.badges}>
          {[...BADGES].sort((a, b) => (summary.badges[a.id] ? 0 : 1) - (summary.badges[b.id] ? 0 : 1)).map((b) => {
            const on = summary.badges[b.id];
            return (
              <Pressable
                key={b.id}
                style={[styles.badge, { backgroundColor: on ? theme.goldSoft : theme.off }]}
                onPress={() => Alert.alert(`${b.emoji} ${b.name}`, on ? `Débloqué le ${formatShortDate(on)}` : `À débloquer : ${b.hint}`)}
              >
                <Text style={{ fontSize: 28, opacity: on ? 1 : 0.25 }}>{on ? b.emoji : '❔'}</Text>
                <Text numberOfLines={2} style={{ color: on ? theme.ink : theme.muted, fontSize: 10, textAlign: 'center', fontWeight: '700' }}>
                  {on ? b.name : b.hint}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      )}

      {seg === 'corps' && <Body theme={theme} kg={state.settings.bodyKg} onKg={(v) => onUpdate((s) => ({ ...s, settings: { ...s.settings, bodyKg: v } }))} />}

      {seg === 'journal' && (
      <Card theme={theme}>
        <H theme={theme} size={18}>Historique</H>
        <Muted theme={theme}>Appui long pour supprimer une erreur de saisie.</Muted>
        {acts.length === 0 && <Muted theme={theme} style={{ marginTop: 6 }}>Rien encore. Le premier mini est le plus important.</Muted>}
        {[...acts].reverse().slice(0, 40).map((a) => (
          <Pressable key={a.id} onLongPress={() => remove(a)} style={[styles.hist, { borderColor: theme.line }]}>
            <Text style={{ color: theme.muted, width: 52, fontSize: 12 }}>{formatShortDate(a.date)}</Text>
            <Text style={{ color: theme.ink, flex: 1, fontSize: 14 }}>{describe(a)}</Text>
            {summary.results[a.id] && <Text style={{ color: theme.accent, fontWeight: '800', fontSize: 12 }}>+{summary.results[a.id].xp}</Text>}
          </Pressable>
        ))}
      </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, paddingBottom: 40 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14 },
  stat: { width: '31%', flexGrow: 1, borderRadius: 18, borderWidth: 1, padding: 12, alignItems: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap' },
  recRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  badge: { width: '23%', aspectRatio: 0.85, borderRadius: 16, alignItems: 'center', justifyContent: 'center', padding: 6 },
  seg: { flexDirection: 'row', borderRadius: 14, padding: 4, marginBottom: 14 },
  segItem: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 10 },
  target: { borderRadius: 16, padding: 14, marginTop: 12, alignItems: 'center' },
  hist: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1 },
});

const PROTEINES = [
  { food: '100 g de seitan', g: 25 },
  { food: '100 g de pâtes de lentilles (poids sec)', g: 24 },
  { food: '100 g de tempeh', g: 19 },
  { food: '30 g de protéines de soja texturées (sèches)', g: 15 },
  { food: '1 assiette de lentilles ou pois chiches cuits (200 g)', g: 17 },
  { food: '100 g de tofu ferme', g: 14 },
  { food: '2 œufs', g: 13 },
  { food: '100 g d’edamame', g: 11 },
  { food: '1 verre de boisson soja (250 ml)', g: 8 },
  { food: '1 cuillère de beurre de cacahuète (30 g)', g: 7 },
  { food: '1 yaourt au soja nature (125 g)', g: 5 },
];

function Body({ theme, kg, onKg }: { theme: Theme; kg: number; onKg: (v: number) => void }) {
  const target = Math.round(kg * 1.6);
  return (
    <>
      <Card theme={theme}>
        <H theme={theme} size={18}>🍽️ Carburant</H>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
          <Text style={{ color: theme.muted, flex: 1 }}>Ton poids</Text>
          <Stepper theme={theme} value={kg} min={35} onChange={onKg} suffix=" kg" />
        </View>
        <View style={[styles.target, { backgroundColor: theme.limeSoft }]}>
          <Text style={{ color: theme.ink, fontSize: 30, fontWeight: '900' }}>≈ {target} g</Text>
          <Text style={{ color: theme.ink }}>de protéines par jour, en 3 ou 4 repas</Text>
        </View>
        <Muted theme={theme} style={{ marginTop: 8 }}>
          1,6 g par kg : au-delà, le gain de muscle ne progresse quasiment plus. Pas besoin de compter au gramme, vise une portion de protéines à chaque repas.
        </Muted>
        <Text style={{ color: theme.muted, fontWeight: '800', fontSize: 12, letterSpacing: 1, marginTop: 14, marginBottom: 4 }}>REPÈRES VÉGÉ (VALEURS APPROXIMATIVES)</Text>
        {PROTEINES.map((p) => (
          <View key={p.food} style={styles.recRow}>
            <Text style={{ color: theme.ink, flex: 1 }}>{p.food}</Text>
            <Text style={{ color: theme.ink, fontWeight: '800' }}>{p.g} g</Text>
          </View>
        ))}
      </Card>
      <Card theme={theme}>
        <H theme={theme} size={18}>Mince, actif et végé</H>
        {[
          'Mange à ta faim, et un peu plus les jours de séance : manquer d’énergie freine les progrès et la récup.',
          'Une collation avec des protéines si les repas sont espacés : edamame, œuf dur, yaourt soja, poignée de cacahuètes.',
          'Varie les sources dans la journée : légumineuses, soja, céréales, œufs. Pas besoin de les combiner au même repas. Le soja et le seitan sont les plus efficaces.',
          'Mange surtout végétal : vérifie ta vitamine B12 avec ton médecin. Un complément est en général recommandé.',
          'Bois régulièrement, surtout les jours de course.',
        ].map((t, i) => (
          <Text key={i} style={{ color: theme.ink, fontSize: 15, lineHeight: 21, marginTop: 8 }}>
            {i + 1}. {t}
          </Text>
        ))}
        <Muted theme={theme} style={{ marginTop: 10, fontSize: 12 }}>
          Repères généraux, pas un suivi médical. Pour une question de digestion ou de santé, un médecin ou une diététicienne.
        </Muted>
      </Card>
      <Card theme={theme}>
        <H theme={theme} size={18}>Ton dos</H>
        {[
          'Le meilleur remède connu au mal de dos de bureau, c’est de bouger souvent : lève-toi toutes les 30 à 45 min, même 1 minute.',
          'Les minis « Y-T-W », « bird dog » et « livre ouvert » sont des pauses dos : parfaits entre deux sessions d’écran.',
          'La séance B muscle le haut du dos, c’est le contrepoids des épaules enroulées devant l’écran.',
          'Ton kiné a le dernier mot : montre-lui les exercices et demande ce qu’il faut éviter en ce moment.',
        ].map((t, i) => (
          <Text key={i} style={{ color: theme.ink, fontSize: 15, lineHeight: 21, marginTop: 8 }}>
            {i + 1}. {t}
          </Text>
        ))}
        <Muted theme={theme} style={{ marginTop: 10, fontSize: 12 }}>
          Douleur qui descend dans un bras ou une jambe, fourmillements, douleur la nuit : médecin avant de continuer.
        </Muted>
      </Card>
    </>
  );
}
