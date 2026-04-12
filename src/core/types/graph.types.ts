import type { DAGNode } from './node.types'
import type { DAGEdge } from './edge.types'

export interface DAGGraph {
  nodes: Map<string, DAGNode>
  edges: Map<string, DAGEdge>
  width: number
  height: number
}

export interface CreateNodeOptions {
  id?: string
  label: string
  type?: 'circle' | 'rect' | 'double' | 'cube' | 'cylinder' | 'sphere' | 'polyhedron' | 'card'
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
  depth?: number
  radius?: number
  radiusTop?: number
  radiusBottom?: number
  polyhedronType?: 'octahedron' | 'dodecahedron' | 'icosahedron' | 'tetrahedron'
  rotationX?: number
  rotationY?: number
  rotationZ?: number
  materialType?: 'solid' | 'wireframe' | 'glass'
  segments?: number
}

export interface CreateEdgeOptions {
  id?: string
  source: string
  target: string
  label?: string
  strokeColor?: string
  strokeWidth?: number
  arrowType?: 'block' | 'circle' | 'none'
}
