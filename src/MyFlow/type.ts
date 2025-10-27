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
export type RenderGroup = {
  type: 'group'
  width: number
  height: number
  marginTop: number
  marginRight: number
  marginBottom: number
  marginLeft: number
  left: number
  top: number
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
export type RenderNode = RenderNodeCircle | RenderNodeRect

export type RenderNodeCircle = {
  id: string
  type: 'node-circle'
  width: number
  height: number
  marginTop: number
  marginRight: number
  marginBottom: number
  marginLeft: number
  left: number
  top: number
  // 标签文本
  label?: string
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

export type RenderNodeRect = {
  id: string
  type: 'node-rect'
  width: number
  height: number
  marginTop: number
  marginRight: number
  marginBottom: number
  marginLeft: number
  left: number
  top: number
  // 标签文本
  label?: string
  labelHeight: number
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
  imageWidth: number
  imageHeight: number
  // 底部文本
  bottomText?: string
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

export type RenderEdge = RenderEdge11 | RenderEdge1N | RenderEdgeN1

export type RenderEdge11 = {
  type: '1-1'
  id: string
  source: { id: string; x: number; y: number }
  target: { id: string; x: number; y: number }
}

export type RenderEdge1N = {
  type: '1-n'
  id: string
  source: { id: string; x: number; y: number }
  targets: { id: string; x: number; y: number }[]
}

export type RenderEdgeN1 = {
  type: 'n-1'
  id: string
  sources: { id: string; x: number; y: number }[]
  target: { id: string; x: number; y: number }
}

export const isRenderNode = (value: unknown): value is RenderNode => {
  return (
    value !== null &&
    typeof value === 'object' &&
    (['node-circle', 'node-rect'] as const).includes((value as RenderNode).type)
  )
}

export const isRenderRow = (value: unknown): value is RenderRow => {
  return value !== null && typeof value === 'object' && (value as RenderRow).type === 'row'
}

export const isRenderGroup = (value: unknown): value is RenderGroup => {
  return value !== null && typeof value === 'object' && (value as RenderGroup).type === 'group'
}

export const isRenderEdge = (value: unknown): value is RenderEdge => {
  return (
    value !== null && typeof value === 'object' && (['1-1', '1-n', 'n-1'] as const).includes((value as RenderEdge).type)
  )
}
