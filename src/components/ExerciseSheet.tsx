import React from 'react';
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EXERCISES, LADDERS, ladderOf, videoUrl, ZONES } from '../program';
import type { ExerciseRecord } from '../logic';
import type { Theme } from '../theme';
import { Btn, Chip, H, Muted } from './ui';

interface Props {
  theme: Theme;
  exerciseId: string | null;
  record?: ExerciseRecord;
  /** variante actuellement choisie dans l'échelle (pour l'afficher) */
  current?: string;
  onClose: () => void;
  /** si fourni, permet de choisir une variante de l'échelle */
  onChooseVariant?: (ladder: string, exerciseId: string) => void;
  onOpen?: (exerciseId: string) => void;
}

export function ExerciseSheet({ theme, exerciseId, record, current, onClose, onChooseVariant, onOpen }: Props) {
  const ex = exerciseId ? EXERCISES[exerciseId] : null;
  const ladder = ex ? ladderOf(ex.id) : null;
  const ids = ladder ? LADDERS[ladder] : [];
  return (
    <Modal visible={!!ex} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      {ex && (
        <View style={[styles.sheet, { backgroundColor: theme.card }]}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
              <View style={{ flex: 1 }}>
                <H theme={theme} size={24}>{ex.name}</H>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>
                  <Chip theme={theme} label={`${ZONES[ex.zone].emoji} ${ZONES[ex.zone].label}`} />
                  {ex.perSide && <Chip theme={theme} label="par côté" />}
                  {ex.load && <Chip theme={theme} label={ex.load === 'kettlebell' ? 'kettlebell' : 'haltères'} />}
                </View>
              </View>
              <Pressable onPress={onClose} hitSlop={12} accessibilityLabel="Fermer">
                <Text style={{ fontSize: 26, color: theme.muted }}>✕</Text>
              </Pressable>
            </View>

            <Section theme={theme} title="Muscles">
              <Text style={[styles.p, { color: theme.ink }]}>{ex.muscles}</Text>
            </Section>
            <Section theme={theme} title="Mise en place">
              <Text style={[styles.p, { color: theme.ink }]}>{ex.setup}</Text>
            </Section>
            <Section theme={theme} title="Le mouvement">
              {ex.steps.map((s, i) => (
                <View key={i} style={styles.li}>
                  <View style={[styles.num, { backgroundColor: theme.accent }]}>
                    <Text style={{ color: theme.onAccent, fontWeight: '900', fontSize: 12 }}>{i + 1}</Text>
                  </View>
                  <Text style={[styles.p, { color: theme.ink, flex: 1 }]}>{s}</Text>
                </View>
              ))}
            </Section>
            {ex.breath && (
              <Section theme={theme} title="Respiration">
                <Text style={[styles.p, { color: theme.ink }]}>{ex.breath}</Text>
              </Section>
            )}
            <Section theme={theme} title="Tu dois le sentir">
              <Text style={[styles.p, { color: theme.ink }]}>{ex.feel}</Text>
            </Section>
            <Section theme={theme} title="Erreurs fréquentes">
              {ex.mistakes.map((m, i) => (
                <Text key={i} style={[styles.p, { color: theme.ink }]}>
                  ⚠️ {m}
                </Text>
              ))}
            </Section>

            {record && (
              <Muted theme={theme} style={{ marginTop: 12 }}>
                🏆 Ton record : {record.value}
                {ex.kind === 'hold' ? ' s' : ' reps'}
                {record.weight ? ` · ${record.weight} kg max` : ''}
              </Muted>
            )}

            <View style={{ marginTop: 16 }}>
              <Btn theme={theme} kind="ghost" label="▶︎ Voir des vidéos YouTube" onPress={() => Linking.openURL(videoUrl(ex)).catch(() => {})} />
              <Muted theme={theme} style={{ fontSize: 12, textAlign: 'center', marginTop: 4 }}>
                Ouvre une recherche YouTube sur cet exercice. Privilégie les chaînes de coachs ou de kinés.
              </Muted>
            </View>

            {ids.length > 1 && (
              <Section theme={theme} title="Échelle de difficulté">
                {ids.map((id, i) => {
                  const v = EXERCISES[id];
                  const isCurrent = id === (current ?? ex.id);
                  return (
                    <View key={id} style={[styles.ladder, { backgroundColor: isCurrent ? theme.accentSoft : theme.off }]}>
                      <Text style={{ color: theme.muted, width: 22, fontWeight: '800' }}>{i + 1}</Text>
                      <Pressable style={{ flex: 1 }} onPress={() => onOpen?.(id)} disabled={!onOpen || id === ex.id}>
                        <Text style={{ color: theme.ink, fontWeight: isCurrent ? '900' : '600' }}>
                          {v.name}
                          {isCurrent ? '  ← toi' : ''}
                        </Text>
                      </Pressable>
                      {onChooseVariant && ladder && !isCurrent && (
                        <Pressable onPress={() => onChooseVariant(ladder, id)} hitSlop={8}>
                          <Text style={{ color: theme.accent, fontWeight: '800' }}>Choisir</Text>
                        </Pressable>
                      )}
                    </View>
                  );
                })}
              </Section>
            )}
          </ScrollView>
        </View>
      )}
    </Modal>
  );
}

function Section({ theme, title, children }: { theme: Theme; title: string; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: 16 }}>
      <Text style={{ color: theme.muted, fontWeight: '800', fontSize: 12, letterSpacing: 1, marginBottom: 6 }}>{title.toUpperCase()}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(10,6,20,0.45)' },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingBottom: 36, maxHeight: '90%' },
  p: { fontSize: 15, lineHeight: 22, marginBottom: 4 },
  li: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 6 },
  num: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginRight: 10, marginTop: 1 },
  ladder: { flexDirection: 'row', alignItems: 'center', padding: 10, borderRadius: 12, marginBottom: 6 },
});
