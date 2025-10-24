import { FlowLayout, EdgeLayout, isFlowNodeLayout, isCFlowLayout, FlowNodeLayout, Edge11 } from './type'

function getNodeRightConnectPoint(node: FlowNodeLayout): { x: number; y: number } {
  return { x: node.left + node.width, y: node.top + node.height / 2 }
}

function getNodeLeftConnectPoint(node: FlowNodeLayout): { x: number; y: number } {
  return { x: node.left, y: node.top + node.height / 2 }
}

export default function computeEdgeLayout(flowLayout: FlowLayout): EdgeLayout {
  // 1.
  const edges: EdgeLayout = []
  for (let index = 0; index < flowLayout.nodes.length; index++) {
    const item = flowLayout.nodes[index]
    const nextItem = index === flowLayout.nodes.length - 1 ? null : flowLayout.nodes[index + 1]

    if (isFlowNodeLayout(item) && isFlowNodeLayout(nextItem)) {
      edges.push({
        type: '1-1',
        id: `${item.id}-${nextItem.id}`,
        source: { id: item.id, ...getNodeRightConnectPoint(item) },
        target: { id: item.id, ...getNodeLeftConnectPoint(nextItem) },
      })
    }

    if (isFlowNodeLayout(item) && isCFlowLayout(nextItem)) {
      const targetIds = nextItem.sFlows.map(row => row.nodes[0].id)
      edges.push({
        type: '1-n',
        id: `${item.id}-${targetIds.join(',')}`,
        source: { id: item.id, ...getNodeRightConnectPoint(item) },
        targets: nextItem.sFlows.map(row => {
          const rowFirstNode = row.nodes[0]
          const target = { id: rowFirstNode.id, ...getNodeLeftConnectPoint(rowFirstNode) }
          target.x += nextItem.left + row.left
          target.y += nextItem.top + row.top
          return target
        }),
      })

      nextItem.sFlows.forEach(row => {
        row.nodes.forEach((node, idx, arr) => {
          if (idx !== 0) {
            const prevNode = arr[idx - 1]
            const edge: Edge11 = {
              type: '1-1',
              id: `${prevNode.id}-${node.id}`,
              source: { id: prevNode.id, ...getNodeRightConnectPoint(prevNode) },
              target: { id: prevNode.id, ...getNodeLeftConnectPoint(node) },
            }
            edge.source.x += nextItem.left + row.left
            edge.source.y += nextItem.top + row.top
            edge.target.x += nextItem.left + row.left
            edge.target.y += nextItem.top + row.top
            edges.push(edge)
          }
        })
      })
    }

    if (isCFlowLayout(item) && isFlowNodeLayout(nextItem)) {
      const sourceIds = item.sFlows.map(row => row.nodes[row.nodes.length - 1].id)
      edges.push({
        type: 'n-1',
        id: `${sourceIds.join(',')}-${nextItem.id}`,
        sources: item.sFlows.map(row => {
          const rowFirstNode = row.nodes[row.nodes.length - 1]
          const target = { id: rowFirstNode.id, ...getNodeRightConnectPoint(rowFirstNode) }
          target.x += item.left + row.left
          target.y += item.top + row.top
          return target
        }),
        target: { id: nextItem.id, ...getNodeLeftConnectPoint(nextItem) },
      })
    }
  }

  return edges
}
