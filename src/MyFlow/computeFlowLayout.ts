import {
  Flow,
  FlowLayout,
  isCFlow,
  isFlowNode,
  CFlow,
  FlowNodeLayout,
  CFlowLayout,
  SFlowLayout,
  FlowNode,
  SFlow,
} from './type'

/**
 * 计算 SFlow 的布局
 */
function computeSFlowLayout(sFlow: SFlow): SFlowLayout {
  const maxNodeHeight = Math.max(...sFlow.nodes.map(n => n.height))
  const centerY = maxNodeHeight / 2

  let currentLeft = 0 // 相对于SFlow的X位置
  const nodes: FlowNodeLayout[] = []
  // 计算每个节点的位置（相对于SFlow）
  for (let i = 0; i < sFlow.nodes.length; i++) {
    const node = sFlow.nodes[i]

    // 第一个节点不需要考虑前一个节点的右margin
    if (i > 0) {
      const prevNode = sFlow.nodes[i - 1]
      currentLeft += Math.max(prevNode.marginRight, node.marginLeft)
    }

    // 垂直居中对齐，考虑margin的影响
    const top = centerY - node.height / 2

    nodes.push({
      ...node,
      left: currentLeft,
      top: top,
    })

    currentLeft += node.width
  }

  return {
    ...sFlow,
    nodes,
    left: 0,
    top: 0,
  }
}

/**
 * 计算 CFlow 的布局
 */
function computeCFlowLayout(cFlow: CFlow): CFlowLayout {
  const sFlowLayouts: SFlowLayout[] = []
  // 计算每个SFlow的布局
  let currentY = 0
  for (let i = 0; i < cFlow.sFlows.length; i++) {
    const sFlow = cFlow.sFlows[i]

    // 计算对齐方式的X偏移
    let sFlowX = 0
    if (cFlow.align === 'left') {
      sFlowX = 0
    } else if (cFlow.align === 'right') {
      sFlowX = cFlow.width - sFlow.width
    } else if (cFlow.align === 'justify') {
      // FIXME
      // 对于justify对齐，需要特殊处理第一个和最后一个SFlow
      if (i === 0) {
        sFlowX = sFlow.marginLeft
      } else if (i === cFlow.sFlows.length - 1) {
        sFlowX = cFlow.width - sFlow.width - sFlow.marginRight
      } else {
        // 中间的SFlow居中
        sFlowX = (cFlow.width - sFlow.width) / 2
      }
    }

    // 计算SFlow的垂直位置，考虑margin的影响
    const sFlowLayout = computeSFlowLayout(sFlow)
    sFlowLayout.left = sFlowX
    sFlowLayout.top = currentY
    sFlowLayouts.push(sFlowLayout)

    // 更新Y位置，考虑margin合并
    if (i < cFlow.sFlows.length - 1) {
      const nextSFlow = cFlow.sFlows[i + 1]
      // 使用SFlow的marginBottom和下一个SFlow的marginTop的最大值
      currentY += sFlow.height + Math.max(sFlow.marginBottom, nextSFlow.marginTop)
    } else {
      currentY += sFlow.height
    }
  }

  return {
    ...cFlow,
    top: 0,
    left: 0,
    sFlows: sFlowLayouts,
  }
}

/**
 * 基于流程图各节点尺寸、间距配置，计算整体流程图的显示布局
 */
export default function computeFlowLayout(flow: Flow): FlowLayout {
  const nodes: (FlowNodeLayout | CFlowLayout)[] = []
  let currentX = 0
  let maxWidth = 0
  let totalHeight = 0

  // 从内到外，先计算 sFlow 的布局 SFlowLayout
  // 再根据 cFlow 的对齐计算 CFlowLayout 尺寸，以及更新子 SFlowLayout 的定位
  // 最终计算整体布局

  for (let i = 0; i < flow.length; i++) {
    const item = flow[i]

    if (isFlowNode(item)) {
      // 处理单个节点
      const nodeLayout: FlowNodeLayout = {
        ...item,
        left: currentX,
        top: 0,
      }
      nodes.push(nodeLayout)

      // 更新位置，考虑margin合并
      if (i < flow.length - 1) {
        const nextItem = flow[i + 1]
        if (isFlowNode(nextItem)) {
          currentX += item.width + Math.max(item.marginRight, nextItem.marginLeft)
        } else {
          currentX += item.width + Math.max(item.marginRight, nextItem.marginLeft)
        }
      } else {
        currentX += item.width
      }

      totalHeight = Math.max(totalHeight, item.height)
    } else if (isCFlow(item)) {
      // 处理CFlow
      const cFlowLayout = computeCFlowLayout(item)
      cFlowLayout.left = currentX
      nodes.push(cFlowLayout)

      // 更新位置
      currentX += item.width
      if (i < flow.length - 1) {
        const nextItem = flow[i + 1]
        currentX += Math.max(item.marginRight, nextItem.marginLeft)
      }

      totalHeight = Math.max(totalHeight, item.height)
    }

    maxWidth = Math.max(maxWidth, currentX)
  }

  // 计算出 totalHeight 后，将链路所有节点整体垂直移动，使其居中对齐
  const centerY = totalHeight / 2
  nodes.forEach(item => {
    item.top = centerY - item.height / 2
  })

  return {
    nodes,
    width: maxWidth,
    height: totalHeight,
  }
}
