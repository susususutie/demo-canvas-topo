export interface Position {
  x: number
  y: number
}

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export type LayoutDirection = 'horizontal' | 'vertical'

export interface LayoutConfig {
  direction: LayoutDirection
  nodeSpacing: { x: number; y: number }
  layerSpacing: number
  startX?: number
  startY?: number
}
