import React, { useState } from 'react';
import { Alert, Modal, Platform, Pressable, ScrollView, Share, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { AmbiancePicker } from '../components/AmbiancePicker';
import { Btn, H, Muted, Stepper } from '../components/ui';
import { DEFAULT_SETTINGS, type AppState, type Settings } from '../storage';
import { pinWidget } from '../widgetSync';
import type { Theme } from '../theme';

interface Props {
  theme: Theme;
  open: boolean;
  settings: Settings;
  onClose: () => void;
  onUpdate: (fn: (s: AppState) => AppState) => void;
}

export function SettingsSheet({ theme, open, settings, onClose, onUpdate, state }: Props & { state: AppState }) {
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState('');

  const doExport = () =>
    Share.share({ title: 'Sauvegarde Bouge-toi', message: JSON.stringify({ app: 'bouge-toi', v: 1, activities: state.activities, settings: state.settings }) }).catch(() => {});

  const doImport = () => {
    try {
      const data = JSON.parse(importText.trim());
      if (data?.app !== 'bouge-toi' || !Array.isArray(data.activities)) throw new Error('format');
      Alert.alert('Restaurer ?', `${data.activities.length} activités vont remplacer ton historique actuel.`, [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Restaurer',
          style: 'destructive',
          onPress: () => {
            onUpdate((s) => ({ ...s, activities: data.activities, settings: { ...DEFAULT_SETTINGS, ...(data.settings ?? {}) }, draft: null }));
            setImportOpen(false);
            setImportText('');
          },
        },
      ]);
    } catch {
      Alert.alert('Oups', 'Ce texte ne ressemble pas à une sauvegarde Bouge-toi. Colle le message complet.');
    }
  };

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
          <Text style={{ color: theme.ink, fontSize: 16, fontWeight: '700', marginTop: 14 }}>Couleurs</Text>
          <AmbiancePicker theme={theme} value={settings.ambiance} onChange={(id) => set({ ambiance: id })} />
          <View style={{ height: 8 }} />
          {row(
            'Rappel du soir',
            `${reminder.hour}h${String(reminder.minute).padStart(2, '0')}, seulement si tu n’as rien fait`,
            <Stepper theme={theme} value={minutes / 60} step={0.5} onChange={(h) => setMinutes(Math.round(h * 2) * 30)} suffix="h" />,
          )}
          {row('Relance 1h30 après', 'Une seule, gentille', <Switch value={settings.relance} onValueChange={(v) => set({ relance: v })} />)}
          {row(
            'Durée des repos',
            (settings.restOffset ?? 0) === 0 ? 'Recommandée (selon l’exercice)' : `${(settings.restOffset ?? 0) > 0 ? '+' : ''}${settings.restOffset} s sur chaque repos`,
            <Stepper theme={theme} value={settings.restOffset ?? 0} step={15} min={-30} onChange={(v) => set({ restOffset: Math.min(60, v) })} suffix=" s" />,
          )}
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
          {Platform.OS === 'android' &&
            row(
              'Widget écran d’accueil',
              'Le mini du jour et ta série, validable sans ouvrir l’appli',
              <Btn theme={theme} small kind="ghost" label="Ajouter" onPress={() => pinWidget().then((ok) => !ok && Alert.alert('Widget', 'Appui long sur l’écran d’accueil, puis Widgets, puis Bouge-toi.'))} />,
            )}
          {row('Sauvegarde', 'Envoie-toi ton historique (mail, notes…) pour ne rien perdre si tu changes de téléphone', <Btn theme={theme} small kind="ghost" label="Exporter" onPress={doExport} />)}
          {row('Restaurer', 'Colle une sauvegarde exportée', <Btn theme={theme} small kind="ghost" label={importOpen ? 'Fermer' : 'Importer'} onPress={() => setImportOpen((o) => !o)} />)}
          {importOpen && (
            <View style={{ marginTop: 10 }}>
              <TextInput
                value={importText}
                onChangeText={setImportText}
                multiline
                placeholder="Colle ici le texte de la sauvegarde"
                placeholderTextColor={theme.muted}
                style={{ borderWidth: 1, borderColor: theme.line, borderRadius: 14, padding: 12, minHeight: 90, color: theme.ink, backgroundColor: theme.bg }}
              />
              <View style={{ marginTop: 8 }}>
                <Btn theme={theme} small label="Restaurer" onPress={doImport} disabled={!importText.trim()} />
              </View>
            </View>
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
