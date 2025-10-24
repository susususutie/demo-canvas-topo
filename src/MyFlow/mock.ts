import { FlowNode, SFlow, CFlow, Flow } from './type'

function createSize() {
  return Math.floor(Math.random() * 10) * 30 + 60
}
function createMargin() {
  return Math.floor(Math.random() * 10) * 10 + 10
}
function createFlowNode(cfg?: string | Partial<FlowNode>): FlowNode {
  const config = typeof cfg === 'string' ? { id: cfg } : cfg || {}
  const shape =
    config.shape || (['type1', 'type2', 'type3'][Math.floor(Math.random() * 3)] as 'type1' | 'type2' | 'type3')
  if (!config.id) {
    config.id = `${shape}_${Math.random().toString(36).substring(2, 15)}_${Date.now()}`
  }
  return {
    type: 'node',
    id: config.id,
    shape,
    width: createSize(),
    height: createSize(),
    marginTop: createMargin(),
    marginRight: createMargin(),
    marginBottom: createMargin(),
    marginLeft: createMargin(),
    ...config,
  }
}

export function createSFlow(nodes: FlowNode[]): SFlow | null {
  if (!nodes.length) return null
  // 计算宽度时，考虑左右 margin 的影响，第一个节点左 margin 不计入，最后一个节点右 margin 不计入
  // 且两个节点间的间距会合并，取两者最大值
  const width = nodes.reduce((acc, node, index) => {
    const rightMargin = index === nodes.length - 1 ? 0 : Math.max(node.marginRight, nodes[index + 1].marginLeft)
    return acc + node.width + rightMargin
  }, 0)
  // 节点中心水平对齐后，整体高度即为节点最大高度
  const height = Math.max(...nodes.map(node => node.height))
  const maxTopHalfHeight = Math.max(...nodes.map(node => node.marginTop + node.height / 2))
  const maxBottomHalfHeight = Math.max(...nodes.map(node => node.marginBottom + node.height / 2))
  const marginTop = maxTopHalfHeight - height / 2
  const marginBottom = maxBottomHalfHeight - height / 2

  return {
    type: 'sFlow',
    nodes,
    width,
    height,
    // 左右 margin 即为第一个节点左 margin 和最后一个节点右 margin
    marginLeft: nodes[0].marginLeft,
    marginRight: nodes[nodes.length - 1].marginRight,
    marginTop,
    marginBottom,
  }
}

function createCFlow(sFlows: SFlow[], align: 'left' | 'right' | 'justify' = 'left'): CFlow {
  const width = Math.max(...sFlows.map(sFlow => sFlow.width))
  // 计算高度时，取所有 sFlow 的高度和其上下 margin，上下相邻 sFlow 的 margin 会合并，取两者最大值
  const height = sFlows.reduce((acc, sFlow, index) => {
    const bottomMargin = index === sFlows.length - 1 ? 0 : Math.max(sFlow.marginBottom, sFlows[index + 1].marginTop)
    return acc + sFlow.height + bottomMargin
  }, 0)
  const marginTop = sFlows[0].marginTop
  const marginBottom = sFlows[sFlows.length - 1].marginBottom
  // 不同对齐方式，左右 margin 计算方式不同
  const finalAlign =
    align || (['left', 'right', 'justify'][Math.floor(Math.random() * 3)] as 'left' | 'right' | 'justify')
  let marginLeft = 0
  let marginRight = 0
  if (finalAlign === 'left') {
    marginLeft = Math.max(...sFlows.map(sFlow => sFlow.marginLeft))
    marginRight = Math.max(...sFlows.map(sFlow => sFlow.width + sFlow.marginRight)) - width
  } else if (finalAlign === 'right') {
    marginRight = Math.max(...sFlows.map(sFlow => sFlow.marginRight))
    marginLeft = Math.max(...sFlows.map(sFlow => sFlow.width + sFlow.marginLeft)) - width
  } else if (finalAlign === 'justify') {
    marginLeft = Math.max(...sFlows.map(sFlow => sFlow.marginLeft))
    marginRight = width - Math.max(...sFlows.map(sFlow => sFlow.marginRight))
  }

  return {
    type: 'cFlow',
    align: finalAlign,
    sFlows,
    width,
    height,
    marginTop,
    marginBottom,
    marginLeft,
    marginRight,
  }
}

/**
 * 通过形如 ['a', 'b', 'c'] 或['a', [['b', 'c'], 'd'], 'e'] 这样的数组，创建一个流程图
 */
export function createMockFlow(
  flow: (string | Partial<FlowNode> | string[][])[],
  align: 'left' | 'right' | 'justify' = 'left'
): Flow {
  return flow
    .map(item => {
      if (Array.isArray(item)) {
        if (item.length < 2) {
          return undefined
        }
        const sFlows = item.map(row => createSFlow(row.map(node => createFlowNode(node)))).filter(Boolean) as SFlow[]
        return createCFlow(sFlows, align)
      }
      return createFlowNode(item)
    })
    .filter(Boolean) as Flow
}
