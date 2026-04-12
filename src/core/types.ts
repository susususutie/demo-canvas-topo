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

export type PolyhedronType = 'octahedron' | 'dodecahedron' | 'icosahedron' | 'tetrahedron'

export interface DAGNodeCube extends DAGNodeBase {
  type: 'cube'
  depth?: number
  backgroundColor?: string
  borderColor?: string
  borderWidth?: number
  labelColor?: string
  labelFontSize?: number
  rotationX?: number
  rotationY?: number
  rotationZ?: number
  materialType?: 'solid' | 'wireframe' | 'glass'
}

export interface DAGNodeCylinder extends DAGNodeBase {
  type: 'cylinder'
  depth?: number
  radiusTop?: number
  radiusBottom?: number
  backgroundColor?: string
  borderColor?: string
  borderWidth?: number
  labelColor?: string
  labelFontSize?: number
  rotationX?: number
  rotationY?: number
  rotationZ?: number
  materialType?: 'solid' | 'wireframe' | 'glass'
}

export interface DAGNodeSphere extends DAGNodeBase {
  type: 'sphere'
  radius?: number
  backgroundColor?: string
  borderColor?: string
  borderWidth?: number
  labelColor?: string
  labelFontSize?: number
  rotationX?: number
  rotationY?: number
  rotationZ?: number
  materialType?: 'solid' | 'wireframe' | 'glass'
  segments?: number
}

export interface DAGNodePolyhedron extends DAGNodeBase {
  type: 'polyhedron'
  polyhedronType: PolyhedronType
  radius?: number
  backgroundColor?: string
  borderColor?: string
  borderWidth?: number
  labelColor?: string
  labelFontSize?: number
  rotationX?: number
  rotationY?: number
  rotationZ?: number
  materialType?: 'solid' | 'wireframe' | 'glass'
}

export interface DAGNodeCard {
  type: 'card'
  id: string
  x: number
  y: number
  width: number
  height: number
  label?: string

  // Internal state for button interactions
  _buttonBounds?: ButtonBounds[]
  _hoveredButtonId?: string | null

  // Header configuration
  headerHeight?: number
  headerColor?: string
  headerText?: string
  headerTextColor?: string
  headerFontSize?: number

  // Body configuration
  backgroundColor?: string
  borderColor?: string
  borderWidth?: number
  borderRadius?: number

  // Content
  title?: string
  titleColor?: string
  titleFontSize?: number
  titleFontWeight?: 'normal' | 'bold'
  description?: string
  descriptionColor?: string
  descriptionFontSize?: number
  descriptionMaxLines?: number

  // Image/Icon
  icon?: string
  iconSize?: number
  iconPosition?: 'left' | 'right'
  image?: string
  imageWidth?: number
  imageHeight?: number
  imageBorderRadius?: number

  // Status and badges
  badge?: string
  badgeColor?: string
  badgeBackgroundColor?: string
  badgePosition?: 'header-left' | 'header-right' | 'top-left' | 'top-right'
  status?: 'success' | 'warning' | 'error' | 'info' | 'default'
  statusColor?: string
  statusText?: string

  // Footer
  footerText?: string
  footerColor?: string
  footerBackgroundColor?: string
  footerHeight?: number

  // Interactive elements - Buttons
  buttons?: CardButton[]

  // Advanced styling
  gradient?: {
    start: string
    end: string
    angle?: number
  }
  headerGradient?: {
    start: string
    end: string
    angle?: number
  }
  shadow?: boolean
  shadowColor?: string
  shadowBlur?: number
  shadowOffsetX?: number
  shadowOffsetY?: number

  // Hover states
  hoverBackgroundColor?: string
  hoverBorderColor?: string
  hoverShadowBlur?: number

  // Labels (bottom)
  labelColor?: string
  labelFontSize?: number
}

export interface CardButton {
  id: string
  text: string
  backgroundColor?: string
  hoverBackgroundColor?: string
  textColor?: string
  hoverTextColor?: string
  borderColor?: string
  borderRadius?: number
  paddingX?: number
  paddingY?: number
  fontSize?: number
  fontWeight?: 'normal' | 'bold'
  position?: 'left' | 'right' | 'center'
  marginTop?: number
  disabled?: boolean
}

export interface ButtonBounds {
  id: string
  text: string
  x: number
  y: number
  width: number
  height: number
}

export type DAGNode = DAGNodeCircle | DAGNodeRect | DAGNodeDouble | DAGNodeCube | DAGNodeCylinder | DAGNodeSphere | DAGNodePolyhedron | DAGNodeCard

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

export type NodeType = 'circle' | 'rect' | 'double' | 'cube' | 'cylinder' | 'sphere' | 'polyhedron' | 'card'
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
  depth?: number
  radius?: number
  radiusTop?: number
  radiusBottom?: number
  polyhedronType?: PolyhedronType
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
