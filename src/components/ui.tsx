import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import type { Theme } from '../theme';

export function tap(kind: 'light' | 'medium' | 'success' = 'light') {
  if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  else Haptics.impactAsync(kind === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

export function Card({ theme, children, style }: { theme: Theme; children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.line }, style]}>{children}</View>;
}

export function H({ theme, children, size = 20 }: { theme: Theme; children: React.ReactNode; size?: number }) {
  return <Text style={{ color: theme.ink, fontSize: size, fontWeight: '800', letterSpacing: -0.3 }}>{children}</Text>;
}

export function Muted({ theme, children, style }: { theme: Theme; children: React.ReactNode; style?: object }) {
  return <Text style={[{ color: theme.muted, fontSize: 14, lineHeight: 20 }, style]}>{children}</Text>;
}

export function Btn({
  theme, label, onPress, kind = 'primary', disabled, small,
}: {
  theme: Theme; label: string; onPress: () => void; kind?: 'primary' | 'ghost' | 'lime'; disabled?: boolean; small?: boolean;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const bg = kind === 'primary' ? theme.accent : kind === 'lime' ? theme.lime : 'transparent';
  const fg = kind === 'primary' ? theme.onAccent : kind === 'lime' ? theme.onLime : theme.accent;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPressIn={() => Animated.spring(scale, { toValue: 0.95, useNativeDriver: true, friction: 7, tension: 300 }).start()}
      onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 4, tension: 160 }).start()}
      onPress={() => {
        tap();
        onPress();
      }}
    >
      <Animated.View
        style={[
          styles.btn,
          small && styles.btnSmall,
          { backgroundColor: bg, borderColor: kind === 'ghost' ? theme.accent : bg, opacity: disabled ? 0.4 : 1, transform: [{ scale }] },
        ]}
      >
        <Text style={[styles.btnText, small && { fontSize: 15 }, { color: fg }]}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

export function Chip({ theme, label, active, onPress }: { theme: Theme; label: string; active?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? 'button' : undefined} accessibilityState={{ selected: active }}>
      <View style={[styles.chip, { backgroundColor: active ? theme.accent : theme.accentSoft }]}>
        <Text style={{ color: active ? theme.onAccent : theme.accent, fontWeight: '700', fontSize: 13 }}>{label}</Text>
      </View>
    </Pressable>
  );
}

export function Stepper({
  theme, value, onChange, step = 1, min = 0, suffix, big,
}: {
  theme: Theme; value: number; onChange: (v: number) => void; step?: number; min?: number; suffix?: string; big?: boolean;
}) {
  const fmt = Number.isInteger(value) ? String(value) : value.toFixed(1).replace('.', ',');
  const btn = (label: string, delta: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={delta > 0 ? 'Plus' : 'Moins'}
      onPress={() => {
        tap();
        onChange(Math.max(min, Math.round((value + delta) * 10) / 10));
      }}
      hitSlop={8}
      style={[styles.stepBtn, big && styles.stepBtnBig, { backgroundColor: theme.accentSoft }]}
    >
      <Text style={{ color: theme.accent, fontSize: big ? 26 : 20, fontWeight: '800' }}>{label}</Text>
    </Pressable>
  );
  return (
    <View style={styles.stepper}>
      {btn('−', -step)}
      <Text style={[styles.stepVal, big && { fontSize: 40, minWidth: 90 }, { color: theme.ink }]}>
        {fmt}
        {suffix ? <Text style={{ fontSize: big ? 18 : 13, color: theme.muted }}>{suffix}</Text> : null}
      </Text>
      {btn('+', step)}
    </View>
  );
}

export function Bar({ theme, ratio, color, height = 10 }: { theme: Theme; ratio: number; color?: string; height?: number }) {
  const w = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(w, { toValue: Math.max(0, Math.min(1, ratio)), duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [ratio, w]);
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: theme.off, overflow: 'hidden' }}>
      <Animated.View
        style={{
          height,
          borderRadius: height / 2,
          backgroundColor: color ?? theme.accent,
          width: w.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
        }}
      />
    </View>
  );
}

/** Mini graphique en barres, sans dépendance. */
export function Bars({ theme, values, labels, color, highlightMax = true }: { theme: Theme; values: number[]; labels?: string[]; color?: string; highlightMax?: boolean }) {
  const max = Math.max(1, ...values);
  const best = values.lastIndexOf(Math.max(...values));
  return (
    <View>
      <View style={styles.bars}>
        {values.map((v, i) => (
          <View key={i} style={styles.barCol}>
            <Text style={{ color: theme.muted, fontSize: 10, marginBottom: 2 }}>{Number.isInteger(v) ? v : v.toFixed(1)}</Text>
            <View
              style={{
                height: Math.max(4, (v / max) * 90),
                width: '70%',
                borderRadius: 4,
                backgroundColor: highlightMax && i === best ? theme.gold : color ?? theme.accent,
              }}
            />
          </View>
        ))}
      </View>
      {labels && (
        <View style={{ flexDirection: 'row' }}>
          {labels.map((l, i) => (
            <Text key={i} numberOfLines={1} style={{ flex: 1, maxWidth: 48, textAlign: 'center', color: theme.muted, fontSize: 9 }}>
              {l}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
}

const COLORS = ['#6C4BFF', '#B8E62A', '#FF6B3D', '#F5B93B', '#2E9BDA', '#FF8CC6'];

/** Explosion de confettis, rejouée à chaque changement de `burstKey`. */
export function Confetti({ burstKey, big }: { burstKey: number; big?: boolean }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!burstKey) return;
    t.setValue(0);
    Animated.timing(t, { toValue: 1, duration: big ? 1400 : 900, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [burstKey, big, t]);
  if (!burstKey) return null;
  const count = big ? 36 : 20;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
      {Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const dist = (big ? 220 : 160) * (0.7 + ((i * 37) % 30) / 100);
        const s = 8 + (i % 3) * 4;
        return (
          <Animated.View
            key={`${burstKey}-${i}`}
            style={{
              position: 'absolute',
              width: s,
              height: i % 3 === 0 ? s * 2 : s,
              borderRadius: i % 3 === 0 ? 2 : s / 2,
              backgroundColor: COLORS[i % COLORS.length],
              opacity: t.interpolate({ inputRange: [0, 0.1, 0.75, 1], outputRange: [0, 1, 1, 0] }),
              transform: [
                { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(angle) * dist] }) },
                { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(angle) * dist + 60] }) },
                { rotate: `${(i * 53) % 360}deg` },
              ],
            }}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 22, padding: 18, borderWidth: 1, marginBottom: 14 },
  btn: { borderRadius: 18, paddingVertical: 16, paddingHorizontal: 20, alignItems: 'center', borderWidth: 2 },
  btnSmall: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14 },
  btnText: { fontSize: 18, fontWeight: '800' },
  chip: { borderRadius: 999, paddingVertical: 6, paddingHorizontal: 12, marginRight: 6, marginBottom: 6 },
  stepper: { flexDirection: 'row', alignItems: 'center' },
  stepBtn: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  stepBtnBig: { width: 56, height: 56, borderRadius: 18 },
  stepVal: { minWidth: 56, textAlign: 'center', fontSize: 22, fontWeight: '800' },
  bars: { flexDirection: 'row', alignItems: 'flex-end', height: 110 },
  barCol: { flex: 1, maxWidth: 48, alignItems: 'center', justifyContent: 'flex-end' },
});
