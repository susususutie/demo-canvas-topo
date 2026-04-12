export function createCanvas(
  width: number,
  height: number,
  container: HTMLElement
): HTMLCanvasElement {
  const dpr = window.devicePixelRatio || 1
  const canvas = document.createElement('canvas')
  canvas.width = width * dpr
  canvas.height = height * dpr
  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`
  canvas.style.display = 'block'
  canvas.tabIndex = 0

  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.scale(dpr, dpr)
  }

  container.appendChild(canvas)
  return canvas
}

export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): void {
  if (radius <= 0) {
    ctx.rect(x, y, width, height)
    return
  }

  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + width - radius, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
  ctx.lineTo(x + width, y + height - radius)
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  ctx.lineTo(x + radius, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
}

export function drawArrow(
  ctx: CanvasRenderingContext2D,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  arrowSize: number = 10,
  arrowAngle: number = Math.PI / 6
): void {
  const angle = Math.atan2(toY - fromY, toX - fromX)

  ctx.beginPath()
  ctx.moveTo(toX, toY)
  ctx.lineTo(
    toX - arrowSize * Math.cos(angle - arrowAngle),
    toY - arrowSize * Math.sin(angle - arrowAngle)
  )
  ctx.moveTo(toX, toY)
  ctx.lineTo(
    toX - arrowSize * Math.cos(angle + arrowAngle),
    toY - arrowSize * Math.sin(angle + arrowAngle)
  )
  ctx.stroke()
}

export function drawArrowHead(
  ctx: CanvasRenderingContext2D,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  arrowType: 'block' | 'circle' | 'none',
  arrowSize: number = 10
): void {
  if (arrowType === 'block') {
    drawArrow(ctx, fromX, fromY, toX, toY, arrowSize)
  } else if (arrowType === 'circle') {
    ctx.beginPath()
    ctx.arc(toX, toY, arrowSize / 2, 0, Math.PI * 2)
    ctx.fillStyle = ctx.strokeStyle
    ctx.fill()
  }
}
