import type { DAGNode, DAGEdge, DAGNodeCircle, DAGNodeRect, DAGNodeDouble } from '../core/types'

export interface CanvasRendererConfig {
  width: number
  height: number
  background?: string
  devicePixelRatio?: number
}

export interface InteractionCallbacks {
  onNodeClick?: (_node: DAGNode, _event: MouseEvent) => void
  onNodeDoubleClick?: (_node: DAGNode, _event: MouseEvent) => void
  onNodeDelete?: (_node: DAGNode) => void
  onSelectionChange?: (_selectedNode: DAGNode | null) => void
}

export class CanvasRenderer {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private config: CanvasRendererConfig

  private nodes: DAGNode[] = []
  private edges: DAGEdge[] = []
  private selectedNode: DAGNode | null = null
  private hoveredNode: DAGNode | null = null

  private isDragging = false
  private dragStartX = 0
  private dragStartY = 0
  private dragNodeStartX = 0
  private dragNodeStartY = 0

  private callbacks: InteractionCallbacks = {}

  constructor(container: HTMLElement, config: CanvasRendererConfig) {
    const dpr = config.devicePixelRatio || window.devicePixelRatio || 1

    this.canvas = document.createElement('canvas')
    this.canvas.width = config.width * dpr
    this.canvas.height = config.height * dpr
    this.canvas.style.width = `${config.width}px`
    this.canvas.style.height = `${config.height}px`
    this.canvas.style.display = 'block'
    this.canvas.style.cursor = 'default'
    this.canvas.tabIndex = 0

    const ctx = this.canvas.getContext('2d')
    if (!ctx) throw new Error('Failed to get 2D context')
    this.ctx = ctx
    this.ctx.scale(dpr, dpr)

    this.config = config
    container.appendChild(this.canvas)

    this.setupEventListeners()
  }

  private setupEventListeners(): void {
    this.canvas.addEventListener('mousedown', this.handleMouseDown.bind(this))
    this.canvas.addEventListener('mousemove', this.handleMouseMove.bind(this))
    this.canvas.addEventListener('mouseup', this.handleMouseUp.bind(this))
    this.canvas.addEventListener('dblclick', this.handleDoubleClick.bind(this))
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault())
    this.canvas.addEventListener('keydown', this.handleKeyDown.bind(this))
  }

  private handleMouseDown(e: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const clickedNode = this.hitTest(x, y)

    if (clickedNode) {
      this.selectedNode = clickedNode
      this.isDragging = true
      this.dragStartX = x
      this.dragStartY = y
      this.dragNodeStartX = clickedNode.x
      this.dragNodeStartY = clickedNode.y
      this.canvas.style.cursor = 'grabbing'

      this.callbacks.onNodeClick?.(clickedNode, e)
      this.callbacks.onSelectionChange?.(clickedNode)
      this.render(this.nodes, this.edges)
    } else {
      if (this.selectedNode !== null) {
        this.selectedNode = null
        this.callbacks.onSelectionChange?.(null)
        this.render(this.nodes, this.edges)
      }
    }
  }

  private handleMouseMove(e: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    if (this.isDragging && this.selectedNode) {
      const dx = x - this.dragStartX
      const dy = y - this.dragStartY

      this.selectedNode.x = this.dragNodeStartX + dx
      this.selectedNode.y = this.dragNodeStartY + dy

      this.render(this.nodes, this.edges)
    } else {
      const hovered = this.hitTest(x, y)
      if (hovered !== this.hoveredNode) {
        this.hoveredNode = hovered
        this.canvas.style.cursor = hovered ? 'grab' : 'default'
        this.render(this.nodes, this.edges)
      }
    }
  }

  private handleMouseUp(): void {
    if (this.isDragging) {
      this.isDragging = false
      this.canvas.style.cursor = this.selectedNode ? 'grab' : 'default'
    }
  }

  private handleDoubleClick(e: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const clickedNode = this.hitTest(x, y)
    if (clickedNode) {
      this.callbacks.onNodeDoubleClick?.(clickedNode, e)
    }
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if ((e.key === 'Delete' || e.key === 'Backspace') && this.selectedNode) {
      e.preventDefault()
      const nodeToDelete = this.selectedNode
      this.callbacks.onNodeDelete?.(nodeToDelete)
    }
  }

  private hitTest(x: number, y: number): DAGNode | null {
    for (let i = this.nodes.length - 1; i >= 0; i--) {
      const node = this.nodes[i]
      if (this.isPointInNode(x, y, node)) {
        return node
      }
    }
    return null
  }

  private isPointInNode(x: number, y: number, node: DAGNode): boolean {
    switch (node.type) {
    case 'circle': {
      const cx = node.x + node.width / 2
      const cy = node.y + node.height / 2
      const r = Math.min(node.width, node.height) / 2
      const dx = x - cx
      const dy = y - cy
      return dx * dx + dy * dy <= r * r
    }
    case 'rect':
    case 'double':
      return x >= node.x && x <= node.x + node.width &&
             y >= node.y && y <= node.y + node.height
    default:
      return false
    }
  }

  setCallbacks(callbacks: InteractionCallbacks): void {
    this.callbacks = callbacks
  }

  getSelectedNode(): DAGNode | null {
    return this.selectedNode
  }

  setSelectedNode(node: DAGNode | null): void {
    this.selectedNode = node
    this.callbacks.onSelectionChange?.(node)
    this.render(this.nodes, this.edges)
  }

  getNodes(): DAGNode[] {
    return this.nodes
  }

  getEdges(): DAGEdge[] {
    return this.edges
  }

  clearSelection(): void {
    this.selectedNode = null
    this.callbacks.onSelectionChange?.(null)
    this.render(this.nodes, this.edges)
  }

  destroy(): void {
    this.canvas.removeEventListener('mousedown', this.handleMouseDown)
    this.canvas.removeEventListener('mousemove', this.handleMouseMove)
    this.canvas.removeEventListener('mouseup', this.handleMouseUp)
    this.canvas.removeEventListener('dblclick', this.handleDoubleClick)
    this.canvas.removeEventListener('keydown', this.handleKeyDown)
    this.canvas.remove()
  }

  clear(): void {
    const { width, height, background = '#ffffff' } = this.config
    this.ctx.fillStyle = background
    this.ctx.fillRect(0, 0, width, height)
  }

  renderNodes(nodes: DAGNode[]): void {
    this.nodes = nodes
    nodes.forEach(node => this.renderNode(node))
  }

  render(nodes: DAGNode[], edges: DAGEdge[]): void {
    const selectedNodeId = this.selectedNode?.id
    const hoveredNodeId = this.hoveredNode?.id

    this.nodes = nodes
    this.edges = edges

    if (selectedNodeId) {
      this.selectedNode = nodes.find(n => n.id === selectedNodeId) || null
    }
    if (hoveredNodeId) {
      this.hoveredNode = nodes.find(n => n.id === hoveredNodeId) || null
    }

    this.clear()
    this.renderEdges(edges, nodes)
    this.renderNodes(nodes)
  }

  private renderEdges(edges: DAGEdge[], nodes: DAGNode[]): void {
    const nodeMap = new Map(nodes.map(n => [n.id, n]))

    edges.forEach(edge => {
      const sourceNode = nodeMap.get(edge.source)
      const targetNode = nodeMap.get(edge.target)

      if (sourceNode) {
        edge.sourceX = sourceNode.x + sourceNode.width / 2
        edge.sourceY = sourceNode.y + sourceNode.height / 2
      }
      if (targetNode) {
        edge.targetX = targetNode.x + targetNode.width / 2
        edge.targetY = targetNode.y + targetNode.height / 2
      }

      this.renderEdge(edge)
    })
  }

  private renderNode(node: DAGNode): void {
    const isSelected = this.selectedNode?.id === node.id
    const isHovered = this.hoveredNode?.id === node.id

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
    }
  }

  private renderCircleNode(node: DAGNodeCircle, isSelected: boolean, isHovered: boolean): void {
    const { ctx } = this
    const cx = node.x + node.width / 2
    const cy = node.y + node.height / 2
    const r = Math.min(node.width, node.height) / 2

    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fillStyle = node.backgroundColor || '#e8f4ff'
    ctx.fill()

    if (isSelected) {
      ctx.strokeStyle = '#1890ff'
      ctx.lineWidth = (node.borderWidth || 2) + 2
      ctx.shadowColor = 'rgba(24, 144, 255, 0.5)'
      ctx.shadowBlur = 10
    } else if (isHovered) {
      ctx.strokeStyle = node.borderColor || '#1890ff'
      ctx.lineWidth = (node.borderWidth || 2) + 1
      ctx.shadowColor = 'rgba(24, 144, 255, 0.3)'
      ctx.shadowBlur = 6
    } else {
      ctx.strokeStyle = node.borderColor || '#1890ff'
      ctx.lineWidth = node.borderWidth || 2
      ctx.shadowBlur = 0
    }
    ctx.stroke()
    ctx.shadowBlur = 0

    if (node.label) {
      ctx.font = `${node.labelFontSize || 14}px system-ui, sans-serif`
      ctx.fillStyle = node.labelColor || '#262626'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(node.label, cx, cy)
    }
  }

  private renderRectNode(node: DAGNodeRect, isSelected: boolean, isHovered: boolean): void {
    const { ctx } = this
    const { x, y, width, height, backgroundColor = '#ffffff', borderRadius = 8 } = node

    ctx.beginPath()
    if (borderRadius > 0) {
      ctx.roundRect(x, y, width, height, borderRadius)
    } else {
      ctx.rect(x, y, width, height)
    }

    if (isSelected) {
      ctx.fillStyle = '#e6f7ff'
      ctx.strokeStyle = '#1890ff'
      ctx.lineWidth = 3
      ctx.shadowColor = 'rgba(24, 144, 255, 0.5)'
      ctx.shadowBlur = 12
    } else if (isHovered) {
      ctx.fillStyle = backgroundColor
      ctx.strokeStyle = '#40a9ff'
      ctx.lineWidth = 2
      ctx.shadowColor = 'rgba(24, 144, 255, 0.3)'
      ctx.shadowBlur = 8
    } else {
      ctx.fillStyle = backgroundColor
      ctx.strokeStyle = '#d9d9d9'
      ctx.lineWidth = 1
      ctx.shadowBlur = 0
    }
    ctx.fill()
    ctx.stroke()
    ctx.shadowBlur = 0

    if (node.image) {
      this.drawImage(node.image, x + 8, y + 8, node.imageWidth || 32, node.imageHeight || 32)
    }

    if (node.label) {
      ctx.font = `${node.labelFontSize || 14}px system-ui, sans-serif`
      ctx.fillStyle = node.labelColor || '#262626'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const labelY = node.image ? y + height / 2 + 12 : y + height / 2
      ctx.fillText(node.label, x + width / 2, labelY)
    }

    if (node.bottomText) {
      ctx.font = '11px system-ui, sans-serif'
      ctx.fillStyle = '#888'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'bottom'
      ctx.fillText(node.bottomText, x + width / 2, y + height - 6)
    }
  }

  private renderDoubleNode(node: DAGNodeDouble, isSelected: boolean, isHovered: boolean): void {
    const { ctx } = this
    const { x, y, width, height, backgroundColor = '#ffffff', borderRadius = 8 } = node
    const halfHeight = height / 2
    const halfWidth = width / 2
    const gap = 4

    if (isSelected) {
      ctx.fillStyle = '#e6f7ff'
      ctx.strokeStyle = '#1890ff'
      ctx.lineWidth = 3
      ctx.shadowColor = 'rgba(24, 144, 255, 0.5)'
      ctx.shadowBlur = 12
    } else if (isHovered) {
      ctx.fillStyle = backgroundColor
      ctx.strokeStyle = '#40a9ff'
      ctx.lineWidth = 2
      ctx.shadowColor = 'rgba(24, 144, 255, 0.3)'
      ctx.shadowBlur = 8
    } else {
      ctx.fillStyle = backgroundColor
      ctx.strokeStyle = '#d9d9d9'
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
      this.drawImage(node.images[0], x + 8, y + 8, 24, 24)
      this.drawImage(node.images[1], x + halfWidth + gap / 2 + 8, y + 8, 24, 24)
    }

    if (node.label) {
      ctx.font = `${node.labelFontSize || 14}px system-ui, sans-serif`
      ctx.fillStyle = node.labelColor || '#262626'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(node.label, x + width / 2, y + halfHeight)
    }

    if (node.bottomTexts) {
      ctx.font = '10px system-ui, sans-serif'
      ctx.fillStyle = '#888'
      ctx.textAlign = 'center'
      ctx.fillText(node.bottomTexts[0], x + halfWidth / 2, y + height - 6)
      ctx.fillText(node.bottomTexts[1], x + halfWidth + gap / 2 + halfWidth / 2, y + height - 6)
    }
  }

  private renderEdge(edge: DAGEdge): void {
    const { ctx } = this
    const { sourceX, sourceY, targetX, targetY, strokeColor = '#1890ff', strokeWidth = 2, arrowType = 'block' } = edge

    const isConnectedToSelected =
      (this.selectedNode?.id === edge.source) ||
      (this.selectedNode?.id === edge.target)

    ctx.beginPath()
    ctx.strokeStyle = isConnectedToSelected ? '#40a9ff' : strokeColor
    ctx.lineWidth = isConnectedToSelected ? strokeWidth + 1 : strokeWidth

    if (edge.controlPoints && edge.controlPoints.length > 0) {
      ctx.moveTo(sourceX, sourceY)
      edge.controlPoints.forEach(point => ctx.lineTo(point.x, point.y))
      ctx.lineTo(targetX, targetY)
    } else {
      ctx.moveTo(sourceX, sourceY)
      ctx.lineTo(targetX, targetY)
    }

    ctx.stroke()

    if (edge.label) {
      const midX = (sourceX + targetX) / 2
      const midY = (sourceY + targetY) / 2
      ctx.font = '12px system-ui, sans-serif'
      ctx.fillStyle = '#666'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(edge.label, midX, midY - 8)
    }

    if (arrowType !== 'none') {
      this.drawArrow(sourceX, sourceY, targetX, targetY, strokeColor, arrowType, isConnectedToSelected)
    }
  }

  private drawArrow(fromX: number, fromY: number, toX: number, toY: number, color: string, type: 'block' | 'circle', isHighlighted: boolean): void {
    const { ctx } = this
    const angle = Math.atan2(toY - fromY, toX - fromX)
    const arrowLength = 12
    const arrowAngle = Math.PI / 6
    const arrowColor = isHighlighted ? '#40a9ff' : color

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
      const circleRadius = 5
      ctx.arc(toX, toY, circleRadius, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  private drawImage(src: string, x: number, y: number, w: number, h: number): void {
    const { ctx } = this
    const img = new Image()
    img.src = src
    if (img.complete) {
      ctx.drawImage(img, x, y, w, h)
    } else {
      img.onload = () => ctx.drawImage(img, x, y, w, h)
    }
  }

  getCanvas(): HTMLCanvasElement {
    return this.canvas
  }

  resize(width: number, height: number): void {
    const dpr = this.config.devicePixelRatio || window.devicePixelRatio || 1
    this.canvas.width = width * dpr
    this.canvas.height = height * dpr
    this.canvas.style.width = `${width}px`
    this.canvas.style.height = `${height}px`
    this.ctx.scale(dpr, dpr)
    this.config.width = width
    this.config.height = height
  }
}
