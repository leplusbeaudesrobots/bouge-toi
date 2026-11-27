import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, Vibration, View } from 'react-native';
import type { Theme } from '../theme';
import { Bar, tap } from './ui';

export interface RestState {
  until: number;
  total: number;
  /** « Repos entre séries », « Change d’exercice »… */
  label: string;
  /** ce qui arrive après : « Série 2 · Pompes » */
  next: string;
}

export const fmtClock = (s: number) => {
  const v = Math.max(0, Math.ceil(s));
  return v >= 60 ? `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}` : `${v}`;
};

/**
 * Panneau de repos en bas d'écran : gros décompte lisible de loin (téléphone posé au sol),
 * vibrations à 3, 2, 1 et à la fin, réglage ±15 s, passer.
 */
export function RestTimer({
  theme, rest, onAdjust, onSkip, onDone,
}: {
  theme: Theme; rest: RestState; onAdjust: (deltaSec: number) => void; onSkip: () => void; onDone: () => void;
}) {
  const [now, setNow] = useState(Date.now());
  const lastBeep = useRef<number | null>(null);
  const finished = useRef(false);

  useEffect(() => {
    finished.current = false;
    lastBeep.current = null;
    const t = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(t);
  }, [rest.until]);

  const left = (rest.until - now) / 1000;
  const sec = Math.ceil(left);

  useEffect(() => {
    if (left <= 0) {
      if (!finished.current) {
        finished.current = true;
        Vibration.vibrate([0, 350, 150, 350]);
        tap('success');
        onDone();
      }
      return;
    }
    if (sec <= 3 && sec >= 1 && lastBeep.current !== sec) {
      lastBeep.current = sec;
      tap('medium');
    }
  }, [left, sec, onDone]);

  const urgent = sec <= 5;
  return (
    <View style={[styles.rest, { backgroundColor: theme.ink }]} accessibilityLiveRegion="polite">
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: theme.bg, opacity: 0.75, fontWeight: '700', fontSize: 13 }}>{rest.label}</Text>
          <Text style={{ color: urgent ? theme.lime : theme.bg, fontWeight: '900', fontSize: 52, lineHeight: 58, fontVariant: ['tabular-nums'] }}>
            {fmtClock(left)}
            {left < 60 ? <Text style={{ fontSize: 22 }}> s</Text> : null}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 8 }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable onPress={() => onAdjust(-15)} style={[styles.adj, { borderColor: theme.bg }]} accessibilityLabel="15 secondes de moins" hitSlop={6}>
              <Text style={{ color: theme.bg, fontWeight: '800' }}>−15</Text>
            </Pressable>
            <Pressable onPress={() => onAdjust(15)} style={[styles.adj, { borderColor: theme.bg }]} accessibilityLabel="15 secondes de plus" hitSlop={6}>
              <Text style={{ color: theme.bg, fontWeight: '800' }}>+15</Text>
            </Pressable>
          </View>
          <Pressable onPress={onSkip} style={[styles.skip, { backgroundColor: theme.lime }]} accessibilityRole="button" accessibilityLabel="Passer le repos">
            <Text style={{ color: theme.onLime, fontWeight: '900', fontSize: 16 }}>Go ›</Text>
          </Pressable>
        </View>
      </View>
      <View style={{ marginTop: 8 }}>
        <Bar theme={{ ...theme, off: 'rgba(255,255,255,0.2)' }} ratio={1 - Math.max(0, left) / rest.total} color={theme.lime} height={8} />
      </View>
      <Text style={{ color: theme.bg, fontWeight: '700', fontSize: 15, marginTop: 8 }} numberOfLines={1}>
        Ensuite : {rest.next}
      </Text>
    </View>
  );
}

/** Chrono pour les exercices tenus : on lance, on tient, on arrête, la série est notée toute seule. */
export function HoldTimer({ theme, target, onStop }: { theme: Theme; target: number; onStop: (seconds: number) => void }) {
  const [start, setStart] = useState<number | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const buzzed = useRef(false);

  useEffect(() => {
    if (start === null && countdown === null) return;
    const t = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(t);
  }, [start, countdown]);

  // 3 secondes pour se mettre en position
  useEffect(() => {
    if (countdown === null) return;
    const left = Math.ceil((countdown - now) / 1000);
    if (left <= 0) {
      setCountdown(null);
      setStart(Date.now());
      buzzed.current = false;
      Vibration.vibrate(150);
    }
  }, [countdown, now]);

  const elapsed = start ? (now - start) / 1000 : 0;
  useEffect(() => {
    if (start && !buzzed.current && elapsed >= target) {
      buzzed.current = true;
      Vibration.vibrate([0, 300, 120, 300]);
    }
  }, [elapsed, start, target]);

  if (countdown !== null) {
    return (
      <View style={[styles.hold, { backgroundColor: theme.accentSoft }]}>
        <Text style={{ color: theme.accent, fontWeight: '800' }}>En position…</Text>
        <Text style={{ color: theme.ink, fontSize: 40, fontWeight: '900' }}>{Math.max(1, Math.ceil((countdown - now) / 1000))}</Text>
      </View>
    );
  }

  if (start === null) {
    return (
      <Pressable
        onPress={() => {
          tap('medium');
          setCountdown(Date.now() + 3000);
          setNow(Date.now());
        }}
        style={[styles.holdBtn, { backgroundColor: theme.accent }]}
        accessibilityRole="button"
      >
        <Text style={{ color: theme.onAccent, fontWeight: '900', fontSize: 16 }}>▶︎ Lancer le chrono ({target} s)</Text>
      </Pressable>
    );
  }

  const reached = elapsed >= target;
  return (
    <Pressable
      onPress={() => {
        const s = Math.floor(elapsed);
        setStart(null);
        tap('success');
        onStop(s);
      }}
      style={[styles.hold, { backgroundColor: reached ? theme.greenSoft : theme.accentSoft }]}
      accessibilityRole="button"
      accessibilityLabel="Arrêter le chrono et valider la série"
    >
      <Text style={{ color: reached ? theme.green : theme.accent, fontWeight: '800' }}>{reached ? 'Objectif atteint ! Continue si tu peux' : `Objectif ${target} s`}</Text>
      <Text style={{ color: theme.ink, fontSize: 44, fontWeight: '900', fontVariant: ['tabular-nums'] }}>{Math.floor(elapsed)} s</Text>
      <Text style={{ color: theme.muted, fontWeight: '700' }}>Touche pour arrêter et valider</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  rest: { position: 'absolute', left: 10, right: 10, bottom: 10, borderRadius: 24, padding: 16, elevation: 10, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 16, shadowOffset: { width: 0, height: 6 } },
  adj: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, minWidth: 52, alignItems: 'center' },
  skip: { borderRadius: 14, paddingHorizontal: 22, paddingVertical: 10 },
  hold: { borderRadius: 16, padding: 16, alignItems: 'center', marginTop: 10 },
  holdBtn: { borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 10 },
});
