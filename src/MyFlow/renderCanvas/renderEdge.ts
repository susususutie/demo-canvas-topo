import { EdgeArrowType, EdgeLinkStyle, RenderEdge, RenderEdgeType } from '../type'
import drawArrow from './drawArrow'
import drawButton from './drawButton'

export default function renderEdgeCanvas(context: CanvasRenderingContext2D, edges: RenderEdge[]): void {
  edges.forEach(edge => {
    switch (edge.type) {
      case RenderEdgeType.ONE_ONE:
        drawEdgeOne2One(context, edge)
        break
      case RenderEdgeType.ONE_N:
        drawEdgeOne2Multi(context, edge)
        break
      case RenderEdgeType.N_ONE:
        drawEdgeMulti2One(context, edge)
        break
    }
  })
}

function drawEdgeOne2One(context: CanvasRenderingContext2D, edge: RenderEdge): void {
  const link = edge.links[0]
  // 直线
  drawStraightLine(context, [link.sourceX, link.sourceY], [link.targetX, link.targetY], link)
}

function drawEdgeOne2Multi(context: CanvasRenderingContext2D, edge: RenderEdge): void {
  const firstLink = edge.links[0]
  const startPoint: [number, number] = [firstLink.sourceX, firstLink.sourceY]
  const forkPoint: [number, number] = [(firstLink.sourceX + firstLink.targetX) / 2, firstLink.sourceY]
  // 直线
  drawStraightLine(context, startPoint, forkPoint, { ...firstLink, showArrow: false })
  edge.links.forEach(link => {
    const turnPoint: [number, number] = [(link.sourceX + link.targetX) / 2, link.targetY]
    drawStraightLine(context, forkPoint, turnPoint, { ...link, showArrow: false, showButton: false })
    drawStraightLine(context, turnPoint, [link.targetX, link.targetY], link)
  })
}

function drawEdgeMulti2One(context: CanvasRenderingContext2D, edge: RenderEdge): void {
  const firstLink = edge.links[0]
  const maxXSource = Math.max(...edge.links.map(link => link.sourceX))
  const forkPoint: [number, number] = [(maxXSource + firstLink.targetX) / 2, firstLink.targetY]
  const endPoint: [number, number] = [firstLink.targetX, firstLink.targetY]
  // 直线
  drawStraightLine(context, forkPoint, endPoint, { ...firstLink, showArrow: false })
  edge.links.forEach(link => {
    const turnPoint: [number, number] = [forkPoint[0], link.sourceY]
    drawStraightLine(context, [link.sourceX, link.sourceY], turnPoint, { ...link, showArrow: false })
    drawStraightLine(context, turnPoint, forkPoint, { ...link, showArrow: false, showButton: false })
  })
}

function drawStraightLine(
  context: CanvasRenderingContext2D,
  p1: [number, number],
  p2: [number, number],
  lineStyle: EdgeLinkStyle
): void {
  const x1 = p1[0]
  const y1 = p1[1]
  const x2 = p2[0]
  const y2 = p2[1]
  const lineWidth = lineStyle.lineWidth ?? 1
  const color = lineStyle.color ?? '#8f8f8f'

  context.save()
  // line
  context.beginPath()
  context.moveTo(x1, y1)
  context.lineWidth = lineWidth
  context.strokeStyle = color
  context.lineTo(x2, y2)
  context.stroke()
  context.closePath()
  // button
  if (lineStyle.showButton) {
    const center: [number, number] = [x1 + (x2 - x1) / 2, y1 + (y2 - y1) / 2]
    const buttonSize = (
      Array.isArray(lineStyle.buttonSize)
        ? lineStyle.buttonSize
        : typeof lineStyle.buttonSize === 'number'
          ? [lineStyle.buttonSize, lineStyle.buttonSize]
          : [30, 30]
    ) as [number, number]
    const buttonColor = lineStyle.buttonColor ?? lineStyle.color ?? '#8f8f8f'
    drawButton(context, center, buttonSize, buttonColor, lineWidth)
  }
  // arrow
  if (lineStyle.showArrow) {
    const arrowType = lineStyle.arrowType ?? EdgeArrowType.BLOCK
    const arrowColor = lineStyle.arrowColor ?? lineStyle.color ?? '#8f8f8f'
    const arrowSize = (
      Array.isArray(lineStyle.arrowSize)
        ? lineStyle.arrowSize
        : typeof lineStyle.arrowSize === 'number'
          ? [lineStyle.arrowSize, lineStyle.arrowSize]
          : [10, 10]
    ) as [number, number]
    drawArrow(context, arrowType, [x2, y2], arrowSize, arrowColor, 'right')
  }
  context.restore()
}
