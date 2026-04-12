import type { DAGNode, DAGEdge, DAGNodeCircle, DAGNodeRect, DAGNodeDouble, DAGNodeCube, DAGNodeCylinder, DAGNodeSphere, DAGNodePolyhedron, DAGNodeCard, CardButton } from '../core/types'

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
  onButtonClick?: (_node: DAGNode, _buttonId: string, _buttonText: string, _event: MouseEvent) => void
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
      if (clickedNode.type === 'card') {
        const button = this.getButtonAtPosition(clickedNode as DAGNodeCard, worldX, worldY)
        if (button && !button.disabled) {
          this.callbacks.onButtonClick?.(clickedNode, button.id, button.text, e)
        }
        if (button) {
          return
        }
      }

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
        if (hovered && hovered.type === 'card') {
          this.updateButtonHoverState(hovered as DAGNodeCard, worldX, worldY)
        }
        this.canvas.style.cursor = hovered ? 'grab' : (this.enableZoom ? 'grab' : 'default')
        this.render(this.nodes, this.edges)
      } else if (hovered && hovered.type === 'card') {
        const oldHoveredButton = (hovered as DAGNodeCard)._hoveredButtonId
        this.updateButtonHoverState(hovered as DAGNodeCard, worldX, worldY)
        if (oldHoveredButton !== (hovered as DAGNodeCard)._hoveredButtonId) {
          this.render(this.nodes, this.edges)
        }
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
    case 'cube':
    case 'cylinder':
    case 'sphere':
    case 'polyhedron':
    case 'card':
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

  private renderCubeNode(node: DAGNodeCube, isSelected: boolean, isHovered: boolean): void {
    const { ctx } = this
    const { x, y, width, height, backgroundColor = '#e6f7ff', borderColor = '#1890ff', borderWidth = 2, labelColor = '#262626', labelFontSize = 14 } = node

    const offsetX = width * 0.3
    const offsetY = height * 0.3

    ctx.fillStyle = backgroundColor
    ctx.strokeStyle = isSelected ? '#1890ff' : (isHovered ? '#40a9ff' : borderColor)
    ctx.lineWidth = isSelected ? borderWidth + 1 : borderWidth

    if (isSelected) {
      ctx.shadowColor = 'rgba(24, 144, 255, 0.5)'
      ctx.shadowBlur = 12
    } else if (isHovered) {
      ctx.shadowColor = 'rgba(24, 144, 255, 0.3)'
      ctx.shadowBlur = 8
    }

    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + width, y)
    ctx.lineTo(x + width + offsetX, y - offsetY)
    ctx.lineTo(x + offsetX, y - offsetY)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x, y + height)
    ctx.lineTo(x + offsetX, y + height - offsetY)
    ctx.lineTo(x + offsetX, y - offsetY)
    ctx.closePath()
    ctx.fillStyle = this.adjustColor(backgroundColor, -20)
    ctx.fill()
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(x + width, y)
    ctx.lineTo(x + width, y + height)
    ctx.lineTo(x + width + offsetX, y + height - offsetY)
    ctx.lineTo(x + width + offsetX, y - offsetY)
    ctx.closePath()
    ctx.fillStyle = this.adjustColor(backgroundColor, 20)
    ctx.fill()
    ctx.stroke()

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
      ctx.font = `${labelFontSize}px system-ui, sans-serif`
      ctx.fillStyle = labelColor
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(node.label, x + width / 2 + offsetX * 0.5, y + height / 2 - offsetY * 0.5)
    }
  }

  private renderCylinderNode(node: DAGNodeCylinder, isSelected: boolean, isHovered: boolean): void {
    const { ctx } = this
    const { x, y, width, height, backgroundColor = '#e6f7ff', borderColor = '#1890ff', borderWidth = 2, labelColor = '#262626', labelFontSize = 14 } = node

    const radiusTop = width / 2
    const radiusBottom = width / 2
    const ellipseHeight = height * 0.15

    ctx.fillStyle = backgroundColor
    ctx.strokeStyle = isSelected ? '#1890ff' : (isHovered ? '#40a9ff' : borderColor)
    ctx.lineWidth = isSelected ? borderWidth + 1 : borderWidth

    if (isSelected) {
      ctx.shadowColor = 'rgba(24, 144, 255, 0.5)'
      ctx.shadowBlur = 12
    } else if (isHovered) {
      ctx.shadowColor = 'rgba(24, 144, 255, 0.3)'
      ctx.shadowBlur = 8
    }

    ctx.beginPath()
    ctx.moveTo(x, y + ellipseHeight)
    ctx.lineTo(x, y + height - ellipseHeight)
    ctx.ellipse(x, y + height - ellipseHeight, radiusBottom, ellipseHeight, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    ctx.beginPath()
    ctx.ellipse(x, y + height - ellipseHeight, radiusBottom, ellipseHeight, 0, 0, Math.PI)
    ctx.fillStyle = this.adjustColor(backgroundColor, -30)
    ctx.fill()
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(x, y + ellipseHeight)
    ctx.lineTo(x, y + height - ellipseHeight)
    ctx.ellipse(x, y + ellipseHeight, radiusTop, ellipseHeight, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    ctx.beginPath()
    ctx.ellipse(x, y + ellipseHeight, radiusTop, ellipseHeight, 0, 0, Math.PI)
    ctx.fillStyle = this.adjustColor(backgroundColor, 30)
    ctx.fill()
    ctx.stroke()

    ctx.shadowBlur = 0

    if (node.label) {
      ctx.font = `${labelFontSize}px system-ui, sans-serif`
      ctx.fillStyle = labelColor
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(node.label, x, y + height / 2)
    }
  }

  private renderSphereNode(node: DAGNodeSphere, isSelected: boolean, isHovered: boolean): void {
    const { ctx } = this
    const cx = node.x + node.width / 2
    const cy = node.y + node.height / 2
    const r = Math.min(node.width, node.height) / 2
    const { backgroundColor = '#e6f7ff', borderColor = '#1890ff', borderWidth = 2, labelColor = '#262626', labelFontSize = 14 } = node

    const gradient = ctx.createRadialGradient(
      cx - r * 0.3, cy - r * 0.3, r * 0.1,
      cx, cy, r
    )
    gradient.addColorStop(0, this.adjustColor(backgroundColor, 40))
    gradient.addColorStop(0.5, backgroundColor)
    gradient.addColorStop(1, this.adjustColor(backgroundColor, -40))

    ctx.fillStyle = gradient
    ctx.strokeStyle = isSelected ? '#1890ff' : (isHovered ? '#40a9ff' : borderColor)
    ctx.lineWidth = isSelected ? borderWidth + 1 : borderWidth

    if (isSelected) {
      ctx.shadowColor = 'rgba(24, 144, 255, 0.5)'
      ctx.shadowBlur = 15
    } else if (isHovered) {
      ctx.shadowColor = 'rgba(24, 144, 255, 0.3)'
      ctx.shadowBlur = 10
    }

    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    ctx.shadowBlur = 0

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(cx - r * 0.3, cy - r * 0.3, r * 0.2, 0, Math.PI * 2)
    ctx.stroke()

    if (node.label) {
      ctx.font = `${labelFontSize}px system-ui, sans-serif`
      ctx.fillStyle = labelColor
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(node.label, cx, cy)
    }
  }

  private renderPolyhedronNode(node: DAGNodePolyhedron, isSelected: boolean, isHovered: boolean): void {
    const { ctx } = this
    const cx = node.x + node.width / 2
    const cy = node.y + node.height / 2
    const r = Math.min(node.width, node.height) / 2
    const { polyhedronType, backgroundColor = '#e6f7ff', borderColor = '#1890ff', borderWidth = 2, labelColor = '#262626', labelFontSize = 14 } = node

    const faces = this.getPolyhedronFaces(polyhedronType, cx, cy, r)

    ctx.strokeStyle = isSelected ? '#1890ff' : (isHovered ? '#40a9ff' : borderColor)
    ctx.lineWidth = isSelected ? borderWidth + 1 : borderWidth

    if (isSelected) {
      ctx.shadowColor = 'rgba(24, 144, 255, 0.5)'
      ctx.shadowBlur = 12
    } else if (isHovered) {
      ctx.shadowColor = 'rgba(24, 144, 255, 0.3)'
      ctx.shadowBlur = 8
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
      ctx.font = `${labelFontSize}px system-ui, sans-serif`
      ctx.fillStyle = labelColor
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(node.label, cx, cy)
    }
  }

  private adjustColor(color: string, amount: number): string {
    const hex = color.replace('#', '')
    const num = parseInt(hex, 16)
    const r = Math.max(0, Math.min(255, (num >> 16) + amount))
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amount))
    const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amount))
    return `#${(r << 16 | g << 8 | b).toString(16).padStart(6, '0')}`
  }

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

  private renderCardNode(node: DAGNodeCard, isSelected: boolean, isHovered: boolean): void {
    const { ctx } = this
    const {
      x, y, width, height,
      backgroundColor = '#ffffff',
      borderColor = '#d9d9d9',
      borderWidth = 1,
      borderRadius = 8,
      shadow = true,
      shadowColor = 'rgba(0, 0, 0, 0.1)',
      shadowBlur = 10,
      shadowOffsetX = 0,
      shadowOffsetY = 2
    } = node

     const padding = 12
     let headerHeight = node.headerHeight || 0
     let footerHeight = node.footerHeight || 0
     const iconSize = node.icon ? (node.iconSize || 40) : 0

     // Store button bounds for hit testing
     node._buttonBounds = []

    // Draw shadow
    if (shadow) {
      ctx.shadowColor = shadowColor
      ctx.shadowBlur = isSelected ? shadowBlur + 5 : (isHovered ? (node.hoverShadowBlur || shadowBlur + 3) : shadowBlur)
      ctx.shadowOffsetX = shadowOffsetX
      ctx.shadowOffsetY = isSelected ? shadowOffsetY + 3 : shadowOffsetY
    }

    // Draw main card background
    if (node.gradient) {
      const angle = (node.gradient.angle || 0) * Math.PI / 180
      const gradient = ctx.createLinearGradient(
        x, y,
        x + width * Math.cos(angle), y + height * Math.sin(angle)
      )
      gradient.addColorStop(0, node.gradient.start)
      gradient.addColorStop(1, node.gradient.end)
      ctx.fillStyle = gradient
    } else {
      ctx.fillStyle = isHovered ? (node.hoverBackgroundColor || backgroundColor) : backgroundColor
    }

    ctx.strokeStyle = isSelected ? '#1890ff' : (isHovered ? (node.hoverBorderColor || '#40a9ff') : borderColor)
    ctx.lineWidth = isSelected ? borderWidth + 2 : borderWidth

    ctx.beginPath()
    if (borderRadius > 0) {
      ctx.roundRect(x, y, width, height, borderRadius)
    } else {
      ctx.rect(x, y, width, height)
    }
    ctx.fill()
    ctx.stroke()
    ctx.shadowBlur = 0
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = 0

    // Draw header if exists
    if (headerHeight > 0) {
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
          x + width * Math.cos(angle), y + height * Math.sin(angle)
        )
        gradient.addColorStop(0, node.headerGradient.start)
        gradient.addColorStop(1, node.headerGradient.end)
        ctx.fillStyle = gradient
      } else {
        ctx.fillStyle = node.headerColor || '#1890ff'
      }
      ctx.fill()

      // Draw header text
      if (node.headerText) {
        ctx.font = `bold ${node.headerFontSize || 14}px system-ui, sans-serif`
        ctx.fillStyle = node.headerTextColor || '#ffffff'
        ctx.textAlign = 'left'
        ctx.textBaseline = 'middle'
        ctx.fillText(node.headerText, x + padding, y + headerHeight / 2, width - padding * 2)
      }

      // Draw status indicator in header
      if (node.status) {
        const statusX = x + padding
        const statusY = y + headerHeight / 2

        ctx.fillStyle = this.getStatusColor(node.status)
        ctx.beginPath()
        ctx.arc(statusX, statusY, 4, 0, Math.PI * 2)
        ctx.fill()

        if (node.statusText) {
          ctx.font = '11px system-ui, sans-serif'
          ctx.fillStyle = '#ffffff'
          ctx.textAlign = 'left'
          ctx.textBaseline = 'middle'
          ctx.fillText(node.statusText, statusX + 12, statusY)
        }
      }

      // Draw badge in header
      if (node.badge && (node.badgePosition === 'header-left' || node.badgePosition === 'header-right')) {
        const badgeWidth = node.badge.length * 7 + 14
        const badgeHeight = 18
        const badgeX = node.badgePosition === 'header-right' ? x + width - badgeWidth - padding : x + padding
        const badgeY = y + (headerHeight - badgeHeight) / 2

        ctx.fillStyle = node.badgeBackgroundColor || '#ffffff'
        ctx.beginPath()
        ctx.roundRect(badgeX, badgeY, badgeWidth, badgeHeight, 4)
        ctx.fill()

        ctx.font = 'bold 10px system-ui, sans-serif'
        ctx.fillStyle = node.badgeColor || '#1890ff'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(node.badge, badgeX + badgeWidth / 2, badgeY + badgeHeight / 2)
      }
    }

    // Draw icon if exists
    if (node.icon) {
      const iconX = node.iconPosition === 'right' ? x + width - iconSize - padding : x + padding
      const iconY = y + headerHeight + padding

      this.drawImage(node.icon, iconX, iconY, iconSize, iconSize)
    }

    // Draw content area
    let contentX = node.icon ? (node.iconPosition === 'right' ? x + padding : x + padding + iconSize + 8) : x + padding
    let contentWidth = node.icon ? (width - iconSize - padding * 3) : (width - padding * 2)
    let currentY = y + headerHeight + padding

    // Draw title
    if (node.title) {
      ctx.font = `${node.titleFontWeight === 'bold' ? 'bold ' : ''}${node.titleFontSize || 14}px system-ui, sans-serif`
      ctx.fillStyle = node.titleColor || '#262626'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'top'
      this.wrapText(ctx, node.title, contentX, currentY, contentWidth, node.titleFontSize || 14)
      currentY += (node.titleFontSize || 14) + 6
    }

    // Draw description
    if (node.description) {
      const maxLines = node.descriptionMaxLines || 3
      ctx.font = `${node.descriptionFontSize || 12}px system-ui, sans-serif`
      ctx.fillStyle = node.descriptionColor || '#8c8c8c'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'top'
      this.wrapTextWithMaxLines(ctx, node.description, contentX, currentY, contentWidth, (node.descriptionFontSize || 12), maxLines)
      currentY += (node.descriptionFontSize || 12) * maxLines + 8
    }

    // Draw buttons
    if (node.buttons && node.buttons.length > 0) {
      let buttonY = currentY + 8
      const buttonHeight = 28

      node.buttons.forEach((button) => {
        const btnPaddingX = button.paddingX || 12
        const btnWidth = ctx.measureText(button.text).width + btnPaddingX * 2
        const btnHeight = buttonHeight

        let btnX: number
        if (button.position === 'right') {
          btnX = x + width - btnWidth - padding
        } else if (button.position === 'center') {
          btnX = x + (width - btnWidth) / 2
        } else {
          btnX = contentX
        }

        // Store button bounds for hit testing
        node._buttonBounds = node._buttonBounds || []
        node._buttonBounds.push({
          id: button.id,
          text: button.text,
          x: btnX,
          y: buttonY,
          width: btnWidth,
          height: btnHeight
        })

        // Determine if button is hovered
        const isButtonHovered = node._hoveredButtonId === button.id

        // Draw button background
        if (isButtonHovered && !button.disabled) {
          ctx.fillStyle = button.hoverBackgroundColor || this.adjustColor(button.backgroundColor || '#1890ff', -20)
          ctx.strokeStyle = button.hoverBackgroundColor ? button.hoverBackgroundColor : this.adjustColor(button.backgroundColor || '#1890ff', -30)
        } else {
          ctx.fillStyle = button.backgroundColor || '#1890ff'
          ctx.strokeStyle = button.borderColor || this.adjustColor(button.backgroundColor || '#1890ff', -20)
        }

        if (button.disabled) {
          ctx.globalAlpha = 0.5
        }

        ctx.lineWidth = 1
        ctx.beginPath()
        const btnRadius = button.borderRadius || 4
        if (btnRadius > 0) {
          ctx.roundRect(btnX, buttonY, btnWidth, btnHeight, btnRadius)
        } else {
          ctx.rect(btnX, buttonY, btnWidth, btnHeight)
        }
        ctx.fill()
        ctx.stroke()

        // Draw button text
        ctx.font = `${button.fontWeight === 'bold' ? 'bold ' : ''}${button.fontSize || 12}px system-ui, sans-serif`
        ctx.fillStyle = isButtonHovered ? (button.hoverTextColor || '#ffffff') : (button.textColor || '#ffffff')
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(button.text, btnX + btnWidth / 2, buttonY + btnHeight / 2)

        ctx.globalAlpha = 1

        buttonY += btnHeight + (button.marginTop || 8)
      })
    }

    // Draw footer if exists
    if (footerHeight > 0 && node.footerText) {
      const footerY = y + height - footerHeight

      ctx.fillStyle = node.footerBackgroundColor || '#f5f5f5'
      ctx.fillRect(x, footerY, width, footerHeight)

      ctx.font = '11px system-ui, sans-serif'
      ctx.fillStyle = node.footerColor || '#8c8c8c'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      ctx.fillText(node.footerText, x + padding, footerY + footerHeight / 2, width - padding * 2)
    }

    // Draw label at bottom
    if (node.label) {
      ctx.font = `${node.labelFontSize || 12}px system-ui, sans-serif`
      ctx.fillStyle = node.labelColor || '#595959'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'bottom'
      ctx.fillText(node.label, x + width / 2, y + height - 4)
    }
  }

  private wrapTextWithMaxLines(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number, maxLines: number): void {
    const words = text.split(' ')
    let line = ''
    let currentY = y
    let lineCount = 0

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' '
      const metrics = ctx.measureText(testLine)
      if (metrics.width > maxWidth && n > 0) {
        if (lineCount < maxLines - 1) {
          ctx.fillText(line.trim(), x, currentY)
          line = words[n] + ' '
          currentY += lineHeight
          lineCount++
        } else {
          ctx.fillText(line.trim() + '...', x, currentY)
          return
        }
      } else {
        line = testLine
      }
    }
    if (lineCount < maxLines) {
      ctx.fillText(line.trim(), x, currentY)
    }
  }

  private getButtonAtPosition(node: DAGNodeCard, worldX: number, worldY: number): CardButton | null {
    if (!node._buttonBounds) return null

    for (const bound of node._buttonBounds) {
      if (worldX >= bound.x && worldX <= bound.x + bound.width &&
          worldY >= bound.y && worldY <= bound.y + bound.height) {
        return node.buttons?.find(b => b.id === bound.id) || null
      }
    }
    return null
  }

  private updateButtonHoverState(node: DAGNodeCard, worldX: number, worldY: number): void {
    const hoveredButton = this.getButtonAtPosition(node, worldX, worldY)
    node._hoveredButtonId = hoveredButton?.id || null
  }

  private getStatusColor(status: string | undefined): string {
    switch (status) {
    case 'success': return '#52c41a'
    case 'warning': return '#faad14'
    case 'error': return '#ff4d4f'
    case 'info': return '#1890ff'
    default: return '#8c8c8c'
    }
  }

  private wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number): void {
    const words = text.split(' ')
    let line = ''
    let currentY = y

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' '
      const metrics = ctx.measureText(testLine)
      if (metrics.width > maxWidth && n > 0) {
        ctx.fillText(line.trim(), x, currentY)
        line = words[n] + ' '
        currentY += lineHeight
      } else {
        line = testLine
      }
    }
    ctx.fillText(line.trim(), x, currentY)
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
