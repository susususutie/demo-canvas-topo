import { RenderGroup, RenderNode, Flow, Diagram, RenderRow } from './type'
import layoutDiagram from './layoutDiagram'
import bizToRenderNode from './bizToRenderNode'

/**
 * 根据流程图和业务数据构建 Diagram 对象
 */
export default function buildDiagram(
  flow: Flow,
  data: any,
  groupAlign: 'left' | 'right' | 'justify' = 'left'
): Diagram {
  const nodes: (RenderNode | RenderGroup)[] = []

  for (let i = 0; i < flow.length; i++) {
    const item = flow[i]
    if (Array.isArray(item)) {
      const rows: RenderRow[] = item.map(row => {
        const renderNodes = row.map(node => bizToRenderNode(node, data))
        return {
          type: 'row',
          nodes: renderNodes,
          width: 0,
          height: 0,
          marginTop: 0,
          marginRight: 0,
          marginBottom: 0,
          marginLeft: 0,
          left: 0,
          top: 0,
        }
      })
      nodes.push({
        type: 'group',
        rows,
        width: 0,
        height: 0,
        marginTop: 0,
        marginRight: 0,
        marginBottom: 0,
        marginLeft: 0,
        left: 0,
        top: 0,
      })
    } else {
      const node = bizToRenderNode(item, data)
      nodes.push(node)
    }
  }

  const diagram = layoutDiagram(nodes, groupAlign)
  return diagram
}
