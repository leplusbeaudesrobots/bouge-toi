import React from 'react';
import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { doMiniFromWidget } from '../actions';
import { loadState } from '../storage';
import { MiniWidget, widgetPropsFrom } from './MiniWidget';

export async function widgetTaskHandler({ widgetInfo, widgetAction, clickAction, renderWidget }: WidgetTaskHandlerProps) {
  const size = { width: widgetInfo.width, height: widgetInfo.height };
  switch (widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE':
    case 'WIDGET_RESIZED': {
      const state = await loadState();
      renderWidget(<MiniWidget {...widgetPropsFrom(state, size)} />);
      break;
    }
    case 'WIDGET_CLICK': {
      if (clickAction === 'DONE') {
        const state = await doMiniFromWidget();
        renderWidget(<MiniWidget {...widgetPropsFrom(state, size)} />);
      }
      break;
    }
    default:
      break;
  }
}
