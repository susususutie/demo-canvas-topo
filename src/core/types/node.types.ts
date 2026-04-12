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
  loading?: boolean
}

export interface ButtonBounds {
  id: string
  text: string
  x: number
  y: number
  width: number
  height: number
}

export interface DAGNodeCard {
  type: 'card'
  id: string
  x: number
  y: number
  width: number
  height?: number
  label?: string

  _buttonBounds?: ButtonBounds[]
  _hoveredButtonId?: string | null

  headerHeight?: number
  headerColor?: string
  headerText?: string
  headerTextColor?: string
  headerFontSize?: number

  backgroundColor?: string
  borderColor?: string
  borderWidth?: number
  borderRadius?: number

  title?: string
  titleColor?: string
  titleFontSize?: number
  titleFontWeight?: 'normal' | 'bold'
  description?: string
  descriptionColor?: string
  descriptionFontSize?: number
  descriptionMaxLines?: number

  icon?: string
  iconSize?: number
  iconPosition?: 'left' | 'right'
  image?: string
  imageWidth?: number
  imageHeight?: number
  imageBorderRadius?: number

  avatar?: string
  avatarSize?: number
  avatarPosition?: 'header-left' | 'header-right'

  badge?: string
  badgeColor?: string
  badgeBackgroundColor?: string
  badgePosition?: 'header-left' | 'header-right' | 'top-left' | 'top-right'
  status?: 'success' | 'warning' | 'error' | 'info' | 'default'
  statusColor?: string
  statusText?: string

  footerText?: string
  footerColor?: string
  footerBackgroundColor?: string
  footerHeight?: number

  buttons?: CardButton[]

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

  hoverBackgroundColor?: string
  hoverBorderColor?: string
  hoverShadowBlur?: number

  labelColor?: string
  labelFontSize?: number
}

export type DAGNode = DAGNodeCircle | DAGNodeRect | DAGNodeDouble | DAGNodeCube | DAGNodeCylinder | DAGNodeSphere | DAGNodePolyhedron | DAGNodeCard

export type NodeType = 'circle' | 'rect' | 'double' | 'cube' | 'cylinder' | 'sphere' | 'polyhedron' | 'card'
