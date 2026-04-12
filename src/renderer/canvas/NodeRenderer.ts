/**
 * 节点渲染器
 * 负责渲染各种类型的节点
 */

import type {
  DAGNode,
  DAGNodeCircle,
  DAGNodeRect,
  DAGNodeDouble,
  DAGNodeCube,
  DAGNodeCylinder,
  DAGNodeSphere,
  DAGNodePolyhedron,
  DAGNodeCard,
  CardButton,
} from '../../core/types'
import { getTheme, getRenderConfig, getStatusColor } from '../../config'
import { ImageLoader } from './ImageLoader'

/**
 * 节点渲染器类
 * 支持多种节点类型的渲染：circle, rect, double, cube, cylinder, sphere, polyhedron, card
 */
export class NodeRenderer {
  /** Canvas 2D 上下文 */
  private ctx: CanvasRenderingContext2D

  /** 图片加载器 */
  private imageLoader: ImageLoader

  constructor(ctx: CanvasRenderingContext2D, imageLoader: ImageLoader) {
    this.ctx = ctx
    this.imageLoader = imageLoader
  }

  /**
   * 设置 Canvas 上下文
   */
  setContext(ctx: CanvasRenderingContext2D): void {
    this.ctx = ctx
  }

  /**
   * 渲染所有节点
   * @param nodes 节点数组
   * @param selectedNodeId 选中的节点 ID
   * @param hoveredNodeId 悬停的节点 ID
   */
  renderNodes(nodes: DAGNode[], selectedNodeId?: string, hoveredNodeId?: string): void {
    nodes.forEach(node => {
      this.renderNode(node, selectedNodeId === node.id, hoveredNodeId === node.id)
    })
  }

  /**
   * 渲染单个节点
   */
  renderNode(node: DAGNode, isSelected: boolean, isHovered: boolean): void {
    switch (node.type) {
    case 'circle':
      this.renderCircleNode(node as DAGNodeCircle, isSelected, isHovered)
      break
    case 'rect':
      this.renderRectNode(node as DAGNodeRect, isSelected, isHovered)
      break
    case 'double':
      this.renderDoubleNode(node as DAGNodeDouble, isSelected, isHovered)
      break
    case 'cube':
      this.renderCubeNode(node as DAGNodeCube, isSelected, isHovered)
      break
    case 'cylinder':
      this.renderCylinderNode(node as DAGNodeCylinder, isSelected, isHovered)
      break
    case 'sphere':
      this.renderSphereNode(node as DAGNodeSphere, isSelected, isHovered)
      break
    case 'polyhedron':
      this.renderPolyhedronNode(node as DAGNodePolyhedron, isSelected, isHovered)
      break
    case 'card':
      this.renderCardNode(node as DAGNodeCard, isSelected, isHovered)
      break
    }
  }

  /**
   * 渲染圆形节点
   */
  private renderCircleNode(node: DAGNodeCircle, isSelected: boolean, isHovered: boolean): void {
    const { ctx } = this
    const theme = getTheme()
    const renderConfig = getRenderConfig()
    const cx = node.x + node.width / 2
    const cy = node.y + node.height / 2
    const r = Math.min(node.width, node.height) / 2

    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fillStyle = node.backgroundColor || theme.colors.primaryBgAlt
    ctx.fill()

    if (isSelected) {
      ctx.strokeStyle = theme.colors.primary
      ctx.lineWidth = (node.borderWidth || renderConfig.border.defaultWidth) + renderConfig.border.selectedExtraWidth
      ctx.shadowColor = theme.shadows.selected
      ctx.shadowBlur = 10
    } else if (isHovered) {
      ctx.strokeStyle = node.borderColor || theme.colors.primary
      ctx.lineWidth = (node.borderWidth || renderConfig.border.defaultWidth) + renderConfig.border.hoveredExtraWidth
      ctx.shadowColor = theme.shadows.hovered
      ctx.shadowBlur = 6
    } else {
      ctx.strokeStyle = node.borderColor || theme.colors.primary
      ctx.lineWidth = node.borderWidth || renderConfig.border.defaultWidth
      ctx.shadowBlur = 0
    }
    ctx.stroke()
    ctx.shadowBlur = 0

    if (node.label) {
      ctx.font = `${node.labelFontSize || theme.fonts.labelFontSize}px ${theme.fonts.fontFamily}`
      ctx.fillStyle = node.labelColor || theme.colors.textPrimary
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(node.label, cx, cy)
    }
  }

  /**
   * 渲染矩形节点
   */
  private renderRectNode(node: DAGNodeRect, isSelected: boolean, isHovered: boolean): void {
    const { ctx } = this
    const theme = getTheme()
    const renderConfig = getRenderConfig()
    const { x, y, width, height, backgroundColor = theme.colors.background, borderRadius = renderConfig.border.defaultRadius } = node

    ctx.beginPath()
    if (borderRadius > 0) {
      ctx.roundRect(x, y, width, height, borderRadius)
    } else {
      ctx.rect(x, y, width, height)
    }

    if (isSelected) {
      ctx.fillStyle = theme.colors.primaryBg
      ctx.strokeStyle = theme.colors.primary
      ctx.lineWidth = 3
      ctx.shadowColor = theme.shadows.selected
      ctx.shadowBlur = renderConfig.shadow.selectedBlur
    } else if (isHovered) {
      ctx.fillStyle = backgroundColor
      ctx.strokeStyle = theme.colors.primaryHover
      ctx.lineWidth = 2
      ctx.shadowColor = theme.shadows.hovered
      ctx.shadowBlur = renderConfig.shadow.hoveredBlur
    } else {
      ctx.fillStyle = backgroundColor
      ctx.strokeStyle = theme.colors.border
      ctx.lineWidth = 1
      ctx.shadowBlur = 0
    }
    ctx.fill()
    ctx.stroke()
    ctx.shadowBlur = 0

    if (node.image) {
      this.imageLoader.drawImage(this.ctx, node.image, x + 8, y + 8, node.imageWidth || 32, node.imageHeight || 32)
    }

    if (node.label) {
      ctx.font = `${node.labelFontSize || theme.fonts.labelFontSize}px ${theme.fonts.fontFamily}`
      ctx.fillStyle = node.labelColor || theme.colors.textPrimary
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const labelY = node.image ? y + height / 2 + 12 : y + height / 2
      ctx.fillText(node.label, x + width / 2, labelY)
    }

    if (node.bottomText) {
      ctx.font = `${theme.fonts.smallFontSize}px ${theme.fonts.fontFamily}`
      ctx.fillStyle = theme.colors.textTertiary
      ctx.textAlign = 'center'
      ctx.textBaseline = 'bottom'
      ctx.fillText(node.bottomText, x + width / 2, y + height - 6)
    }
  }

  /**
   * 渲染双矩形节点
   */
  private renderDoubleNode(node: DAGNodeDouble, isSelected: boolean, isHovered: boolean): void {
    const { ctx } = this
    const theme = getTheme()
    const renderConfig = getRenderConfig()
    const { x, y, width, height, backgroundColor = theme.colors.background, borderRadius = renderConfig.border.defaultRadius } = node
    const halfHeight = height / 2
    const halfWidth = width / 2
    const gap = 4

    if (isSelected) {
      ctx.fillStyle = theme.colors.primaryBg
      ctx.strokeStyle = theme.colors.primary
      ctx.lineWidth = 3
      ctx.shadowColor = theme.shadows.selected
      ctx.shadowBlur = renderConfig.shadow.selectedBlur
    } else if (isHovered) {
      ctx.fillStyle = backgroundColor
      ctx.strokeStyle = theme.colors.primaryHover
      ctx.lineWidth = 2
      ctx.shadowColor = theme.shadows.hovered
      ctx.shadowBlur = renderConfig.shadow.hoveredBlur
    } else {
      ctx.fillStyle = backgroundColor
      ctx.strokeStyle = theme.colors.border
      ctx.lineWidth = 1
      ctx.shadowBlur = 0
    }

    ctx.beginPath()
    if (borderRadius > 0) {
      ctx.roundRect(x, y, halfWidth - gap / 2, height, borderRadius)
      ctx.roundRect(x + halfWidth + gap / 2, y, halfWidth - gap / 2, height, borderRadius)
    } else {
      ctx.rect(x, y, halfWidth - gap / 2, height)
      ctx.rect(x + halfWidth + gap / 2, y, halfWidth - gap / 2, height)
    }
    ctx.fill()
    ctx.stroke()
    ctx.shadowBlur = 0

    if (node.images) {
      this.imageLoader.drawImage(this.ctx, node.images[0], x + 8, y + 8, 24, 24)
      this.imageLoader.drawImage(this.ctx, node.images[1], x + halfWidth + gap / 2 + 8, y + 8, 24, 24)
    }

    if (node.label) {
      ctx.font = `${node.labelFontSize || theme.fonts.labelFontSize}px ${theme.fonts.fontFamily}`
      ctx.fillStyle = node.labelColor || theme.colors.textPrimary
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(node.label, x + width / 2, y + halfHeight)
    }

    if (node.bottomTexts) {
      ctx.font = '10px system-ui, sans-serif'
      ctx.fillStyle = theme.colors.textTertiary
      ctx.textAlign = 'center'
      ctx.fillText(node.bottomTexts[0], x + halfWidth / 2, y + height - 6)
      ctx.fillText(node.bottomTexts[1], x + halfWidth + gap / 2 + halfWidth / 2, y + height - 6)
    }
  }

  /**
   * 渲染立方体节点
   */
  private renderCubeNode(node: DAGNodeCube, isSelected: boolean, isHovered: boolean): void {
    const { ctx } = this
    const theme = getTheme()
    const renderConfig = getRenderConfig()
    const { x, y, width, height, backgroundColor = theme.colors.primaryBg, borderColor = theme.colors.primary, borderWidth = renderConfig.border.defaultWidth, labelColor = theme.colors.textPrimary, labelFontSize = theme.fonts.labelFontSize } = node

    const offsetX = width * 0.3
    const offsetY = height * 0.3

    ctx.fillStyle = backgroundColor
    ctx.strokeStyle = isSelected ? theme.colors.primary : (isHovered ? theme.colors.primaryHover : borderColor)
    ctx.lineWidth = isSelected ? borderWidth + 1 : borderWidth

    if (isSelected) {
      ctx.shadowColor = theme.shadows.selected
      ctx.shadowBlur = renderConfig.shadow.selectedBlur
    } else if (isHovered) {
      ctx.shadowColor = theme.shadows.hovered
      ctx.shadowBlur = renderConfig.shadow.hoveredBlur
    }

    // 顶面
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + width, y)
    ctx.lineTo(x + width + offsetX, y - offsetY)
    ctx.lineTo(x + offsetX, y - offsetY)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // 左侧面
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x, y + height)
    ctx.lineTo(x + offsetX, y + height - offsetY)
    ctx.lineTo(x + offsetX, y - offsetY)
    ctx.closePath()
    ctx.fillStyle = this.adjustColor(backgroundColor, -20)
    ctx.fill()
    ctx.stroke()

    // 右侧面
    ctx.beginPath()
    ctx.moveTo(x + width, y)
    ctx.lineTo(x + width, y + height)
    ctx.lineTo(x + width + offsetX, y + height - offsetY)
    ctx.lineTo(x + width + offsetX, y - offsetY)
    ctx.closePath()
    ctx.fillStyle = this.adjustColor(backgroundColor, 20)
    ctx.fill()
    ctx.stroke()

    // 底面
    ctx.beginPath()
    ctx.moveTo(x, y + height)
    ctx.lineTo(x + width, y + height)
    ctx.lineTo(x + width + offsetX, y + height - offsetY)
    ctx.lineTo(x + offsetX, y + height - offsetY)
    ctx.closePath()
    ctx.fillStyle = backgroundColor
    ctx.fill()
    ctx.stroke()

    ctx.shadowBlur = 0

    if (node.label) {
      ctx.font = `${labelFontSize}px ${theme.fonts.fontFamily}`
      ctx.fillStyle = labelColor
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(node.label, x + width / 2 + offsetX * 0.5, y + height / 2 - offsetY * 0.5)
    }
  }

  /**
   * 渲染圆柱体节点
   */
  private renderCylinderNode(node: DAGNodeCylinder, isSelected: boolean, isHovered: boolean): void {
    const { ctx } = this
    const theme = getTheme()
    const renderConfig = getRenderConfig()
    const { x, y, width, height, backgroundColor = theme.colors.primaryBg, borderColor = theme.colors.primary, borderWidth = renderConfig.border.defaultWidth, labelColor = theme.colors.textPrimary, labelFontSize = theme.fonts.labelFontSize } = node

    const radiusTop = width / 2
    const radiusBottom = width / 2
    const ellipseHeight = height * 0.15

    ctx.fillStyle = backgroundColor
    ctx.strokeStyle = isSelected ? theme.colors.primary : (isHovered ? theme.colors.primaryHover : borderColor)
    ctx.lineWidth = isSelected ? borderWidth + 1 : borderWidth

    if (isSelected) {
      ctx.shadowColor = theme.shadows.selected
      ctx.shadowBlur = renderConfig.shadow.selectedBlur
    } else if (isHovered) {
      ctx.shadowColor = theme.shadows.hovered
      ctx.shadowBlur = renderConfig.shadow.hoveredBlur
    }

    // 圆柱体侧面
    ctx.beginPath()
    ctx.moveTo(x, y + ellipseHeight)
    ctx.lineTo(x, y + height - ellipseHeight)
    ctx.ellipse(x, y + height - ellipseHeight, radiusBottom, ellipseHeight, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    // 底面椭圆（阴影面）
    ctx.beginPath()
    ctx.ellipse(x, y + height - ellipseHeight, radiusBottom, ellipseHeight, 0, 0, Math.PI)
    ctx.fillStyle = this.adjustColor(backgroundColor, -30)
    ctx.fill()
    ctx.stroke()

    // 顶面椭圆
    ctx.beginPath()
    ctx.moveTo(x, y + ellipseHeight)
    ctx.lineTo(x, y + height - ellipseHeight)
    ctx.ellipse(x, y + ellipseHeight, radiusTop, ellipseHeight, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    // 顶面椭圆（高光面）
    ctx.beginPath()
    ctx.ellipse(x, y + ellipseHeight, radiusTop, ellipseHeight, 0, 0, Math.PI)
    ctx.fillStyle = this.adjustColor(backgroundColor, 30)
    ctx.fill()
    ctx.stroke()

    ctx.shadowBlur = 0

    if (node.label) {
      ctx.font = `${labelFontSize}px ${theme.fonts.fontFamily}`
      ctx.fillStyle = labelColor
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(node.label, x, y + height / 2)
    }
  }

  /**
   * 渲染球体节点
   */
  private renderSphereNode(node: DAGNodeSphere, isSelected: boolean, isHovered: boolean): void {
    const { ctx } = this
    const theme = getTheme()
    const renderConfig = getRenderConfig()
    const cx = node.x + node.width / 2
    const cy = node.y + node.height / 2
    const r = Math.min(node.width, node.height) / 2
    const { backgroundColor = theme.colors.primaryBg, borderColor = theme.colors.primary, borderWidth = renderConfig.border.defaultWidth, labelColor = theme.colors.textPrimary, labelFontSize = theme.fonts.labelFontSize } = node

    // 创建径向渐变
    const gradient = ctx.createRadialGradient(
      cx - r * 0.3, cy - r * 0.3, r * 0.1,
      cx, cy, r
    )
    gradient.addColorStop(0, this.adjustColor(backgroundColor, 40))
    gradient.addColorStop(0.5, backgroundColor)
    gradient.addColorStop(1, this.adjustColor(backgroundColor, -40))

    ctx.fillStyle = gradient
    ctx.strokeStyle = isSelected ? theme.colors.primary : (isHovered ? theme.colors.primaryHover : borderColor)
    ctx.lineWidth = isSelected ? borderWidth + 1 : borderWidth

    if (isSelected) {
      ctx.shadowColor = theme.shadows.selected
      ctx.shadowBlur = 15
    } else if (isHovered) {
      ctx.shadowColor = theme.shadows.hovered
      ctx.shadowBlur = 10
    }

    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    ctx.shadowBlur = 0

    // 高光点
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(cx - r * 0.3, cy - r * 0.3, r * 0.2, 0, Math.PI * 2)
    ctx.stroke()

    if (node.label) {
      ctx.font = `${labelFontSize}px ${theme.fonts.fontFamily}`
      ctx.fillStyle = labelColor
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(node.label, cx, cy)
    }
  }

  /**
   * 渲染多面体节点
   */
  private renderPolyhedronNode(node: DAGNodePolyhedron, isSelected: boolean, isHovered: boolean): void {
    const { ctx } = this
    const theme = getTheme()
    const renderConfig = getRenderConfig()
    const cx = node.x + node.width / 2
    const cy = node.y + node.height / 2
    const r = Math.min(node.width, node.height) / 2
    const { polyhedronType, backgroundColor = theme.colors.primaryBg, borderColor = theme.colors.primary, borderWidth = renderConfig.border.defaultWidth, labelColor = theme.colors.textPrimary, labelFontSize = theme.fonts.labelFontSize } = node

    const faces = this.getPolyhedronFaces(polyhedronType, cx, cy, r)

    ctx.strokeStyle = isSelected ? theme.colors.primary : (isHovered ? theme.colors.primaryHover : borderColor)
    ctx.lineWidth = isSelected ? borderWidth + 1 : borderWidth

    if (isSelected) {
      ctx.shadowColor = theme.shadows.selected
      ctx.shadowBlur = renderConfig.shadow.selectedBlur
    } else if (isHovered) {
      ctx.shadowColor = theme.shadows.hovered
      ctx.shadowBlur = renderConfig.shadow.hoveredBlur
    }

    faces.forEach((face, index) => {
      const shade = this.adjustColor(backgroundColor, (index % 3 - 1) * 20)
      ctx.fillStyle = shade
      ctx.beginPath()
      ctx.moveTo(face[0].x, face[0].y)
      face.slice(1).forEach(point => ctx.lineTo(point.x, point.y))
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    })

    ctx.shadowBlur = 0

    if (node.label) {
      ctx.font = `${labelFontSize}px ${theme.fonts.fontFamily}`
      ctx.fillStyle = labelColor
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(node.label, cx, cy)
    }
  }

  /**
   * 渲染卡片节点
   */
  private renderCardNode(node: DAGNodeCard, isSelected: boolean, isHovered: boolean): void {
    const { ctx } = this
    const theme = getTheme()
    const renderConfig = getRenderConfig()
    const {
      x, y, width,
      backgroundColor = theme.colors.background,
      borderColor = theme.colors.border,
      borderWidth = 1,
      borderRadius = renderConfig.border.cardRadius,
      shadow = true,
      shadowColor = theme.shadows.card,
      shadowBlur = renderConfig.shadow.cardBlur,
      shadowOffsetX = renderConfig.shadow.cardOffsetX,
      shadowOffsetY = renderConfig.shadow.cardOffsetY
    } = node

    const padding = 12
    let headerHeight = node.headerHeight || 0
    let footerHeight = node.footerHeight || 0
    const iconSize = node.icon ? (node.iconSize || 40) : 0
    const avatarSize = node.avatar ? (node.avatarSize || 30) : 0

    // 计算头部高度（基于内容）
    let calculatedHeaderHeight = headerHeight
    if (headerHeight > 0 && node.headerText) {
      const headerFontSize = node.headerFontSize || theme.fonts.titleFontSize
      const headerLineHeight = headerFontSize * 1.2
      const headerMaxTextWidth = width - padding * 2 - (node.avatar && node.avatarPosition === 'header-left' ? avatarSize + 8 : 0)

      ctx.font = `bold ${headerFontSize}px ${theme.fonts.fontFamily}`
      const textLines = this.wrapTextToLines(ctx, node.headerText, headerMaxTextWidth)
      const requiredHeaderHeight = textLines.length * headerLineHeight + padding
      calculatedHeaderHeight = Math.max(calculatedHeaderHeight, requiredHeaderHeight)
    }

    // 计算内容高度（自动尺寸）
    let calculatedContentHeight = padding * 2
    if (calculatedHeaderHeight > 0) calculatedContentHeight += calculatedHeaderHeight + padding
    if (iconSize > 0) calculatedContentHeight += iconSize + 8

    // 计算标题高度
    if (node.title) {
      ctx.font = `${node.titleFontWeight === 'bold' ? 'bold ' : ''}${node.titleFontSize || theme.fonts.titleFontSize}px ${theme.fonts.fontFamily}`
      const titleLineHeight = node.titleFontSize || theme.fonts.titleFontSize
      const titleWidth = width - padding * 2 - (iconSize > 0 ? iconSize + 8 : 0)
      const titleLines = this.wrapTextToLines(ctx, node.title, titleWidth)
      calculatedContentHeight += titleLineHeight * titleLines.length + 6
    }

    // 计算描述高度
    if (node.description) {
      const descLineHeight = node.descriptionFontSize || theme.fonts.descriptionFontSize
      const maxLines = node.descriptionMaxLines || 3
      const descWidth = width - padding * 2 - (iconSize > 0 ? iconSize + 8 : 0)
      ctx.font = `${descLineHeight}px ${theme.fonts.fontFamily}`
      const descLines = this.wrapTextToLines(ctx, node.description, descWidth)
      const actualLines = Math.min(descLines.length, maxLines)
      calculatedContentHeight += descLineHeight * actualLines + 8
    }

    // 计算按钮高度
    if (node.buttons && node.buttons.length > 0) {
      calculatedContentHeight += 8 + renderConfig.button.height + 8
    }

    // 添加底部高度
    if (footerHeight > 0) calculatedContentHeight += footerHeight + padding

    // 计算总高度（当未提供高度时使用计算的内容高度）
    const calculatedHeight = node.height !== undefined ? Math.max(node.height, calculatedContentHeight) : calculatedContentHeight

    // 更新节点高度以供外部访问
    node.height = calculatedHeight

    // 初始化按钮边界存储
    node._buttonBounds = []

    // 绘制阴影
    if (shadow) {
      ctx.shadowColor = shadowColor
      ctx.shadowBlur = isSelected ? shadowBlur + 5 : (isHovered ? (node.hoverShadowBlur || shadowBlur + 3) : shadowBlur)
      ctx.shadowOffsetX = shadowOffsetX
      ctx.shadowOffsetY = isSelected ? shadowOffsetY + 3 : shadowOffsetY
    }

    // 绘制主卡片背景
    if (node.gradient) {
      const angle = (node.gradient.angle || 0) * Math.PI / 180
      const gradient = ctx.createLinearGradient(
        x, y,
        x + width * Math.cos(angle), y + calculatedHeight * Math.sin(angle)
      )
      gradient.addColorStop(0, node.gradient.start)
      gradient.addColorStop(1, node.gradient.end)
      ctx.fillStyle = gradient
    } else {
      ctx.fillStyle = isHovered ? (node.hoverBackgroundColor || backgroundColor) : backgroundColor
    }

    ctx.beginPath()
    if (borderRadius > 0) {
      ctx.roundRect(x, y, width, calculatedHeight, borderRadius)
    } else {
      ctx.rect(x, y, width, calculatedHeight)
    }
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = 0

    // 绘制头部
    if (calculatedHeaderHeight > 0) {
      this.renderCardHeader(node, x, y, width, calculatedHeaderHeight, padding, borderRadius, avatarSize)
    }

    // 绘制图标
    if (node.icon) {
      const iconX = node.iconPosition === 'right' ? x + width - iconSize - padding : x + padding
      const iconY = y + calculatedHeaderHeight + padding
      this.imageLoader.drawImage(this.ctx, node.icon, iconX, iconY, iconSize, iconSize)
    }

    // 绘制内容区域
    const contentX = node.icon ? (node.iconPosition === 'right' ? x + padding : x + padding + iconSize + 8) : x + padding
    const contentWidth = node.icon ? (width - iconSize - padding * 3) : (width - padding * 2)
    let currentY = y + calculatedHeaderHeight + padding

    // 绘制标题
    if (node.title) {
      ctx.font = `${node.titleFontWeight === 'bold' ? 'bold ' : ''}${node.titleFontSize || theme.fonts.titleFontSize}px ${theme.fonts.fontFamily}`
      ctx.fillStyle = node.titleColor || theme.colors.textPrimary
      ctx.textAlign = 'left'
      ctx.textBaseline = 'top'
      this.wrapText(ctx, node.title, contentX, currentY, contentWidth, node.titleFontSize || theme.fonts.titleFontSize)
      currentY += (node.titleFontSize || theme.fonts.titleFontSize) + 6
    }

    // 绘制描述
    if (node.description) {
      const maxLines = node.descriptionMaxLines || 3
      ctx.font = `${node.descriptionFontSize || theme.fonts.descriptionFontSize}px ${theme.fonts.fontFamily}`
      ctx.fillStyle = node.descriptionColor || theme.colors.textTertiary
      ctx.textAlign = 'left'
      ctx.textBaseline = 'top'
      const descLineHeight = (node.descriptionFontSize || theme.fonts.descriptionFontSize) * 1.5
      this.wrapTextWithMaxLines(ctx, node.description, contentX, currentY, contentWidth, descLineHeight, maxLines)
      currentY += descLineHeight * maxLines + 8
    }

    // 绘制按钮
    if (node.buttons && node.buttons.length > 0) {
      this.renderCardButtons(node, x, y, width, calculatedHeight, padding, contentX, currentY, contentWidth)
    }

    // 绘制底部
    if (footerHeight > 0 && node.footerText) {
      this.renderCardFooter(node, x, y, width, calculatedHeight, footerHeight, padding, borderRadius)
    }

    // 绘制卡片边框
    ctx.strokeStyle = isSelected ? theme.colors.primary : (isHovered ? (node.hoverBorderColor || theme.colors.primaryHover) : borderColor)
    ctx.lineWidth = isSelected ? borderWidth + 2 : borderWidth

    ctx.beginPath()
    if (borderRadius > 0) {
      ctx.roundRect(x, y, width, calculatedHeight, borderRadius)
    } else {
      ctx.rect(x, y, width, calculatedHeight)
    }
    ctx.stroke()

    // 绘制标签
    if (node.label) {
      ctx.font = `${node.labelFontSize || theme.fonts.descriptionFontSize}px ${theme.fonts.fontFamily}`
      ctx.fillStyle = node.labelColor || theme.colors.textSecondary
      ctx.textAlign = 'center'
      ctx.textBaseline = 'bottom'
      ctx.fillText(node.label, x + width / 2, y + calculatedHeight - 4)
    }
  }

  /**
   * 渲染卡片头部
   */
  private renderCardHeader(
    node: DAGNodeCard,
    x: number,
    y: number,
    width: number,
    headerHeight: number,
    padding: number,
    borderRadius: number,
    avatarSize: number
  ): void {
    const { ctx } = this
    const theme = getTheme()

    ctx.beginPath()
    if (borderRadius > 0) {
      ctx.roundRect(x, y, width, headerHeight, [borderRadius, borderRadius, 0, 0])
    } else {
      ctx.rect(x, y, width, headerHeight)
    }

    if (node.headerGradient) {
      const angle = (node.headerGradient.angle || 0) * Math.PI / 180
      const gradient = ctx.createLinearGradient(
        x, y,
        x + width * Math.cos(angle), y + headerHeight * Math.sin(angle)
      )
      gradient.addColorStop(0, node.headerGradient.start)
      gradient.addColorStop(1, node.headerGradient.end)
      ctx.fillStyle = gradient
    } else {
      ctx.fillStyle = node.headerColor || theme.colors.primary
    }
    ctx.fill()

    // 绘制头部元素
    const fontSize = node.headerFontSize || theme.fonts.titleFontSize
    const lineHeight = fontSize * 1.2
    const maxTextWidth = width - padding * 2 - (node.avatar && node.avatarPosition === 'header-left' ? avatarSize + 8 : 0)
    let currentTextY = y + (headerHeight - lineHeight) / 2
    let contentX = x + padding

    // 绘制左侧头像
    if (node.avatar && node.avatarPosition === 'header-left') {
      const avatarX = x + padding
      const avatarY = y + (headerHeight - avatarSize) / 2

      ctx.beginPath()
      ctx.arc(avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'
      ctx.fill()

      ctx.save()
      ctx.beginPath()
      ctx.arc(avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2)
      ctx.clip()
      this.imageLoader.drawImage(this.ctx, node.avatar, avatarX, avatarY, avatarSize, avatarSize)
      ctx.restore()

      contentX = avatarX + avatarSize + 8
    }

    // 绘制头部文本
    if (node.headerText) {
      ctx.font = `bold ${fontSize}px ${theme.fonts.fontFamily}`
      ctx.fillStyle = node.headerTextColor || theme.colors.background
      ctx.textAlign = 'left'
      ctx.textBaseline = 'top'

      const textLines = this.wrapTextToLines(ctx, node.headerText, maxTextWidth)
      const maxLines = Math.floor(headerHeight / lineHeight)

      for (let i = 0; i < Math.min(textLines.length, maxLines); i++) {
        ctx.fillText(textLines[i], contentX, currentTextY)
        currentTextY += lineHeight
      }

      // 绘制状态指示器
      if (node.status && textLines.length > 0) {
        const lastLineWidth = ctx.measureText(textLines[textLines.length - 1]).width
        const statusX = contentX + lastLineWidth + 12
        const statusY = y + headerHeight / 2

        ctx.fillStyle = getStatusColor(node.status)
        ctx.beginPath()
        ctx.arc(statusX, statusY, 4, 0, Math.PI * 2)
        ctx.fill()

        if (node.statusText) {
          ctx.font = `${theme.fonts.smallFontSize}px ${theme.fonts.fontFamily}`
          ctx.fillStyle = theme.colors.background
          ctx.textAlign = 'left'
          ctx.textBaseline = 'middle'
          ctx.fillText(node.statusText, statusX + 12, statusY)
        }
      }
    }

    // 绘制右侧头像
    if (node.avatar && node.avatarPosition === 'header-right') {
      const avatarX = x + width - avatarSize - padding
      const avatarY = y + (headerHeight - avatarSize) / 2

      ctx.beginPath()
      ctx.arc(avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'
      ctx.fill()

      ctx.save()
      ctx.beginPath()
      ctx.arc(avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2)
      ctx.clip()
      this.imageLoader.drawImage(this.ctx, node.avatar, avatarX, avatarY, avatarSize, avatarSize)
      ctx.restore()
    }

    // 绘制徽章
    if (node.badge && (node.badgePosition === 'header-left' || node.badgePosition === 'header-right')) {
      const badgeWidth = node.badge.length * 7 + 14
      const badgeHeight = 18
      const badgeX = node.badgePosition === 'header-right' ? x + width - badgeWidth - padding : x + padding
      const badgeY = y + (headerHeight - badgeHeight) / 2

      ctx.fillStyle = node.badgeBackgroundColor || theme.colors.background
      ctx.beginPath()
      ctx.roundRect(badgeX, badgeY, badgeWidth, badgeHeight, 4)
      ctx.fill()

      ctx.font = `bold 10px ${theme.fonts.fontFamily}`
      ctx.fillStyle = node.badgeColor || theme.colors.primary
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(node.badge, badgeX + badgeWidth / 2, badgeY + badgeHeight / 2)
    }
  }

  /**
   * 渲染卡片按钮
   */
  private renderCardButtons(
    node: DAGNodeCard,
    x: number,
    _y: number,
    width: number,
    _calculatedHeight: number,
    padding: number,
    contentX: number,
    currentY: number,
    _contentWidth: number
  ): void {
    const { ctx } = this
    const theme = getTheme()
    const renderConfig = getRenderConfig()

    const buttonHeight = renderConfig.button.height
    const buttonGap = renderConfig.button.gap
    const buttonPaddingX = renderConfig.button.paddingX

    // 分离按钮位置
    const leftButtons = node.buttons!.filter(b => b.position === 'left' || !b.position)
    const centerButtons = node.buttons!.filter(b => b.position === 'center')
    const rightButtons = node.buttons!.filter(b => b.position === 'right')

    // 计算按钮宽度
    const buttonWidths = node.buttons!.map(btn => ({
      btn,
      width: ctx.measureText(btn.text).width + buttonPaddingX * 2
    }))

    // 计算各区域总宽度
    const centerTotalWidth = centerButtons.reduce((sum, btn) => {
      const bw = buttonWidths.find(b => b.btn === btn)?.width || 0
      return sum + bw + (sum > 0 ? buttonGap : 0)
    }, 0)

    const rightTotalWidth = rightButtons.reduce((sum, btn) => {
      const bw = buttonWidths.find(b => b.btn === btn)?.width || 0
      return sum + bw + (sum > 0 ? buttonGap : 0)
    }, 0)

    const availableWidth = width - padding * 2
    let buttonY = currentY + 8

    // 构建按钮布局
    const buttonLayouts: Array<{ button: CardButton; x: number; y: number; width: number; height: number }> = []

    // 左侧按钮
    let currentX = contentX
    leftButtons.forEach(btn => {
      const bw = buttonWidths.find(b => b.btn === btn)?.width || 0
      buttonLayouts.push({ button: btn, x: currentX, y: buttonY, width: bw, height: buttonHeight })
      currentX += bw + buttonGap
    })

    // 中间按钮
    const centerStartX = contentX + (availableWidth - centerTotalWidth) / 2
    currentX = centerStartX
    centerButtons.forEach(btn => {
      const bw = buttonWidths.find(b => b.btn === btn)?.width || 0
      buttonLayouts.push({ button: btn, x: currentX, y: buttonY, width: bw, height: buttonHeight })
      currentX += bw + buttonGap
    })

    // 右侧按钮
    const rightStartX = x + width - padding - rightTotalWidth
    currentX = rightStartX
    rightButtons.forEach(btn => {
      const bw = buttonWidths.find(b => b.btn === btn)?.width || 0
      buttonLayouts.push({ button: btn, x: currentX, y: buttonY, width: bw, height: buttonHeight })
      currentX += bw + buttonGap
    })

    // 检查重叠，必要时使用简单左对齐布局
    const hasOverlap = (() => {
      const leftEnd = leftButtons.length > 0
        ? buttonLayouts[leftButtons.length - 1].x + buttonLayouts[leftButtons.length - 1].width
        : contentX
      const centerStart = centerButtons.length > 0 ? centerStartX : -1
      const centerEnd = centerButtons.length > 0
        ? centerStartX + centerTotalWidth
        : -1
      const rightStart = rightButtons.length > 0 ? rightStartX : -1

      return (centerStart >= 0 && leftEnd > centerStart) || (rightStart >= 0 && (centerEnd > rightStart || (centerEnd < 0 && leftEnd > rightStart)))
    })()

    if (hasOverlap) {
      buttonLayouts.length = 0
      currentX = contentX
      node.buttons!.forEach(btn => {
        const bw = buttonWidths.find(b => b.btn === btn)?.width || 0
        if (currentX + bw > x + width - padding) {
          buttonY += buttonHeight + buttonGap
          currentX = contentX
        }
        buttonLayouts.push({ button: btn, x: currentX, y: buttonY, width: bw, height: buttonHeight })
        currentX += bw + buttonGap
      })
    }

    // 绘制按钮
    buttonLayouts.forEach(({ button, x: btnX, y: btnY, width: btnWidth, height: btnHeight }) => {
      // 存储按钮边界
      node._buttonBounds!.push({
        id: button.id,
        text: button.text,
        x: btnX,
        y: btnY,
        width: btnWidth,
        height: btnHeight
      })

      const isButtonHovered = node._hoveredButtonId === button.id

      // 绘制按钮背景
      if (isButtonHovered && !button.disabled) {
        ctx.fillStyle = button.hoverBackgroundColor || this.adjustColor(button.backgroundColor || theme.colors.primary, -20)
        ctx.strokeStyle = button.hoverBackgroundColor ? button.hoverBackgroundColor : this.adjustColor(button.backgroundColor || theme.colors.primary, -30)
      } else {
        ctx.fillStyle = button.backgroundColor || theme.colors.primary
        ctx.strokeStyle = button.borderColor || this.adjustColor(button.backgroundColor || theme.colors.primary, -20)
      }

      if (button.disabled) {
        ctx.globalAlpha = 0.5
      }

      if (button.loading) {
        ctx.globalAlpha = 0.7
      }

      ctx.lineWidth = 1
      ctx.beginPath()
      const btnRadius = button.borderRadius || renderConfig.border.buttonRadius
      if (btnRadius > 0) {
        ctx.roundRect(btnX, btnY, btnWidth, btnHeight, btnRadius)
      } else {
        ctx.rect(btnX, btnY, btnWidth, btnHeight)
      }
      ctx.fill()
      ctx.stroke()

      // 绘制加载指示器或按钮文本
      if (button.loading) {
        const centerX = btnX + btnWidth / 2
        const centerY = btnY + btnHeight / 2
        const radius = Math.min(btnWidth, btnHeight) / 4

        ctx.strokeStyle = theme.colors.background
        ctx.lineWidth = 2
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 1.5)
        ctx.stroke()
      } else {
        ctx.font = `${button.fontWeight === 'bold' ? 'bold ' : ''}${button.fontSize || theme.fonts.descriptionFontSize}px ${theme.fonts.fontFamily}`
        ctx.fillStyle = isButtonHovered ? (button.hoverTextColor || theme.colors.background) : (button.textColor || theme.colors.background)
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(button.text, btnX + btnWidth / 2, btnY + btnHeight / 2)
      }

      ctx.globalAlpha = 1
    })
  }

  /**
   * 渲染卡片底部
   */
  private renderCardFooter(
    node: DAGNodeCard,
    x: number,
    y: number,
    width: number,
    calculatedHeight: number,
    footerHeight: number,
    padding: number,
    borderRadius: number
  ): void {
    const { ctx } = this
    const theme = getTheme()
    const footerY = y + calculatedHeight - footerHeight

    ctx.save()
    ctx.beginPath()
    if (borderRadius > 0) {
      ctx.roundRect(x, footerY, width, footerHeight, [0, 0, borderRadius, borderRadius])
    } else {
      ctx.rect(x, footerY, width, footerHeight)
    }
    ctx.clip()

    ctx.fillStyle = node.footerBackgroundColor || theme.colors.backgroundSecondary
    ctx.fillRect(x, footerY, width, footerHeight)

    ctx.font = `${theme.fonts.smallFontSize}px ${theme.fonts.fontFamily}`
    ctx.fillStyle = node.footerColor || theme.colors.textTertiary
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillText(node.footerText!, x + padding, footerY + footerHeight / 2, width - padding * 2)

    ctx.restore()
  }

  /**
   * 调整颜色亮度
   */
  adjustColor(color: string, amount: number): string {
    const hex = color.replace('#', '')
    const num = parseInt(hex, 16)
    const r = Math.max(0, Math.min(255, (num >> 16) + amount))
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amount))
    const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amount))
    return `#${(r << 16 | g << 8 | b).toString(16).padStart(6, '0')}`
  }

  /**
   * 获取多面体面
   */
  private getPolyhedronFaces(type: string, cx: number, cy: number, r: number): Array<Array<{ x: number; y: number }>> {
    switch (type) {
    case 'tetrahedron': {
      const h = r * 0.866
      return [
        [
          { x: cx, y: cy - h },
          { x: cx - r, y: cy + h * 0.5 },
          { x: cx + r, y: cy + h * 0.5 }
        ]
      ]
    }
    case 'octahedron': {
      return [
        [
          { x: cx, y: cy - r },
          { x: cx - r, y: cy },
          { x: cx, y: cy + r }
        ],
        [
          { x: cx, y: cy - r },
          { x: cx, y: cy + r },
          { x: cx + r, y: cy }
        ]
      ]
    }
    case 'icosahedron': {
      const angles = []
      for (let i = 0; i < 5; i++) {
        angles.push((i * 2 * Math.PI) / 5 - Math.PI / 2)
      }
      const points = angles.map(a => ({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }))
      const center = { x: cx, y: cy }
      return points.map((p, i) => [center, p, points[(i + 1) % 5]])
    }
    case 'dodecahedron':
    default: {
      const angles = []
      for (let i = 0; i < 5; i++) {
        angles.push((i * 2 * Math.PI) / 5 - Math.PI / 2)
      }
      const outerR = r
      const innerR = r * 0.6
      const points = angles.map((a, i) => ({
        x: cx + (i % 2 === 0 ? outerR : innerR) * Math.cos(a),
        y: cy + (i % 2 === 0 ? outerR : innerR) * Math.sin(a)
      }))
      return [points]
    }
    }
  }

  /**
   * 文本换行（带最大行数）
   */
  private wrapTextWithMaxLines(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    maxWidth: number,
    lineHeight: number,
    maxLines: number
  ): void {
    const chars = Array.from(text)
    const charWidths: number[] = []

    for (const char of chars) {
      const width = ctx.measureText(char).width
      charWidths.push(width)
    }

    let currentY = y
    let lineStart = 0
    let lineWidth = 0

    for (let i = 0; i < chars.length; i++) {
      const charWidth = charWidths[i]

      if (lineWidth + charWidth > maxWidth && lineWidth > 0) {
        const lineText = chars.slice(lineStart, i).join('')
        ctx.fillText(lineText, x, currentY)
        currentY += lineHeight
        lineStart = i
        lineWidth = charWidth

        if (currentY > y + lineHeight * (maxLines - 1)) {
          const remainingText = chars.slice(lineStart).join('')
          let truncated = remainingText
          while (ctx.measureText(truncated + '...').width > maxWidth && truncated.length > 0) {
            truncated = truncated.slice(0, -1)
          }
          ctx.fillText(truncated + '...', x, currentY)
          return
        }
      } else {
        lineWidth += charWidth
      }
    }

    if (lineStart < chars.length) {
      const remainingText = chars.slice(lineStart).join('')
      ctx.fillText(remainingText, x, currentY)
    }
  }

  /**
   * 文本换行（获取行数组）
   */
  private wrapTextToLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
    const chars = Array.from(text)
    const charWidths: number[] = []

    for (const char of chars) {
      const width = ctx.measureText(char).width
      charWidths.push(width)
    }

    const lines: string[] = []
    let lineStart = 0
    let lineWidth = 0

    for (let i = 0; i < chars.length; i++) {
      const charWidth = charWidths[i]

      if (lineWidth + charWidth > maxWidth && lineWidth > 0) {
        lines.push(chars.slice(lineStart, i).join(''))
        lineStart = i
        lineWidth = charWidth
      } else {
        lineWidth += charWidth
      }
    }

    if (lineStart < chars.length) {
      lines.push(chars.slice(lineStart).join(''))
    }

    return lines
  }

  /**
   * 文本换行（简单绘制）
   */
  private wrapText(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    maxWidth: number,
    lineHeight: number
  ): void {
    const chars = Array.from(text)
    const charWidths: number[] = []

    for (const char of chars) {
      const width = ctx.measureText(char).width
      charWidths.push(width)
    }

    let currentY = y
    let lineStart = 0
    let lineWidth = 0

    for (let i = 0; i < chars.length; i++) {
      const charWidth = charWidths[i]

      if (lineWidth + charWidth > maxWidth && lineWidth > 0) {
        const lineText = chars.slice(lineStart, i).join('')
        ctx.fillText(lineText, x, currentY)
        currentY += lineHeight
        lineStart = i
        lineWidth = charWidth
      } else {
        lineWidth += charWidth
      }
    }

    if (lineStart < chars.length) {
      const remainingText = chars.slice(lineStart).join('')
      ctx.fillText(remainingText, x, currentY)
    }
  }
}
