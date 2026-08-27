/**
 * 边渲染器
 * 负责渲染连接线和箭头
 */

import type { DAGEdge, DAGNode } from '../../core/types'
import { getTheme, getRenderConfig } from '../../config'

/**
 * 边渲染器类
 * 处理边的绘制，包括直线、折线和箭头
 */
export class EdgeRenderer {
  /** Canvas 2D 上下文 */
  private ctx: CanvasRenderingContext2D

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx
  }

  /**
   * 设置 Canvas 上下文
   */
  setContext(ctx: CanvasRenderingContext2D): void {
    this.ctx = ctx
  }

  /**
   * 渲染所有边
   * @param edges 边数组
   * @param nodes 节点数组（用于计算边的端点）
   * @param selectedNodeId 选中的节点 ID（用于高亮连接边）
   */
  renderEdges(edges: DAGEdge[], nodes: DAGNode[], selectedNodeId?: string): void {
    const nodeMap = new Map(nodes.map(n => [n.id, n]))

    edges.forEach(edge => {
      const sourceNode = nodeMap.get(edge.source)
      const targetNode = nodeMap.get(edge.target)

      // 根据节点当前位置计算端点坐标（不修改原始 edge 对象，避免副作用）
      const effectiveEdge: DAGEdge = {
        ...edge,
        sourceX: sourceNode ? sourceNode.x + sourceNode.width / 2 : edge.sourceX,
        sourceY: sourceNode ? sourceNode.y + (sourceNode.height || 0) / 2 : edge.sourceY,
        targetX: targetNode ? targetNode.x + targetNode.width / 2 : edge.targetX,
        targetY: targetNode ? targetNode.y + (targetNode.height || 0) / 2 : edge.targetY,
      }

      // 检查是否与选中节点相连
      const isConnectedToSelected =
        (selectedNodeId === edge.source) || (selectedNodeId === edge.target)

      this.renderEdge(effectiveEdge, isConnectedToSelected)
    })
  }

  /**
   * 渲染单条边
   */
  private renderEdge(edge: DAGEdge, isConnectedToSelected: boolean): void {
    const { ctx } = this
    const theme = getTheme()
    const renderConfig = getRenderConfig()
    const { sourceX, sourceY, targetX, targetY, strokeColor = theme.colors.primary, strokeWidth = renderConfig.edge.defaultWidth, arrowType = 'block' } = edge

    ctx.beginPath()
    ctx.strokeStyle = isConnectedToSelected ? theme.colors.primaryHover : strokeColor
    ctx.lineWidth = isConnectedToSelected ? strokeWidth + renderConfig.edge.highlightedExtraWidth : strokeWidth

    // 绘制路径
    if (edge.controlPoints && edge.controlPoints.length > 0) {
      ctx.moveTo(sourceX, sourceY)
      edge.controlPoints.forEach(point => ctx.lineTo(point.x, point.y))
      ctx.lineTo(targetX, targetY)
    } else {
      ctx.moveTo(sourceX, sourceY)
      ctx.lineTo(targetX, targetY)
    }

    ctx.stroke()

    // 绘制标签
    if (edge.label) {
      const midX = (sourceX + targetX) / 2
      const midY = (sourceY + targetY) / 2
      ctx.font = `${theme.fonts.descriptionFontSize}px ${theme.fonts.fontFamily}`
      ctx.fillStyle = theme.colors.textTertiary
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(edge.label, midX, midY - 8)
    }

    // 绘制箭头
    if (arrowType !== 'none') {
      this.drawArrow(sourceX, sourceY, targetX, targetY, strokeColor, arrowType, isConnectedToSelected)
    }
  }

  /**
   * 绘制箭头
   */
  private drawArrow(
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    color: string,
    type: 'block' | 'circle',
    isHighlighted: boolean
  ): void {
    const { ctx } = this
    const theme = getTheme()
    const renderConfig = getRenderConfig()
    const angle = Math.atan2(toY - fromY, toX - fromX)
    const arrowLength = renderConfig.edge.arrowLength
    const arrowAngle = renderConfig.edge.arrowAngle
    const arrowColor = isHighlighted ? theme.colors.primaryHover : color

    if (type === 'block') {
      ctx.beginPath()
      ctx.fillStyle = arrowColor
      ctx.moveTo(toX, toY)
      ctx.lineTo(
        toX - arrowLength * Math.cos(angle - arrowAngle),
        toY - arrowLength * Math.sin(angle - arrowAngle)
      )
      ctx.lineTo(
        toX - arrowLength * Math.cos(angle + arrowAngle),
        toY - arrowLength * Math.sin(angle + arrowAngle)
      )
      ctx.closePath()
      ctx.fill()
    } else if (type === 'circle') {
      ctx.beginPath()
      ctx.fillStyle = arrowColor
      const circleRadius = renderConfig.edge.circleArrowRadius
      ctx.arc(toX, toY, circleRadius, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}
