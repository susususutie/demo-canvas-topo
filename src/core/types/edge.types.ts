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

export type ArrowType = 'block' | 'circle' | 'none'
