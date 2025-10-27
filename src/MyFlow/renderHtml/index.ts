import { Diagram, isRenderGroup, isRenderNode, RenderEdge, RenderEdgeType } from '../type'

function drawNode(node: { id: string; width: number; height: number; top: number; left: number }) {
  const position = `width:${node.width}px;height:${node.height}px;left:${node.left}px;top:${node.top}px;`
  return `<div
  onclick="console.log('click node ${node.id}')"
  style="position:absolute;${position}background-color:#0000000f;display:flex;align-items:center;justify-content:center;cursor:pointer;">
    ${node.id}
  </div>`
}

/**
 * 将 FlowLayout 渲染成 html 字符串
 */
function renderHtmlStr(flowLayout: Diagram): string {
  const htmlStrList: string[] = []

  flowLayout.nodes.forEach(flowNode => {
    if (isRenderNode(flowNode)) {
      htmlStrList.push(drawNode(flowNode))
    }
    if (isRenderGroup(flowNode)) {
      htmlStrList.push(`
        <div style="position:absolute;width:${flowNode.width}px;height:${flowNode.height}px;left:${flowNode.left}px;top:${flowNode.top}px;">
          ${
            // sFlows
            flowNode.rows
              .map(
                sFlow => `
                  <div style="position:absolute;width:${sFlow.width}px;height:${sFlow.height}px;left:${sFlow.left}px;top:${sFlow.top}px;">
                    ${sFlow.nodes.map(node => drawNode(node)).join('')}
                  </div>`
              )
              .join('')
          }
        </div>`)
    }
  })

  const result = `
  <div style="position:relative;background-color:#f0f8ff52;width:${flowLayout.width}px;height:${flowLayout.height}px;">
  ${htmlStrList.join('')}
  </div>
  `

  return result
}

function drawLine(p1: { x: number; y: number }, p2: { x: number; y: number }): string {
  const x1 = p1.x + 5
  const y1 = p1.y
  const x2 = p2.x - 5
  const y2 = p2.y
  const dx = x2 - x1,
    dy = y2 - y1

  // 计算角度（弧度→角度）
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI
  const len = Math.hypot(dx, dy)
  const position = `top:${y1}px;left:${x1}px;width:${len}px;transform-origin:left;transform:rotate(${angle}deg);`
  return `<div
    onclick="console.log('click edge')"
    style="position:absolute;${position}border-top:1px solid #00000088;pointer-events:auto;cursor:pointer;"
    ></div>`
}

function renderEdgeHtmlStr(edges: RenderEdge[], flowSize: { width: number; height: number }): string {
  return `
  <div style="position:absolute;top:0;left:0;width:${flowSize.width}px;height:${flowSize.height}px;pointer-events:none;">
    ${edges
      .map(edge => {
        if (edge.type === RenderEdgeType.ONE_ONE) {
          return drawLine(edge.sources[0], edge.targets[0])
        }
        if (edge.type === RenderEdgeType.ONE_N) {
          return edge.targets.map(target => drawLine(edge.sources[0], target)).join('')
        }
        if (edge.type === RenderEdgeType.N_ONE) {
          return edge.sources.map(source => drawLine(source, edge.targets[0])).join('')
        }
      })
      .join('')}
  </div>`
}

export default function renderHtml(diagram: Diagram): string {
  const htmlStr = renderHtmlStr(diagram)
  const edgeHtmlStr = renderEdgeHtmlStr(diagram.edges, { width: diagram.width, height: diagram.height })
  return `<div style="position:relative;">${htmlStr} ${edgeHtmlStr}</div>`
}
