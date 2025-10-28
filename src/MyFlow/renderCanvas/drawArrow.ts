import { EdgeArrowType } from '../type'

export default function drawArrow(
  context: CanvasRenderingContext2D,
  arrowType: EdgeArrowType,
  p: [number, number],
  size: [number, number],
  color: string,
  direction: 'left' | 'right' | 'up' | 'down'
): void {
  switch (arrowType) {
    case EdgeArrowType.BLOCK:
    default: {
      drawBlockArrow(context, p, size, color, direction)
      break
    }
  }
}

function drawBlockArrow(
  context: CanvasRenderingContext2D,
  p: [number, number],
  size: [number, number],
  color: string,
  direction: 'left' | 'right' | 'up' | 'down'
): void {
  // 箭头尖角点：p；箭头底边两点根据direction判断
  let p1: [number, number] = [0, 0]
  let p2: [number, number] = [0, 0]
  switch (direction) {
    case 'left':
      p1 = [p[0] + size[0], p[1] - size[1] / 2]
      p2 = [p[0] + size[0], p[1] + size[1] / 2]
      break
    case 'right':
      p1 = [p[0] - size[0], p[1] - size[1] / 2]
      p2 = [p[0] - size[0], p[1] + size[1] / 2]
      break
    case 'up':
      p1 = [p[0] - size[0] / 2, p[1] + size[1]]
      p2 = [p[0] + size[0] / 2, p[1] + size[1]]
      break
    case 'down':
      p1 = [p[0] - size[0] / 2, p[1] - size[1]]
      p2 = [p[0] + size[0] / 2, p[1] - size[1]]
      break
  }
  context.save()
  context.beginPath()
  context.moveTo(p[0], p[1])
  context.lineTo(p1[0], p1[1])
  context.lineTo(p2[0], p2[1])
  context.closePath()
  context.strokeStyle = color
  context.fillStyle = '#fff'
  context.fill()
  context.stroke()
  context.closePath()
  context.restore()
}
