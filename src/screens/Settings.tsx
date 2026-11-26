import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Btn, H, Muted, Stepper } from '../components/ui';
import type { AppState, Settings } from '../storage';
import type { Theme } from '../theme';

interface Props {
  theme: Theme;
  open: boolean;
  settings: Settings;
  onClose: () => void;
  onUpdate: (fn: (s: AppState) => AppState) => void;
}

export function SettingsSheet({ theme, open, settings, onClose, onUpdate }: Props) {
  const set = (patch: Partial<Settings>) => onUpdate((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  const { reminder } = settings;
  const minutes = reminder.hour * 60 + reminder.minute;
  const setMinutes = (m: number) => {
    const v = Math.max(0, Math.min(23 * 60 + 30, m));
    set({ reminder: { hour: Math.floor(v / 60), minute: v % 60 } });
  };

  const row = (label: string, hint: string | null, right: React.ReactNode) => (
    <View style={[styles.row, { borderColor: theme.line }]}>
      <View style={{ flex: 1, paddingRight: 10 }}>
        <Text style={{ color: theme.ink, fontSize: 16, fontWeight: '700' }}>{label}</Text>
        {hint && <Muted theme={theme} style={{ fontSize: 13 }}>{hint}</Muted>}
      </View>
      {right}
    </View>
  );

  return (
    <Modal visible={open} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={[styles.sheet, { backgroundColor: theme.card }]}>
        <ScrollView>
          <H theme={theme} size={22}>Réglages</H>
          {row(
            'Rappel du soir',
            `${reminder.hour}h${String(reminder.minute).padStart(2, '0')}, seulement si tu n’as rien fait`,
            <Stepper theme={theme} value={minutes / 60} step={0.5} onChange={(h) => setMinutes(Math.round(h * 2) * 30)} suffix="h" />,
          )}
          {row('Relance 1h30 après', 'Une seule, gentille', <Switch value={settings.relance} onValueChange={(v) => set({ relance: v })} />)}
          {row('Objectif par semaine', 'Séances muscu, course ou natation', <Stepper theme={theme} value={settings.weeklyGoal} min={1} onChange={(v) => set({ weeklyGoal: Math.min(6, v) })} />)}
          {row('Tes haltères', 'Poids proposé par défaut', <Stepper theme={theme} value={settings.dumbbellKg} min={1} onChange={(v) => set({ dumbbellKg: v })} suffix=" kg" />)}
          {row(
            'J’ai une kettlebell',
            'Ajoute les swings et le goblet kettlebell dans les séances',
            <Switch value={settings.kettlebellKg !== null} onValueChange={(v) => set({ kettlebellKg: v ? 12 : null })} />,
          )}
          {settings.kettlebellKg !== null &&
            row('Poids de la kettlebell', 'Conseil débutant : 12 kg', <Stepper theme={theme} value={settings.kettlebellKg} min={2} step={2} onChange={(v) => set({ kettlebellKg: v })} suffix=" kg" />)}
          {row(
            'Pause eau',
            'Piercing ou tatouage en cicatrisation : la natation se met en veille. Attends le feu vert de ton pierceur ou tatoueur.',
            <Switch value={settings.pauseEau} onValueChange={(v) => set({ pauseEau: v })} />,
          )}
          <View style={{ height: 16 }} />
          <Btn theme={theme} label="OK" onPress={onClose} />
          <Muted theme={theme} style={{ textAlign: 'center', marginTop: 12, fontSize: 12 }}>
            Tout reste sur ton téléphone. Pas de compte, pas de pub.
          </Muted>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(10,6,20,0.45)' },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingBottom: 36, maxHeight: '85%' },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1 },
});
