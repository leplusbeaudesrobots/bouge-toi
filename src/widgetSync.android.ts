import React from 'react';
import { requestPinWidget, requestWidgetUpdate } from 'react-native-android-widget';
import type { AppState } from './storage';
import { MiniWidget, WIDGET_NAME, widgetPropsFrom } from './widget/MiniWidget';

export async function refreshWidget(state: AppState): Promise<void> {
  try {
    await requestWidgetUpdate({
      widgetName: WIDGET_NAME,
      renderWidget: (info) => React.createElement(MiniWidget, widgetPropsFrom(state, { width: info.width, height: info.height })),
    });
  } catch {
    // pas de widget posé : rien à faire
  }
}

export async function pinWidget(): Promise<boolean> {
  try {
    return await requestPinWidget({ widgetName: WIDGET_NAME });
  } catch {
    return false;
  }
}
