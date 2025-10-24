import { FlowLayout, isCFlowLayout, FlowNodeLayout, isFlowNodeLayout } from './type'

/**
 * 将 FlowLayout 在 canvas 上渲染
 */
export default function renderNodeCanvas(context: CanvasRenderingContext2D, flowLayout: FlowLayout): void {
  flowLayout.nodes.forEach(node => {
    if (isFlowNodeLayout(node)) {
      drawRect(context, node)
    }
    if (isCFlowLayout(node)) {
      node.sFlows.forEach(row => {
        row.nodes.forEach(item => {
          drawRect(context, item, { x: node.left + row.left, y: node.top + row.top })
        })
      })
    }
  })
}

function drawRect(ctx: CanvasRenderingContext2D, node: FlowNodeLayout, position?: { x: number; y: number }): void {
  const x = node.left + (position?.x ?? 0)
  const y = node.top + (position?.y ?? 0)
  const width = node.width
  const height = node.height

  ctx.save()

  ctx.beginPath()
  ctx.roundRect(x, y, width, height, 4)
  ctx.fillStyle = '#e5f1ff'
  ctx.fill()
  ctx.closePath()

  ctx.restore()
}
