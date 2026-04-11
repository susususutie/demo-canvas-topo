export interface DAGNodeBase {
  id: string
  label: string
  x: number
  y: number
  width: number
  height: number
}

export interface DAGNodeCircle extends DAGNodeBase {
  type: 'circle'
  backgroundColor?: string
  borderColor?: string
  borderWidth?: number
  labelColor?: string
  labelFontSize?: number
}

export interface DAGNodeRect extends DAGNodeBase {
  type: 'rect'
  backgroundColor?: string
  borderRadius?: number
  labelColor?: string
  labelFontSize?: number
  image?: string
  imageWidth?: number
  imageHeight?: number
  bottomText?: string
}

export interface DAGNodeDouble extends DAGNodeBase {
  type: 'double'
  backgroundColor?: string
  borderRadius?: number
  labelColor?: string
  labelFontSize?: number
  images?: [string, string]
  bottomTexts?: [string, string]
}

export type DAGNode = DAGNodeCircle | DAGNodeRect | DAGNodeDouble

export interface DAGEdge {
  id: string
  source: string
  target: string
  sourceX: number
  sourceY: number
  targetX: number
  targetY: number
  controlPoints?: { x: number; y: number }[]
  label?: string
  strokeColor?: string
  strokeWidth?: number
  arrowType?: 'block' | 'circle' | 'none'
}

export interface DAGGraph {
  nodes: Map<string, DAGNode>
  edges: Map<string, DAGEdge>
  width: number
  height: number
}

export type NodeType = 'circle' | 'rect' | 'double'
export type ArrowType = 'block' | 'circle' | 'none'

export interface CreateNodeOptions {
  id?: string
  label: string
  type?: NodeType
  x?: number
  y?: number
  width?: number
  height?: number
  backgroundColor?: string
  borderColor?: string
  borderWidth?: number
  borderRadius?: number
  labelColor?: string
  labelFontSize?: number
  image?: string
  imageWidth?: number
  imageHeight?: number
  bottomText?: string
}

export interface CreateEdgeOptions {
  id?: string
  source: string
  target: string
  label?: string
  strokeColor?: string
  strokeWidth?: number
  arrowType?: ArrowType
}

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

export interface ImageExportConfig {
  format: 'png' | 'svg' | 'jpeg'
  quality?: number
  backgroundColor?: string
  padding?: number
}
