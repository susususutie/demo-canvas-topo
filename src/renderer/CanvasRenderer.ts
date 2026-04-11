import type { DAGNode, DAGEdge, DAGNodeCircle, DAGNodeRect, DAGNodeDouble } from '../core/types'

export interface CanvasRendererConfig {
  width: number
  height: number
  background?: string
  devicePixelRatio?: number
  enableZoom?: boolean
  enableMinimap?: boolean
  minZoom?: number
  maxZoom?: number
  zoomSpeed?: number
}

export interface InteractionCallbacks {
  onNodeClick?: (_node: DAGNode, _event: MouseEvent) => void
  onNodeDoubleClick?: (_node: DAGNode, _event: MouseEvent) => void
  onNodeDelete?: (_node: DAGNode) => void
  onSelectionChange?: (_selectedNode: DAGNode | null) => void
  onViewportChange?: (_viewport: ViewportState) => void
}

export interface ViewportState {
  scale: number
  offsetX: number
  offsetY: number
}

export interface MiniMapConfig {
  width?: number
  height?: number
  padding?: number
  backgroundColor?: string
  borderColor?: string
  viewportColor?: string
  nodeColor?: string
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

  private scale = 1
  private offsetX = 0
  private offsetY = 0
  private minZoom = 0.1
  private maxZoom = 5
  private zoomSpeed = 0.1
  private isPanning = false
  private panStartX = 0
  private panStartY = 0
  private lastPanOffsetX = 0
  private lastPanOffsetY = 0
  private enableZoom = false
  private minimapCanvas: HTMLCanvasElement | null = null
  private minimapContainer: HTMLDivElement | null = null
  private isMinimapDragging = false
  private minimapConfig: MiniMapConfig = {
    width: 150,
    height: 100,
    padding: 10,
    backgroundColor: '#ffffff',
    borderColor: '#d9d9d9',
    viewportColor: 'rgba(24, 144, 255, 0.2)',
    nodeColor: '#1890ff',
  }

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
    this.enableZoom = config.enableZoom || false
    this.minZoom = config.minZoom || 0.1
    this.maxZoom = config.maxZoom || 5
    this.zoomSpeed = config.zoomSpeed || 0.1

    container.appendChild(this.canvas)

    if (config.enableMinimap) {
      this.createMinimap(container)
    }

    this.setupEventListeners()
  }

  private createMinimap(container: HTMLElement): void {
    if (!this.minimapCanvas) {
      this.minimapContainer = document.createElement('div')
      this.minimapContainer.style.position = 'absolute'
      this.minimapContainer.style.right = '10px'
      this.minimapContainer.style.bottom = '10px'
      this.minimapContainer.style.border = `1px solid ${this.minimapConfig.borderColor}`
      this.minimapContainer.style.borderRadius = '4px'
      this.minimapContainer.style.backgroundColor = this.minimapConfig.backgroundColor || '#fff'
      this.minimapContainer.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)'
      this.minimapContainer.style.zIndex = '1000'
      this.minimapContainer.style.overflow = 'hidden'

      const mmWidth = this.minimapConfig.width || 150
      const mmHeight = this.minimapConfig.height || 100
      this.minimapContainer.style.width = `${mmWidth + 20}px`
      this.minimapContainer.style.height = `${mmHeight + 20}px`

      this.minimapCanvas = document.createElement('canvas')
      this.minimapCanvas.width = mmWidth
      this.minimapCanvas.height = mmHeight
      this.minimapCanvas.style.margin = '10px'
      this.minimapCanvas.style.cursor = 'pointer'

      this.minimapContainer.appendChild(this.minimapCanvas)
      container.appendChild(this.minimapContainer)

      this.minimapCanvas.addEventListener('mousedown', this.handleMinimapMouseDown.bind(this))
      this.minimapCanvas.addEventListener('mousemove', this.handleMinimapMouseMove.bind(this))
      this.minimapCanvas.addEventListener('mouseup', this.handleMinimapMouseUp.bind(this))
      this.minimapCanvas.addEventListener('mouseleave', this.handleMinimapMouseUp.bind(this))
    }
  }

  private handleMinimapMouseDown(e: MouseEvent): void {
    if (!this.minimapCanvas) return
    this.isMinimapDragging = true
    this.panToMinimapPosition(e.clientX, e.clientY)
  }

  private handleMinimapMouseMove(e: MouseEvent): void {
    if (!this.minimapCanvas || !this.isMinimapDragging) return
    this.panToMinimapPosition(e.clientX, e.clientY)
  }

  private handleMinimapMouseUp(): void {
    this.isMinimapDragging = false
  }

  private panToMinimapPosition(clientX: number, clientY: number): void {
    const rect = this.minimapCanvas!.getBoundingClientRect()
    const mmX = clientX - rect.left
    const mmY = clientY - rect.top

    const bounds = this.calculateContentBounds()
    if (!bounds) return

    const mmWidth = this.minimapCanvas!.width
    const mmHeight = this.minimapCanvas!.height

    const contentWidth = bounds.maxX - bounds.minX
    const contentHeight = bounds.maxY - bounds.minY

    const mmScale = Math.min(mmWidth / contentWidth, mmHeight / contentHeight) * 0.8

    const mmOffsetX = (mmWidth - contentWidth * mmScale) / 2 - bounds.minX * mmScale
    const mmOffsetY = (mmHeight - contentHeight * mmScale) / 2 - bounds.minY * mmScale

    const worldX = (mmX - mmOffsetX) / mmScale
    const worldY = (mmY - mmOffsetY) / mmScale

    this.offsetX = this.config.width / 2 - worldX * this.scale
    this.offsetY = this.config.height / 2 - worldY * this.scale

    this.callbacks.onViewportChange?.({ scale: this.scale, offsetX: this.offsetX, offsetY: this.offsetY })
    this.render(this.nodes, this.edges)
  }

  private calculateContentBounds(): { minX: number; minY: number; maxX: number; maxY: number } | null {
    if (this.nodes.length === 0) return null

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity

    this.nodes.forEach(node => {
      minX = Math.min(minX, node.x)
      minY = Math.min(minY, node.y)
      maxX = Math.max(maxX, node.x + node.width)
      maxY = Math.max(maxY, node.y + node.height)
    })

    const padding = 50
    return {
      minX: minX - padding,
      minY: minY - padding,
      maxX: maxX + padding,
      maxY: maxY + padding,
    }
  }

  private renderMinimap(): void {
    if (!this.minimapCanvas) return

    const mmCtx = this.minimapCanvas.getContext('2d')
    if (!mmCtx) return

    const mmWidth = this.minimapCanvas.width
    const mmHeight = this.minimapCanvas.height

    mmCtx.fillStyle = this.minimapConfig.backgroundColor || '#fff'
    mmCtx.fillRect(0, 0, mmWidth, mmHeight)

    const bounds = this.calculateContentBounds()
    if (!bounds) return

    const contentWidth = bounds.maxX - bounds.minX
    const contentHeight = bounds.maxY - bounds.minY

    const scaleX = mmWidth / contentWidth
    const scaleY = mmHeight / contentHeight
    const mmScale = Math.min(scaleX, scaleY) * 0.8

    const offsetX = (mmWidth - contentWidth * mmScale) / 2 - bounds.minX * mmScale
    const offsetY = (mmHeight - contentHeight * mmScale) / 2 - bounds.minY * mmScale

    this.nodes.forEach(node => {
      mmCtx.fillStyle = this.minimapConfig.nodeColor || '#1890ff'
      const x = node.x * mmScale + offsetX
      const y = node.y * mmScale + offsetY
      const w = node.width * mmScale
      const h = node.height * mmScale
      mmCtx.fillRect(x, y, w, h)
    })

    const viewX = -this.offsetX / this.scale * mmScale + offsetX
    const viewY = -this.offsetY / this.scale * mmScale + offsetY
    const viewW = this.config.width * mmScale
    const viewH = this.config.height * mmScale

    mmCtx.strokeStyle = this.minimapConfig.viewportColor || 'rgba(24, 144, 255, 0.5)'
    mmCtx.lineWidth = 2
    mmCtx.strokeRect(viewX, viewY, viewW, viewH)
    mmCtx.fillStyle = this.minimapConfig.viewportColor || 'rgba(24, 144, 255, 0.1)'
    mmCtx.fillRect(viewX, viewY, viewW, viewH)
  }

  private setupEventListeners(): void {
    this.canvas.addEventListener('mousedown', this.handleMouseDown.bind(this))
    this.canvas.addEventListener('mousemove', this.handleMouseMove.bind(this))
    this.canvas.addEventListener('mouseup', this.handleMouseUp.bind(this))
    this.canvas.addEventListener('dblclick', this.handleDoubleClick.bind(this))
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault())
    this.canvas.addEventListener('keydown', this.handleKeyDown.bind(this))

    if (this.enableZoom) {
      this.canvas.addEventListener('wheel', this.handleWheel.bind(this), { passive: false })
      this.canvas.addEventListener('mousedown', this.handlePanStart.bind(this))
    }
  }

  private handleWheel(e: WheelEvent): void {
    e.preventDefault()
    const rect = this.canvas.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top

    const zoomDelta = e.deltaY > 0 ? -this.zoomSpeed : this.zoomSpeed
    const newScale = Math.max(this.minZoom, Math.min(this.maxZoom, this.scale * (1 + zoomDelta)))

    const worldX = (mouseX - this.offsetX) / this.scale
    const worldY = (mouseY - this.offsetY) / this.scale

    this.scale = newScale

    this.offsetX = mouseX - worldX * this.scale
    this.offsetY = mouseY - worldY * this.scale

    this.callbacks.onViewportChange?.({ scale: this.scale, offsetX: this.offsetX, offsetY: this.offsetY })
    this.render(this.nodes, this.edges)
  }

  private handlePanStart(e: MouseEvent): void {
    if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
      e.preventDefault()
      this.isPanning = true
      this.panStartX = e.clientX
      this.panStartY = e.clientY
      this.lastPanOffsetX = this.offsetX
      this.lastPanOffsetY = this.offsetY
      this.canvas.style.cursor = 'grabbing'
    }
  }

  private handleMouseDown(e: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const worldX = (x - this.offsetX) / this.scale
    const worldY = (y - this.offsetY) / this.scale
    const clickedNode = this.hitTest(worldX, worldY)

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

      if (this.enableZoom) {
        this.isPanning = true
        this.panStartX = e.clientX
        this.panStartY = e.clientY
        this.lastPanOffsetX = this.offsetX
        this.lastPanOffsetY = this.offsetY
        this.canvas.style.cursor = 'grabbing'
      }
    }
  }

  private handleMouseMove(e: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    if (this.isPanning) {
      const dx = e.clientX - this.panStartX
      const dy = e.clientY - this.panStartY

      this.offsetX = this.lastPanOffsetX + dx
      this.offsetY = this.lastPanOffsetY + dy

      this.callbacks.onViewportChange?.({ scale: this.scale, offsetX: this.offsetX, offsetY: this.offsetY })
      this.render(this.nodes, this.edges)
      return
    }

    if (this.isDragging && this.selectedNode) {
      const dx = (x - this.dragStartX) / this.scale
      const dy = (y - this.dragStartY) / this.scale

      this.selectedNode.x = this.dragNodeStartX + dx
      this.selectedNode.y = this.dragNodeStartY + dy

      this.render(this.nodes, this.edges)
    } else {
      const worldX = (x - this.offsetX) / this.scale
      const worldY = (y - this.offsetY) / this.scale
      const hovered = this.hitTest(worldX, worldY)
      if (hovered !== this.hoveredNode) {
        this.hoveredNode = hovered
        this.canvas.style.cursor = hovered ? 'grab' : (this.enableZoom ? 'grab' : 'default')
        this.render(this.nodes, this.edges)
      }
    }
  }

  private handleMouseUp(): void {
    if (this.isDragging) {
      this.isDragging = false
      this.canvas.style.cursor = this.selectedNode ? 'grab' : (this.enableZoom ? 'grab' : 'default')
    }
    if (this.isPanning) {
      this.isPanning = false
      this.canvas.style.cursor = this.enableZoom ? 'grab' : 'default'
    }
  }

  private handleDoubleClick(e: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const worldX = (x - this.offsetX) / this.scale
    const worldY = (y - this.offsetY) / this.scale
    const clickedNode = this.hitTest(worldX, worldY)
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
    if (this.enableZoom) {
      this.canvas.removeEventListener('wheel', this.handleWheel)
      this.canvas.removeEventListener('mousedown', this.handlePanStart)
    }
    if (this.minimapCanvas) {
      this.minimapCanvas.remove()
      this.minimapCanvas = null
    }
    if (this.minimapContainer) {
      this.minimapContainer.remove()
      this.minimapContainer = null
    }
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

    this.ctx.save()
    this.ctx.translate(this.offsetX, this.offsetY)
    this.ctx.scale(this.scale, this.scale)

    this.renderEdges(edges, nodes)
    this.renderNodes(nodes)

    this.ctx.restore()

    this.renderMinimap()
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

  getViewport(): ViewportState {
    return { scale: this.scale, offsetX: this.offsetX, offsetY: this.offsetY }
  }

  setZoom(scale: number): void {
    const centerX = this.config.width / 2
    const centerY = this.config.height / 2
    const newScale = Math.max(this.minZoom, Math.min(this.maxZoom, scale))

    const worldX = (centerX - this.offsetX) / this.scale
    const worldY = (centerY - this.offsetY) / this.scale

    this.scale = newScale
    this.offsetX = centerX - worldX * this.scale
    this.offsetY = centerY - worldY * this.scale

    this.callbacks.onViewportChange?.({ scale: this.scale, offsetX: this.offsetX, offsetY: this.offsetY })
    this.render(this.nodes, this.edges)
  }

  zoomIn(): void {
    this.setZoom(this.scale * (1 + this.zoomSpeed))
  }

  zoomOut(): void {
    this.setZoom(this.scale * (1 - this.zoomSpeed))
  }

  fitToContent(): void {
    const bounds = this.calculateContentBounds()
    if (!bounds) return

    const contentWidth = bounds.maxX - bounds.minX
    const contentHeight = bounds.maxY - bounds.minY

    const padding = 50
    const scaleX = (this.config.width - padding * 2) / contentWidth
    const scaleY = (this.config.height - padding * 2) / contentHeight
    const newScale = Math.max(this.minZoom, Math.min(this.maxZoom, Math.min(scaleX, scaleY)))

    this.scale = newScale
    this.offsetX = (this.config.width - contentWidth * this.scale) / 2 - bounds.minX * this.scale
    this.offsetY = (this.config.height - contentHeight * this.scale) / 2 - bounds.minY * this.scale

    this.callbacks.onViewportChange?.({ scale: this.scale, offsetX: this.offsetX, offsetY: this.offsetY })
    this.render(this.nodes, this.edges)
  }

  resetZoom(): void {
    this.scale = 1
    this.offsetX = 0
    this.offsetY = 0

    this.callbacks.onViewportChange?.({ scale: this.scale, offsetX: this.offsetX, offsetY: this.offsetY })
    this.render(this.nodes, this.edges)
  }

  panTo(x: number, y: number): void {
    this.offsetX = this.config.width / 2 - x * this.scale
    this.offsetY = this.config.height / 2 - y * this.scale

    this.callbacks.onViewportChange?.({ scale: this.scale, offsetX: this.offsetX, offsetY: this.offsetY })
    this.render(this.nodes, this.edges)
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
