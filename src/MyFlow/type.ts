/**
 * 单个节点，有宽高，有类型，有唯一id
 * margin 为节点布局时的外间距，类似css的margin，可以合并，但不能为负数
 */
export type FlowNode = {
  id: string
  type: 'node'
  shape: 'type1' | 'type2' | 'type3'
  width: number
  height: number
  marginTop: number
  marginRight: number
  marginBottom: number
  marginLeft: number
}

export type FlowNodeLayout = FlowNode & {
  left: number
  top: number
}

/**
 * 简单流程图，由不同类型的单个节点垂直居中串连而成，自身宽度不能小于节点总宽度，自身高度不能小于节点最大高度
 */
export type SFlow = {
  type: 'sFlow'
  nodes: FlowNode[]
  width: number
  height: number
  marginTop: number
  marginRight: number
  marginBottom: number
  marginLeft: number
}

export type SFlowLayout = Omit<SFlow, 'nodes'> & {
  left: number
  top: number
  nodes: FlowNodeLayout[]
}

/**
 * 多条简单流程图并联而成，自身宽度不能小于 sFlow 的最大宽度，自身高度不能小于 sFlow 的总高度
 * SFlow 必须大于等于2条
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
export type CFlow = {
  type: 'cFlow'
  align: 'left' | 'right' | 'justify'
  sFlows: SFlow[]
  width: number
  height: number
  marginTop: number
  marginRight: number
  marginBottom: number
  marginLeft: number
}

export type CFlowLayout = Omit<CFlow, 'sFlows'> & {
  left: number
  top: number
  sFlows: SFlowLayout[]
}

/**
 * 整体流程图，由单个节点或 CFlow 串联而成，暂不支持 CFlow 后紧跟一个 CFlow 的情况
 */
export type Flow = (FlowNode | CFlow)[]

export type FlowLayout = {
  nodes: (FlowNodeLayout | CFlowLayout)[]
  width: number
  height: number
}

export type Edge11 = {
  type: '1-1'
  id: string
  source: { id: string; x: number; y: number }
  target: { id: string; x: number; y: number }
}
export type Edge1N = {
  type: '1-n'
  id: string
  source: { id: string; x: number; y: number }
  targets: { id: string; x: number; y: number }[]
}
export type EdgeN1 = {
  type: 'n-1'
  id: string
  sources: { id: string; x: number; y: number }[]
  target: { id: string; x: number; y: number }
}
export type EdgeLayout = (Edge11 | Edge1N | EdgeN1)[]

export const isFlowNode = (value: unknown): value is FlowNode => {
  return value !== null && typeof value === 'object' && (value as FlowNode).type === 'node'
}

export const isFlowNodeLayout = (value: unknown): value is FlowNodeLayout => {
  return isFlowNode(value) && 'left' in value && 'top' in value
}

export const isSFlow = (value: unknown): value is SFlow => {
  return value !== null && typeof value === 'object' && (value as SFlow).type === 'sFlow'
}

export const isSFlowLayout = (value: unknown): value is SFlowLayout => {
  return isSFlow(value) && 'left' in value && 'top' in value
}

export const isCFlow = (value: unknown): value is CFlow => {
  return value !== null && typeof value === 'object' && (value as CFlow).type === 'cFlow'
}

export const isCFlowLayout = (value: unknown): value is CFlowLayout => {
  return isCFlow(value) && 'left' in value && 'top' in value
}

export const isEdge11 = (value: unknown): value is Edge11 => {
  return value !== null && typeof value === 'object' && (value as Edge11).type === '1-1'
}

export const isEdge1N = (value: unknown): value is Edge1N => {
  return value !== null && typeof value === 'object' && (value as Edge1N).type === '1-n'
}

export const isEdgeN1 = (value: unknown): value is EdgeN1 => {
  return value !== null && typeof value === 'object' && (value as EdgeN1).type === 'n-1'
}
