import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AMBIANCES, type Theme } from '../theme';
import { tap } from './ui';

/** Quatre ambiances de couleurs : un tap applique tout de suite, on peut revenir dessus dans les réglages. */
export function AmbiancePicker({ theme, value, onChange }: { theme: Theme; value?: string; onChange: (id: string) => void }) {
  return (
    <View style={styles.grid}>
      {AMBIANCES.map((a) => {
        const t = a.light;
        const selected = (value ?? AMBIANCES[0].id) === a.id;
        return (
          <Pressable
            key={a.id}
            onPress={() => {
              tap();
              onChange(a.id);
            }}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={`${a.name}, ${a.pitch}`}
            style={[styles.item, { borderColor: selected ? theme.accent : theme.line, backgroundColor: t.bg }]}
          >
            <View style={styles.swatches}>
              <View style={[styles.sw, { backgroundColor: t.accent }]} />
              <View style={[styles.sw, { backgroundColor: t.lime }]} />
              <View style={[styles.sw, { backgroundColor: t.gold }]} />
            </View>
            <Text style={{ color: t.ink, fontWeight: '800', fontSize: 14 }}>
              {selected ? '✓ ' : ''}
              {a.name}
            </Text>
            <Text style={{ color: t.muted, fontSize: 11 }} numberOfLines={2}>
              {a.pitch}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  item: { width: '48%', flexGrow: 1, borderRadius: 16, borderWidth: 2, padding: 10 },
  swatches: { flexDirection: 'row', gap: 4, marginBottom: 6 },
  sw: { width: 22, height: 22, borderRadius: 11 },
});
