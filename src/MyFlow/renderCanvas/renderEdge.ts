import { EdgeLinkStyle, RenderEdge, RenderEdgeType } from '../type'

export default function renderEdgeCanvas(context: CanvasRenderingContext2D, edges: RenderEdge[]): void {
  edges.forEach(edge => {
    switch (edge.type) {
      case RenderEdgeType.ONE_ONE:
        drawEdgeOne2One(context, edge)
        break
      case RenderEdgeType.ONE_N:
        // drawLineOne2Multi(context, edge.sources[0], edge.targets)
        break
      case RenderEdgeType.N_ONE:
        // drawLineMulti2One(context, edge.sources, edge.targets[0])
        break
    }
  })
}

function drawEdgeOne2One(context: CanvasRenderingContext2D, edge: RenderEdge): void {
  const link = edge.links[0]
  // 直线
  drawLine(context, [link.sourceX, link.sourceY], [link.targetX, link.targetY], link)
}

function drawLine(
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
  // TODO
  // button
  if (lineStyle.showButton) {
    const buttonSize = lineStyle.buttonSize ?? [10, 10]
    const buttonX = x2 - buttonSize[0] / 2
    const buttonY = y2 - buttonSize[1] / 2
    context.beginPath()
  }
  // arrow
  if (lineStyle.showArrow) {
    const arrowSize =
      typeof lineStyle.arrowSize === 'number'
        ? [lineStyle.arrowSize, lineStyle.arrowSize]
        : (lineStyle.arrowSize as [number, number])
    const arrowColor = lineStyle.arrowColor ?? '#8f8f8f'
    const arrowX = x2 - arrowSize[0] / 2
    const arrowY = y2 - arrowSize[1] / 2
    context.beginPath()
    context.moveTo(arrowX, arrowY)
    context.lineTo(arrowX + arrowSize[0] / 2, arrowY + arrowSize[1] / 2)
    context.lineTo(arrowX - arrowSize[0] / 2, arrowY + arrowSize[1] / 2)
    context.closePath()
    context.strokeStyle = arrowColor
    context.stroke()
  }
  context.restore()
}

function drawLineOne2Multi(
  context: CanvasRenderingContext2D,
  source: RenderEdgePoint,
  targets: RenderEdgePoint[]
): void {
  const x1 = source.x
  const y1 = source.y
  const forkX = (x1 + targets[0].x) / 2
  const forkY = y1

  // 一到多，前半段只有一条线，中间分离
  const forkPoint = { id: `${source.id}-fork`, x: forkX, y: forkY }
  drawLine(context, source, forkPoint)
  targets.forEach(target => {
    // 转折点
    const turnPoint = { id: `${target.id}-turn`, x: forkX, y: target.y }
    drawLine(context, forkPoint, turnPoint)
    drawLine(context, turnPoint, target)
  })
}

function drawLineMulti2One(
  context: CanvasRenderingContext2D,
  sources: RenderEdgePoint[],
  target: RenderEdgePoint
): void {
  const endX = target.x
  const endY = target.y
  const forkX = (endX + sources[0].x) / 2
  const forkY = endY

  // 多到一，前半段从多个点分别出发，经过转折点后汇合成一条线
  const forkPoint = { id: `${target.id}-fork`, x: forkX, y: forkY }
  sources.forEach(source => {
    // 转折点
    const turnPoint = { id: `${source.id}-turn`, x: forkX, y: source.y }
    drawLine(context, source, turnPoint)
    drawLine(context, turnPoint, forkPoint)
  })
  drawLine(context, forkPoint, target)
}
