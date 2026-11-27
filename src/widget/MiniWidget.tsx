import React from 'react';
import { FlexWidget, TextWidget } from 'react-native-android-widget';
import { dayKey } from '../dates';
import { computeSummary, miniOfDay } from '../logic';
import { EXERCISES } from '../program';
import type { AppState } from '../storage';

export const WIDGET_NAME = 'Mini';

export interface MiniWidgetProps {
  done: boolean;
  streak: number;
  emoji: string;
  label: string;
  width?: number;
  height?: number;
}

export function widgetPropsFrom(state: AppState, size?: { width: number; height: number }): MiniWidgetProps {
  const today = dayKey();
  const sum = computeSummary(state, today);
  const pick = miniOfDay(today, state.rerolls[today] ?? 0, sum.totals.minis);
  const ex = EXERCISES[pick.def.exerciseId];
  const amount = ex.kind === 'hold' ? `${pick.amount} s` : `${pick.amount}`;
  return {
    done: sum.streak.todayActive,
    streak: sum.streak.streak,
    emoji: pick.def.emoji,
    label: `${amount} ${ex.name.toLowerCase()}`,
    width: size?.width,
    height: size?.height,
  };
}

const C = {
  todo: { bg: '#6C4BFF', soft: '#E7E0FF', btn: '#B8E62A', btnText: '#1C1530' },
  done: { bg: '#1D1730', soft: '#C6F432', btn: '#2C2443', btnText: '#C6F432' },
} as const;

export function MiniWidget({ done, streak, emoji, label, width = 160, height = 160 }: MiniWidgetProps) {
  const c = done ? C.done : C.todo;
  const small = width < 110 || height < 100;
  const box = { height: 'match_parent' as const, width: 'match_parent' as const, backgroundColor: c.bg, borderRadius: 24 };
  const streakText = streak > 0 ? `🔥 ${streak}` : '🎲';

  if (small) {
    // Tout le widget valide le mini (ou ouvre l'app si c'est déjà fait).
    return (
      <FlexWidget
        clickAction={done ? 'OPEN_APP' : 'DONE'}
        style={{ ...box, padding: 8, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}
      >
        <TextWidget text={done ? '✓' : emoji} style={{ fontSize: 28, fontWeight: '800', color: '#FFFFFF' }} />
        <TextWidget text={streakText} style={{ fontSize: 13, fontWeight: '700', color: c.soft }} />
      </FlexWidget>
    );
  }

  return (
    <FlexWidget clickAction="OPEN_APP" style={{ ...box, padding: 14, flexDirection: 'column', justifyContent: 'space-between' }}>
      <FlexWidget style={{ flexDirection: 'row', justifyContent: 'space-between', width: 'match_parent' }}>
        <TextWidget text={done ? 'Journée validée' : 'Mini du jour'} style={{ fontSize: 13, fontWeight: '700', color: c.soft }} />
        <TextWidget text={streakText} style={{ fontSize: 13, fontWeight: '700', color: c.soft }} />
      </FlexWidget>
      <TextWidget text={done ? '✓ Bien joué' : `${emoji} ${label}`} style={{ fontSize: 18, fontWeight: '800', color: '#FFFFFF' }} maxLines={2} />
      {!done && (
        <FlexWidget
          clickAction="DONE"
          style={{ backgroundColor: c.btn, borderRadius: 14, paddingVertical: 8, width: 'match_parent', alignItems: 'center' }}
        >
          <TextWidget text="Fait ! +10 XP" style={{ fontSize: 15, fontWeight: '800', color: c.btnText }} />
        </FlexWidget>
      )}
    </FlexWidget>
  );
}
