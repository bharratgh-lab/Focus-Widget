export interface WidgetPosition {
  x: number;
  y: number;
}

export const DEFAULT_WIDGET_WIDTH = 284;
export const MIN_WIDGET_WIDTH = 264;
export const MAX_WIDGET_WIDTH = 460;
export const WIDGET_EDGE_MARGIN = 12;

export function clampWidgetWidth(width: number, viewportWidth: number): number {
  const maxAllowed = Math.max(MIN_WIDGET_WIDTH, Math.min(MAX_WIDGET_WIDTH, viewportWidth - WIDGET_EDGE_MARGIN * 2));
  return Math.round(Math.min(maxAllowed, Math.max(MIN_WIDGET_WIDTH, width)));
}

export function getDefaultTopRightPosition(viewportWidth: number, widgetWidth: number): WidgetPosition {
  const safeWidth = clampWidgetWidth(widgetWidth, viewportWidth);
  return {
    x: Math.max(WIDGET_EDGE_MARGIN, viewportWidth - safeWidth - WIDGET_EDGE_MARGIN),
    y: WIDGET_EDGE_MARGIN,
  };
}

export function clampWidgetPosition(
  pos: WidgetPosition,
  viewportWidth: number,
  viewportHeight: number,
  widgetWidth: number,
  widgetHeight: number,
): WidgetPosition {
  const maxX = Math.max(WIDGET_EDGE_MARGIN, viewportWidth - widgetWidth - WIDGET_EDGE_MARGIN);
  const maxY = Math.max(WIDGET_EDGE_MARGIN, viewportHeight - widgetHeight - WIDGET_EDGE_MARGIN);
  return {
    x: Math.round(Math.min(maxX, Math.max(WIDGET_EDGE_MARGIN, pos.x))),
    y: Math.round(Math.min(maxY, Math.max(WIDGET_EDGE_MARGIN, pos.y))),
  };
}
