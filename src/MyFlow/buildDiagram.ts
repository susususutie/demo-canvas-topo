import { RenderGroup, RenderNode, Flow, Diagram, RenderRow, RenderNodeBase } from './type'
import layoutDiagram from './layoutDiagram'
import bizToRenderNode from './bizToRenderNode'
import bizRenderEdge from './bizRenderEdge'

/**
 * 根据流程图和业务数据构建 Diagram 对象
 */
export default function buildDiagram(
  flow: Flow,
  data: any,
  groupAlign: 'left' | 'right' | 'justify' = 'left'
): Diagram {
  const nodes: (RenderNode | RenderGroup)[] = []
  const initLayout: RenderNodeBase = {
    id: '',
    width: 0,
    height: 0,
    marginTop: 0,
    marginRight: 0,
    marginBottom: 0,
    marginLeft: 0,
    left: 0,
    top: 0,
  }
  for (let i = 0; i < flow.length; i++) {
    const item = flow[i]
    if (Array.isArray(item)) {
      const rows: RenderRow[] = item.map(row => {
        const renderNodes = row.map(node => bizToRenderNode(node, data))
        return { ...initLayout, type: 'row', nodes: renderNodes }
      })
      nodes.push({ ...initLayout, id: `group_${i}`, type: 'group', rows })
    } else {
      const node = bizToRenderNode(item, data)
      nodes.push(node)
    }
  }

  const diagram = layoutDiagram(nodes, groupAlign)
  return diagram
  // 根据业务数据构建 RenderEdge 对象样式，不变动 RenderEdge 的定位
  // const edges = diagram.edges.map(edge => {
  //   const edgeWithStyle = bizRenderEdge(edge, data)
  //   return {
  //     ...edge,
  //     sources: edge.sources.map((source, index) => {
  //       return {
  //         ...edgeWithStyle.sources[index],
  //         id: source.id,
  //         x: source.x,
  //         y: source.y,
  //       }
  //     }),
  //     targets: edge.targets.map((target, index) => {
  //       return {
  //         ...edgeWithStyle.targets[index],
  //         id: target.id,
  //         x: target.x,
  //         y: target.y,
  //       }
  //     }),
  //   }
  // })
  // return { ...diagram, edges }
}
