import { Diagram, isRenderGroup, RenderNode, isRenderNode, RenderNodeCircle, RenderNodeRect } from '../type'

/**
 * 将 FlowLayout 在 canvas 上渲染
 */
export default async function renderNodeCanvas(context: CanvasRenderingContext2D, diagram: Diagram): Promise<void> {
  const promises: Promise<void>[] = []
  diagram.nodes.forEach(node => {
    if (isRenderNode(node)) {
      promises.push(drawNode(context, node))
    }
    if (isRenderGroup(node)) {
      node.rows.forEach(row => {
        row.nodes.forEach(item => {
          promises.push(drawNode(context, item, { left: node.left + row.left, top: node.top + row.top }))
        })
      })
    }
  })
  await Promise.all(promises)
}

async function drawNode(
  ctx: CanvasRenderingContext2D,
  node: RenderNode,
  relative?: { left: number; top: number }
): Promise<void> {
  const x = node.left + (relative?.left ?? 0)
  const y = node.top + (relative?.top ?? 0)

  ctx.save()
  switch (node.type) {
    case 'node-circle':
      drawCircle(ctx, { ...node, left: x, top: y } as RenderNodeCircle)
      break
    case 'node-rect':
      await drawRect(ctx, { ...node, left: x, top: y } as RenderNodeRect)
      break
  }
  ctx.restore()
}

async function drawRect(ctx: CanvasRenderingContext2D, node: RenderNodeRect, debug: boolean = false): Promise<void> {
  const borderRadius = node.borderRadius ?? 4
  // 背景
  ctx.beginPath()
  ctx.roundRect(node.left, node.top, node.width, node.height, borderRadius)
  ctx.fillStyle = node.backgroundColor ?? '#e5f1ff'
  ctx.fill()
  ctx.closePath()

  // image
  if (node.image) {
    const imageWidth = node.imageWidth ?? 56
    const imageHeight = node.imageHeight ?? 56
    const image = new Image(imageWidth, imageHeight)
    image.src = node.image
    await new Promise(resolve => {
      image.onload = resolve
    })
    ctx.drawImage(
      image,
      node.left + (node.width - imageWidth) / 2,
      node.top + (node.height - imageHeight) / 2,
      imageWidth,
      imageHeight
    )
  }

  // label
  if (node?.label?.trim()) {
    // label 背景
    if (node.labelBgColor) {
      ctx.beginPath()
      ctx.roundRect(node.left, node.top + node.height - (node.labelHeight ?? 20), node.width, node.labelHeight ?? 20, [
        0,
        0,
        borderRadius,
        borderRadius,
      ])
      ctx.fillStyle = node.labelBgColor
      ctx.fill()
      ctx.closePath()
    }
    // label 文本
    ctx.beginPath()
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = node.labelColor ?? '#333'
    ctx.font = `${node.labelFontSize ?? 14}px ${node.labelFontFamily ?? 'Arial'}`
    const label = truncateText(ctx, node.label.trim(), node.width)
    ctx.fillText(label, node.left + node.width / 2, node.top + node.height - (node.labelHeight ?? 20) / 2)
    ctx.closePath()
  }

  // bottom text
  if (node?.bottomText?.trim()) {
    const bottomTextHeight = node.bottomTextHeight ?? 20
    const bottomTextMarginTop = node.bottomTextMarginTop ?? 8
    ctx.beginPath()
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = node.bottomTextColor ?? '#333'
    ctx.font = `${node.bottomTextFontSize ?? 12}px ${node.bottomTextFontFamily ?? 'Arial'}`
    // 底部文本居中显示，最大宽度为节点宽度的一倍，如果超过则换行，最多两行，超出部分省略
    const lines = splitTextByLine(ctx, node.bottomText.trim(), node.width * 2, 2)
    for (let index = 0; index < lines.length; index++) {
      const line = lines[index]

      // dev 每行文本用不同颜色展示背景轮廓
      if (debug) {
        ctx.save()
        ctx.beginPath()
        ctx.fillStyle = `rgba(${Math.floor(Math.random() * 255)}, ${Math.floor(Math.random() * 255)}, ${Math.floor(Math.random() * 255)}, 0.1)`
        ctx.rect(
          node.left - node.width / 2,
          node.top + node.height + bottomTextMarginTop + index * bottomTextHeight,
          node.width * 2,
          bottomTextHeight
        )
        ctx.fill()
        ctx.closePath()
        ctx.restore()
      }

      ctx.fillText(
        line,
        node.left + node.width / 2,
        node.top + node.height + bottomTextMarginTop + index * bottomTextHeight + bottomTextHeight / 2
      )
    }
    ctx.closePath()
  }
}

function drawCircle(ctx: CanvasRenderingContext2D, node: RenderNodeCircle): void {
  ctx.beginPath()
  ctx.arc(node.left + node.width / 2, node.top + node.height / 2, node.width / 2, 0, Math.PI * 2)
  ctx.fillStyle = node.backgroundColor ?? '#fff'
  ctx.lineWidth = node.borderWidth ?? 2
  ctx.strokeStyle = node.borderWidth ? (node.borderColor ?? '#f0f1f5') : 'transparent'
  ctx.fill()
  ctx.stroke()
  ctx.closePath()

  // label
  if (node.label) {
    ctx.beginPath()
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = node.labelColor ?? '#49b9ad'
    ctx.font = `${node.labelFontSize ?? 14}px ${node.labelFontFamily ?? 'Arial'}`
    ctx.fillText(node.label, node.left + node.width / 2, node.top + node.height / 2)
    ctx.closePath()
  }
}

/**
 * @description 截取文本，使其宽度不超过 maxWidth
 * @param ctx - 画布上下文
 * @param text - 文本
 * @param maxWidth - 最大宽度
 * @returns 截取后的文本
 */
function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  let str = ''
  const textList = Array.from(text)
  for (let index = 0; index < textList.length; index++) {
    const char = textList[index]
    const size = ctx.measureText(str + char)
    if (size.width > maxWidth) {
      return str
    }
    str = str + char
  }
  return str
}

/**
 * @description 将文本按行分割，每行最大宽度为 maxWidth，最多 maxLines 行，超出部分省略
 * @param ctx - 画布上下文
 * @param text - 文本
 * @param maxWidth - 最大宽度
 * @param maxLines - 最多行数
 * @returns 分割后的文本
 */
function splitTextByLine(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const lines: string[] = []
  let line = ''
  const textList = Array.from(text)

  for (let index = 0; index < textList.length; index++) {
    const char = textList[index]
    const size = ctx.measureText(line + char)
    if (size.width > maxWidth) {
      lines.push(line)
      line = ''
      if (lines.length >= maxLines) {
        return lines
      }
    }
    line = line + char
  }
  if (line) {
    lines.push(line)
  }
  return lines.slice(0, maxLines)
}
