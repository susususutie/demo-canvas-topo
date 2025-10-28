export default function drawButton(
  context: CanvasRenderingContext2D,
  center: [number, number],
  size: [number, number],
  color: string,
  lineWidth: number
): void {
  context.save()
  context.beginPath()
  context.strokeStyle = color
  context.lineWidth = lineWidth
  context.fillStyle = '#fff'
  context.roundRect(center[0] - size[0] / 2, center[1] - size[1] / 2, size[0], size[1], 2)
  context.fill()
  context.stroke()
  context.closePath()
  // +号
  context.moveTo(center[0], center[1] - size[1] / 4)
  context.lineTo(center[0], center[1] + size[1] / 4)
  context.moveTo(center[0] - size[0] / 4, center[1])
  context.lineTo(center[0] + size[0] / 4, center[1])
  context.stroke()
  context.closePath()
  context.restore()
}
