import { RenderEdge, RenderEdgeType } from '../type'

export default function renderEdgeCanvas(context: CanvasRenderingContext2D, edges: RenderEdge[]): void {
  edges.forEach(edge => {
    switch (edge.type) {
      case RenderEdgeType.ONE_ONE:
        drawLine(context, edge.sources[0], edge.targets[0])
        break
      case RenderEdgeType.ONE_N:
        drawLineOne2Multi(context, edge.sources[0], edge.targets)
        break
      case RenderEdgeType.N_ONE:
        drawLineMulti2One(context, edge.sources, edge.targets[0])
        break
    }
  })
}

function drawLine(context: CanvasRenderingContext2D, p1: { x: number; y: number }, p2: { x: number; y: number }): void {
  const x1 = p1.x
  const y1 = p1.y
  const x2 = p2.x
  const y2 = p2.y

  context.save()
  context.beginPath()
  context.moveTo(x1, y1)
  context.lineWidth = 1
  context.strokeStyle = '#49b9ad'
  context.lineTo(x2, y2)
  context.stroke()
  context.restore()
}

function drawLineOne2Multi(
  context: CanvasRenderingContext2D,
  source: { x: number; y: number },
  points: { x: number; y: number }[]
): void {
  const x1 = source.x
  const y1 = source.y
  const forkX = (x1 + points[0].x) / 2
  const forkY = y1

  // 一到多，前半段只有一条线，中间分离
  drawLine(context, source, { x: forkX, y: forkY })
  points.forEach(point => {
    const x2 = forkX
    const y2 = point.y
    drawLine(context, { x: forkX, y: forkY }, { x: x2, y: y2 })
    drawLine(context, { x: x2, y: y2 }, point)
  })
}

function drawLineMulti2One(
  context: CanvasRenderingContext2D,
  points: { x: number; y: number }[],
  target: { x: number; y: number }
): void {
  const endX = target.x
  const endY = target.y
  const forkX = (endX + points[0].x) / 2
  const forkY = endY

  // 一到多，前半段只有一条线，中间分离
  drawLine(context, { x: forkX, y: forkY }, { x: endX, y: endY })
  points.forEach(point => {
    drawLine(context, point, { x: forkX, y: point.y })
    drawLine(context, { x: forkX, y: point.y }, { x: forkX, y: forkY })
  })
}
