import {
  Diagram,
  EdgeLinkPoint,
  isRenderGroup,
  isRenderNode,
  RenderEdge,
  RenderEdgeType,
  RenderGroup,
  RenderNode,
  RenderRow,
} from './type'

function getSourceConnectPoint(node: RenderNode): Pick<EdgeLinkPoint, 'sourceX' | 'sourceY'> {
  return { sourceX: node.left + node.width, sourceY: node.top + node.height / 2 }
}

function getTargetConnectPoint(node: RenderNode): Pick<EdgeLinkPoint, 'targetX' | 'targetY'> {
  return { targetX: node.left, targetY: node.top + node.height / 2 }
}

function computeEdges(nodes: (RenderNode | RenderGroup)[]): RenderEdge[] {
  const edges: RenderEdge[] = []
  for (let index = 0; index < nodes.length; index++) {
    const item = nodes[index]
    const nextItem = index === nodes.length - 1 ? null : nodes[index + 1]

    if (isRenderNode(item) && isRenderNode(nextItem)) {
      const sourcePoint = getSourceConnectPoint(item)
      const targetPoint = getTargetConnectPoint(nextItem)
      edges.push({
        type: RenderEdgeType.ONE_ONE,
        id: `${item.id}-${nextItem.id}`,
        links: [
          {
            source: item.id,
            target: nextItem.id,
            ...sourcePoint,
            ...targetPoint,
          },
        ],
      })
    }

    if (isRenderNode(item) && isRenderGroup(nextItem)) {
      const targetIds = nextItem.rows.map(row => row.nodes[0].id)
      edges.push({
        type: RenderEdgeType.ONE_N,
        id: `${item.id}-${targetIds.join(',')}`,
        links: nextItem.rows.map(row => {
          const rowFirstNode = row.nodes[0]
          const sourcePoint = getSourceConnectPoint(item)
          const targetPoint = getTargetConnectPoint(rowFirstNode)
          targetPoint.targetX += nextItem.left + row.left
          targetPoint.targetY += nextItem.top + row.top
          return {
            source: item.id,
            target: rowFirstNode.id,
            ...sourcePoint,
            ...targetPoint,
          }
        }),
      })

      nextItem.rows.forEach(row => {
        row.nodes.forEach((node, idx, arr) => {
          if (idx !== 0) {
            const prevNode = arr[idx - 1]
            const sourcePoint = getSourceConnectPoint(prevNode)
            const targetPoint = getTargetConnectPoint(node)

            sourcePoint.sourceX += nextItem.left + row.left
            sourcePoint.sourceY += nextItem.top + row.top
            targetPoint.targetX += nextItem.left + row.left
            targetPoint.targetY += nextItem.top + row.top

            edges.push({
              type: RenderEdgeType.ONE_ONE,
              id: `${prevNode.id}-${node.id}`,
              links: [
                {
                  source: prevNode.id,
                  target: node.id,
                  ...sourcePoint,
                  ...targetPoint,
                },
              ],
            })
          }
        })
      })
    }

    if (isRenderGroup(item) && isRenderNode(nextItem)) {
      const sourceIds = item.rows.map(row => row.nodes[row.nodes.length - 1].id)
      edges.push({
        type: RenderEdgeType.N_ONE,
        id: `${sourceIds.join(',')}-${nextItem.id}`,
        links: item.rows.map(row => {
          const rowFirstNode = row.nodes[row.nodes.length - 1]
          const sourcePoint = getSourceConnectPoint(rowFirstNode)
          sourcePoint.sourceX += item.left + row.left
          sourcePoint.sourceY += item.top + row.top
          const targetPoint = getTargetConnectPoint(nextItem)
          return {
            source: rowFirstNode.id,
            target: nextItem.id,
            ...sourcePoint,
            ...targetPoint,
          }
        }),
      })
    }
  }

  return edges
}

/**
 * 基于流程图各节点尺寸、间距配置，计算整体流程图的显示布局
 */
export default function layoutDiagram(
  originNodes: (RenderNode | RenderGroup)[],
  groupAlign: 'left' | 'right' | 'justify' = 'left'
): Diagram {
  // 从内到外，先计算 sFlow 的布局 SFlowLayout
  // 再根据 cFlow 的对齐计算 CFlowLayout 尺寸，以及更新子 SFlowLayout 的定位
  // 最终计算整体布局
  const nodes: (RenderNode | RenderGroup)[] = []
  let totalHeight = 0
  let totalWidth = 0
  for (let i = 0; i < originNodes.length; i++) {
    const item = originNodes[i]

    // 更新位置，考虑margin合并
    if (i !== 0) {
      const prevNode = nodes[i - 1]
      totalWidth += Math.max(prevNode.marginRight, item.marginLeft)
    }

    let renderCurrent: RenderNode | RenderGroup
    if (isRenderNode(item)) {
      renderCurrent = { ...item }
    } else {
      renderCurrent = layoutRenderGroup(item, groupAlign)
    }
    renderCurrent.left = totalWidth
    renderCurrent.top = 0
    nodes.push(renderCurrent)

    totalWidth += renderCurrent.width
    totalHeight = Math.max(totalHeight, renderCurrent.height)
  }

  // 计算出 totalHeight 后，将链路所有节点整体垂直移动，使其居中对齐
  const centerY = totalHeight / 2
  nodes.forEach(item => {
    item.top = centerY - item.height / 2
  })

  const edges = computeEdges(nodes)

  return { nodes, edges, width: totalWidth, height: totalHeight, groupAlign }
}

/**
 * 计算 renderGroup 的布局
 */
function layoutRenderGroup(renderGroup: RenderGroup, groupAlign: 'left' | 'right' | 'justify'): RenderGroup {
  const rows = renderGroup.rows
  const renderRows: RenderRow[] = []
  // 计算每个 renderRow 的布局
  let currentY = 0
  for (let i = 0; i < rows.length; i++) {
    const renderRow = layoutRenderRow(rows[i])

    // 计算对齐方式的X偏移
    let sFlowX = 0
    if (groupAlign === 'left') {
      sFlowX = 0
    } else if (groupAlign === 'right') {
      sFlowX = renderGroup.width - renderRow.width
    } else if (groupAlign === 'justify') {
      // FIXME
      // 对于justify对齐，需要特殊处理第一个和最后一个SFlow
      if (i === 0) {
        sFlowX = renderRow.marginLeft
      } else if (i === rows.length - 1) {
        sFlowX = renderGroup.width - renderRow.width - renderRow.marginRight
      } else {
        // 中间的SFlow居中
        sFlowX = (renderGroup.width - renderRow.width) / 2
      }
    }

    // 计算SFlow的垂直位置，考虑margin的影响
    renderRow.left = sFlowX
    renderRow.top = currentY
    renderRows.push(renderRow)

    // 更新Y位置，考虑margin合并
    if (i < rows.length - 1) {
      const nextSFlow = rows[i + 1]
      // 使用SFlow的marginBottom和下一个SFlow的marginTop的最大值
      currentY += renderRow.height + Math.max(renderRow.marginBottom, nextSFlow.marginTop)
    } else {
      currentY += renderRow.height
    }
  }

  const height = currentY
  const width = Math.max(...renderRows.map(row => row.width))
  const marginTop = renderRows[0].marginTop
  const marginBottom = renderRows[renderRows.length - 1].marginBottom
  // 不同对齐方式，左右 margin 计算方式不同
  let marginLeft = 0
  let marginRight = 0
  if (groupAlign === 'left') {
    marginLeft = Math.max(...renderRows.map(row => row.marginLeft))
    marginRight = Math.max(...renderRows.map(row => row.width + row.marginRight)) - width
  } else if (groupAlign === 'right') {
    marginRight = Math.max(...renderRows.map(row => row.marginRight))
    marginLeft = Math.max(...renderRows.map(row => row.width + row.marginLeft)) - width
  } else if (groupAlign === 'justify') {
    marginLeft = Math.max(...renderRows.map(row => row.marginLeft))
    marginRight = width - Math.max(...renderRows.map(row => row.marginRight))
  }

  return {
    ...renderGroup,
    top: 0,
    left: 0,
    width,
    height,
    marginTop,
    marginBottom,
    marginLeft,
    marginRight,
    rows: renderRows,
  }
}

/**
 * 将 top, left 设为 0，调整节点位置，使其垂直居中对齐，并计算整体宽度、高度、左右 margin 等
 * 整体布局的定位会在后续的布局算法中计算
 */
function layoutRenderRow(row: RenderRow): RenderRow {
  const maxNodeHeight = Math.max(...row.nodes.map(n => n.height))
  const centerY = maxNodeHeight / 2

  let totalWidth = 0
  const nodes: RenderNode[] = []
  for (let i = 0; i < row.nodes.length; i++) {
    const node = row.nodes[i]

    // 第一个节点不需要考虑前一个节点的右margin
    if (i > 0) {
      const prevNode = nodes[i - 1]
      totalWidth += Math.max(prevNode.marginRight, node.marginLeft)
    }

    // 垂直居中对齐，考虑margin的影响
    const top = centerY - node.height / 2

    nodes.push({ ...node, left: totalWidth, top: top })

    totalWidth += node.width
  }

  // 节点中心水平对齐后，整体高度即为节点最大高度
  const maxTopHalfHeight = Math.max(...nodes.map(node => node.marginTop + node.height / 2))
  const maxBottomHalfHeight = Math.max(...nodes.map(node => node.marginBottom + node.height / 2))
  const marginTop = maxTopHalfHeight - maxNodeHeight / 2
  const marginBottom = maxBottomHalfHeight - maxNodeHeight / 2

  return {
    type: 'row',
    nodes,
    width: totalWidth,
    height: maxNodeHeight,
    // 左右 margin 即为第一个节点左 margin 和最后一个节点右 margin
    marginLeft: nodes[0].marginLeft,
    marginRight: nodes[nodes.length - 1].marginRight,
    marginTop,
    marginBottom,
    left: 0,
    top: 0,
  }
}
