/**
 * 整体流程图，由单个节点id或节点组(string[][])串联而成，暂不支持节点组后紧跟一个节点组的情况
 */
export type Flow = (string | string[][])[]

export type Diagram = {
  nodes: (RenderNode | RenderGroup)[]
  edges: RenderEdge[]
  width: number // 内容总宽
  height: number // 内容总高
  groupAlign: 'left' | 'right' | 'justify'
  // features:
  // direction: 'vertical' | 'horizontal'
}

/**
 * 多条 RenderRow 并联而成，自身宽度不能小于 RenderRow 的最大宽度，自身高度不能小于 RenderRow 的总高度
 * RenderRow 必须大于等于2条
 * 对齐方式示例(用不同数量字符表示节点宽度)：
 * - left: 左对齐
 *  aa - b - c
 *  d - eeee
 * - right: 右对齐
 *  aa - b - c
 *    d - eeee
 * - justify: 两端对齐
 *  aa - b - c
 *  d  -  eeee
 */
export type RenderGroup = RenderNodeBase & {
  type: 'group'
  rows: RenderRow[]
}

/**
 * 简单流程图，由不同类型的单个节点垂直居中串连而成，自身宽度不能小于节点总宽度，自身高度不能小于节点最大高度
 */
export type RenderRow = {
  type: 'row'
  width: number
  height: number
  marginTop: number
  marginRight: number
  marginBottom: number
  marginLeft: number
  left: number
  top: number
  nodes: RenderNode[]
}

/**
 * 单个节点，有宽高，有类型，有唯一id
 * margin 为节点布局时的外间距，类似css的margin，可以合并，但不能为负数
 */
export type RenderNode = RenderNodeCircle | RenderNodeRect | RenderNodeDouble

export type RenderNodeBase = {
  id: string
  width: number
  height: number
  marginTop: number
  marginRight: number
  marginBottom: number
  marginLeft: number
  left: number
  top: number
}

export type RenderNodeCircle = RenderNodeBase & {
  type: 'node-circle'
  // 标签文本
  label: string
  labelColor?: string
  labelFontSize?: number
  labelFontFamily?: string
  // 节点包围框的背景色
  backgroundColor?: string
  // 节点包围框的边框色
  borderColor?: string
  // 节点包围框的边框宽度
  borderWidth?: number
}

export type RenderNodeRect = RenderNodeBase & {
  type: 'node-rect'
  // 标签文本
  label: string
  labelHeight?: number
  labelColor?: string
  labelBgColor?: string
  labelFontSize?: number
  labelFontFamily?: string
  // 节点包围框的背景色
  backgroundColor?: string
  // 节点包围框的圆角
  borderRadius?: number
  // 居中图片
  image: string
  imageWidth?: number
  imageHeight?: number
  // 底部文本
  bottomText: string
  // 底部文本与节点包围框的间距
  bottomTextMarginTop?: number
  // 底部文本高度
  bottomTextHeight?: number
  // 底部文本颜色
  bottomTextColor?: string
  // 底部文本字体大小
  bottomTextFontSize?: number
  // 底部文本字体
  bottomTextFontFamily?: string
}

export type RenderNodeDouble = RenderNodeBase & {
  type: 'node-double'
  // 标签文本
  label: string
  labelHeight?: number
  labelColor?: string
  labelBgColor?: string
  labelFontSize?: number
  labelFontFamily?: string
  // 节点包围框的背景色
  backgroundColor?: string
  // 节点包围框的圆角
  borderRadius?: number
  // 居中图片
  image: [string, string]
  imageWidth?: number
  imageHeight?: number
  // 底部文本
  bottomText: [string] | [string, string]
  // 底部文本与节点包围框的间距
  bottomTextMarginTop?: number
  // 底部文本高度
  bottomTextHeight?: number
  // 底部文本颜色
  bottomTextColor?: string
  // 底部文本字体大小
  bottomTextFontSize?: number
  // 底部文本字体
  bottomTextFontFamily?: string
}

export const enum EdgeArrowType {
  BLOCK = 'block',
  CIRCLE = 'circle',
}

export type EdgeLinkStyle = {
  // 线
  color?: string
  lineWidth?: number
  // 按钮
  showButton?: boolean
  buttonSize?: number | [number, number]
  buttonColor?: string
  // 箭头
  showArrow?: boolean
  arrowType?: EdgeArrowType
  arrowSize?: number | [number, number]
  arrowColor?: string
}
export type EdgeLinkPoint = {
  sourceX: number
  sourceY: number
  targetX: number
  targetY: number
}
export type EdgeLink = { source: string; target: string } & EdgeLinkPoint & EdgeLinkStyle
export type RenderEdge = {
  id: string
  type: RenderEdgeType
  // edge 中可能有多条线，每条线有起止点，起止点有id，x，y坐标
  // 起止点可以有多个，也可以只有一个，不同类型的 edge 有不同的起止点数量，比如 ONE_ONE 类型有一个起点和一个终点，ONE_N 类型有一个起点和多个终点，N_ONE 类型有多个起点和一个终点
  // 不同起止点的连线有不同的连线样式，比如颜色，线宽，是否显示箭头，箭头大小，箭头颜色
  links: EdgeLink[]
}

export const enum RenderEdgeType {
  ONE_ONE = '1-1',
  ONE_N = '1-n',
  N_ONE = 'n-1',
}

export const isRenderNode = (value: unknown): value is RenderNode => {
  return (
    value !== null &&
    typeof value === 'object' &&
    (['node-circle', 'node-rect', 'node-double'] as const).includes((value as RenderNode).type)
  )
}

export const isRenderRow = (value: unknown): value is RenderRow => {
  return value !== null && typeof value === 'object' && (value as RenderRow).type === 'row'
}

export const isRenderGroup = (value: unknown): value is RenderGroup => {
  return value !== null && typeof value === 'object' && (value as RenderGroup).type === 'group'
}

export const isRenderEdge = (value: unknown): value is RenderEdge => {
  return value !== null && typeof value === 'object' && ['1-1', '1-n', 'n-1'].includes((value as RenderEdge).type)
}
