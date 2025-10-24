import { EdgeLayout, isEdge11, isEdge1N, isEdgeN1 } from './type'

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

export default function renderEdgeHtmlStr(edges: EdgeLayout, flowSize: { width: number; height: number }): string {
  return `
  <div style="position:absolute;top:0;left:0;width:${flowSize.width}px;height:${flowSize.height}px;pointer-events:none;">
    ${edges
      .map(edge => {
        if (isEdge11(edge)) {
          return drawLine(edge.source, edge.target)
        }
        if (isEdge1N(edge)) {
          return edge.targets.map(target => drawLine(edge.source, target)).join('')
        }
        if (isEdgeN1(edge)) {
          return edge.sources.map(source => drawLine(source, edge.target)).join('')
        }
      })
      .join('')}
  </div>`
}
