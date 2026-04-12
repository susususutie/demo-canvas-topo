/**
 * Canvas 2D 渲染器
 * 作为协调者组合各子模块，实现 IViewportRenderer 接口
 */

import type { DAGNode, DAGEdge } from '../core/types'
import { getTheme } from '../config'
import { DAGEventBus, type Position } from '../events/DAGEvent'
import type { IViewportRenderer, IRendererCapabilities } from './interfaces'
import {
  ImageLoader,
  ViewportManager,
  NodeRenderer,
  EdgeRenderer,
  MinimapManager,
  InteractionHandler,
  type ContentBounds,
} from './canvas'

/**
 * Canvas 2D 渲染器配置
 * @deprecated 请使用 ICanvasRendererConfig 替代
 */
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

/**
 * @deprecated 使用 EventBus 替代。将在下个版本移除。
 * 请在构造函数中传入 eventBus 实例，通过事件监听处理交互。
 */
export interface InteractionCallbacks {
  onNodeClick?: (_node: DAGNode, _event: MouseEvent) => void
  onNodeDoubleClick?: (_node: DAGNode, _event: MouseEvent) => void
  onNodeDelete?: (_node: DAGNode) => void
  onSelectionChange?: (_selectedNode: DAGNode | null) => void
  onViewportChange?: (_viewport: ViewportState) => void
  onButtonClick?: (_node: DAGNode, _buttonId: string, _buttonText: string, _event: MouseEvent) => void
}

/**
 * @deprecated 请使用 IViewportState 替代
 */
export interface ViewportState {
  scale: number
  offsetX: number
  offsetY: number
}

/**
 * Canvas 2D 渲染器
 * 实现 IViewportRenderer 接口，支持视口操作（缩放、平移）
 * 
 * 架构说明：
 * - ImageLoader: 图片加载和缓存
 * - ViewportManager: 视口控制（缩放、平移、坐标转换）
 * - NodeRenderer: 节点渲染（circle, rect, card 等）
 * - EdgeRenderer: 边渲染
 * - InteractionHandler: 交互处理（点击、拖拽、悬停）
 * - MinimapManager: 小地图渲染和交互
 */
export class CanvasRenderer implements IViewportRenderer {
  // === 核心元素 ===
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private config: CanvasRendererConfig

  // === 数据 ===
  private nodes: DAGNode[] = []
  private edges: DAGEdge[] = []

  // === 子模块 ===
  private imageLoader: ImageLoader
  private viewportManager: ViewportManager
  private nodeRenderer: NodeRenderer
  private edgeRenderer: EdgeRenderer
  private minimapManager: MinimapManager
  private interactionHandler: InteractionHandler

  // === 事件系统 ===
  /** @deprecated 使用 eventBus 替代 */
  private callbacks: InteractionCallbacks = {}
  private eventBus: DAGEventBus | null = null

  constructor(container: HTMLElement, config: CanvasRendererConfig, eventBus?: DAGEventBus) {
    const dpr = config.devicePixelRatio || window.devicePixelRatio || 1

    // 创建 Canvas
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
    this.eventBus = eventBus || null

    // 初始化子模块
    this.imageLoader = new ImageLoader()
    
    this.viewportManager = new ViewportManager({
      canvasWidth: config.width,
      canvasHeight: config.height,
      minZoom: config.minZoom || 0.1,
      maxZoom: config.maxZoom || 5,
      zoomSpeed: config.zoomSpeed || 0.1,
    })

    this.nodeRenderer = new NodeRenderer(this.ctx, this.imageLoader)
    this.edgeRenderer = new EdgeRenderer(this.ctx)

    // 初始化小地图
    this.minimapManager = new MinimapManager()
    if (config.enableMinimap) {
      this.minimapManager.create(container)
      this.minimapManager.setOnViewportChange((mmX, mmY) => {
        this.handleMinimapNavigation(mmX, mmY)
      })
    }

    // 初始化交互处理器
    this.interactionHandler = new InteractionHandler(
      this.canvas,
      this.eventBus,
      { enableZoom: config.enableZoom || false },
      (screenX, screenY) => this.viewportManager.screenToWorld(screenX, screenY),
      () => this.render(this.nodes, this.edges),
      (cursor) => { this.canvas.style.cursor = cursor },
      (clientX, clientY) => this.handlePanStart(clientX, clientY)
    )
    this.interactionHandler.setScaleGetter(() => this.viewportManager.scale)

    // 添加额外的滚轮和平移事件
    if (config.enableZoom) {
      this.canvas.addEventListener('wheel', this.handleWheel.bind(this), { passive: false })
      this.canvas.addEventListener('mousedown', this.handlePanStartWrapper.bind(this))
    }

    container.appendChild(this.canvas)
  }

  // === 事件发送辅助方法 ===

  private createPosition(screenX: number, screenY: number, canvasX: number, canvasY: number): Position {
    return { x: screenX, y: screenY, canvasX, canvasY }
  }

  private emitNodeEvent(
    eventName: 'node:click' | 'node:dblclick' | 'node:drag:start' | 'node:drag' | 'node:drag:end' | 'node:select' | 'node:unselect' | 'node:delete:request' | 'node:mouseenter' | 'node:mouseleave',
    node: DAGNode,
    position: Position
  ): void {
    if (this.eventBus) {
      this.eventBus.emit(eventName, { node, position, timestamp: Date.now() })
    }
  }

  private emitViewportChange(): void {
    if (this.eventBus) {
      this.eventBus.emit('viewport:change', {
        scale: this.viewportManager.scale,
        offsetX: this.viewportManager.offsetX,
        offsetY: this.viewportManager.offsetY,
        timestamp: Date.now(),
      })
    }
  }

  private emitSelectionChange(): void {
    if (this.eventBus) {
      this.eventBus.emit('selection:change', {
        selectedNodes: this.interactionHandler.getState().selectedNode ? [this.interactionHandler.getState().selectedNode!.id] : [],
        selectedEdges: [],
      })
    }
  }

  private emitZoomChange(previousScale: number): void {
    if (this.eventBus) {
      this.eventBus.emit('zoom:change', {
        scale: this.viewportManager.scale,
        previousScale,
      })
    }
  }

  private emitPanChange(previousX: number, previousY: number): void {
    if (this.eventBus) {
      this.eventBus.emit('pan:change', {
        x: this.viewportManager.offsetX,
        y: this.viewportManager.offsetY,
        previousX,
        previousY,
      })
    }
  }

  // === 视口和交互处理 ===

  private handleWheel(e: WheelEvent): void {
    e.preventDefault()
    const rect = this.canvas.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top

    const { previousScale } = this.viewportManager.handleWheel(mouseX, mouseY, e.deltaY)

    this.emitViewportChange()
    this.emitZoomChange(previousScale)
    this.callbacks.onViewportChange?.(this.getViewport())
    this.render(this.nodes, this.edges)
  }

  private handlePanStart(clientX: number, clientY: number): void {
    this.viewportManager.startPan(clientX, clientY)
    this.canvas.style.cursor = 'grabbing'
  }

  private handlePanStartWrapper(e: MouseEvent): void {
    if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
      e.preventDefault()
      this.handlePanStart(e.clientX, e.clientY)
    }
  }

  private handleMinimapNavigation(mmX: number, mmY: number): void {
    const bounds = this.calculateContentBounds()
    if (!bounds) return

    const { worldX, worldY } = this.minimapManager.minimapToWorld(mmX, mmY, bounds)

    const previousX = this.viewportManager.offsetX
    const previousY = this.viewportManager.offsetY

    this.viewportManager.panTo(worldX, worldY)

    this.emitViewportChange()
    this.emitPanChange(previousX, previousY)
    this.callbacks.onViewportChange?.(this.getViewport())
    this.render(this.nodes, this.edges)
  }

  // === 内容边界计算 ===

  private calculateContentBounds(): ContentBounds | null {
    if (this.nodes.length === 0) return null

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity

    this.nodes.forEach(node => {
      minX = Math.min(minX, node.x)
      minY = Math.min(minY, node.y)
      maxX = Math.max(maxX, node.x + node.width)
      maxY = Math.max(maxY, node.y + (node.height || 0))
    })

    const padding = 50
    return {
      minX: minX - padding,
      minY: minY - padding,
      maxX: maxX + padding,
      maxY: maxY + padding,
    }
  }

  // === 公共 API ===

  /**
   * @deprecated 使用 EventBus 替代。将在下个版本移除。
   */
  setCallbacks(callbacks: InteractionCallbacks): void {
    this.callbacks = callbacks
  }

  getEventBus(): DAGEventBus | null {
    return this.eventBus
  }

  getSelectedNode(): DAGNode | null {
    return this.interactionHandler.getState().selectedNode
  }

  setSelectedNode(node: DAGNode | null): void {
    const previousSelectedNode = this.interactionHandler.getState().selectedNode
    this.interactionHandler.setSelectedNode(node)

    if (node) {
      const position = this.createPosition(
        node.x + node.width / 2,
        node.y + (node.height || 0) / 2,
        node.x + node.width / 2,
        node.y + (node.height || 0) / 2
      )
      this.emitNodeEvent('node:select', node, position)
    }
    if (previousSelectedNode && previousSelectedNode !== node) {
      const position = this.createPosition(
        previousSelectedNode.x + previousSelectedNode.width / 2,
        previousSelectedNode.y + (previousSelectedNode.height || 0) / 2,
        previousSelectedNode.x + previousSelectedNode.width / 2,
        previousSelectedNode.y + (previousSelectedNode.height || 0) / 2
      )
      this.emitNodeEvent('node:unselect', previousSelectedNode, position)
    }
    this.emitSelectionChange()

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
    const previousSelectedNode = this.interactionHandler.getState().selectedNode
    this.interactionHandler.setSelectedNode(null)

    if (previousSelectedNode) {
      const position = this.createPosition(
        previousSelectedNode.x + previousSelectedNode.width / 2,
        previousSelectedNode.y + (previousSelectedNode.height || 0) / 2,
        previousSelectedNode.x + previousSelectedNode.width / 2,
        previousSelectedNode.y + (previousSelectedNode.height || 0) / 2
      )
      this.emitNodeEvent('node:unselect', previousSelectedNode, position)
    }
    this.emitSelectionChange()

    this.callbacks.onSelectionChange?.(null)
    this.render(this.nodes, this.edges)
  }

  destroy(): void {
    this.interactionHandler.destroy()
    
    if (this.config.enableZoom) {
      this.canvas.removeEventListener('wheel', this.handleWheel)
      this.canvas.removeEventListener('mousedown', this.handlePanStartWrapper)
    }

    this.minimapManager.destroy()
    this.imageLoader.clear()
    this.canvas.remove()
  }

  clear(): void {
    const theme = getTheme()
    const { width, height, background = theme.colors.background } = this.config
    this.ctx.fillStyle = background
    this.ctx.fillRect(0, 0, width, height)
  }

  renderNodes(nodes: DAGNode[]): void {
    this.nodes = nodes
    const state = this.interactionHandler.getState()
    this.nodeRenderer.renderNodes(nodes, state.selectedNode?.id, state.hoveredNode?.id)
  }

  render(nodes: DAGNode[], edges: DAGEdge[]): void {
    const state = this.interactionHandler.getState()
    const selectedNodeId = state.selectedNode?.id
    const hoveredNodeId = state.hoveredNode?.id

    this.nodes = nodes
    this.edges = edges

    // 更新交互处理器中的节点引用
    this.interactionHandler.setSelectedNode(selectedNodeId ? nodes.find(n => n.id === selectedNodeId) || null : null)
    this.interactionHandler.setHoveredNode(hoveredNodeId ? nodes.find(n => n.id === hoveredNodeId) || null : null)

    this.clear()

    // 应用视口变换
    this.ctx.save()
    this.ctx.translate(this.viewportManager.offsetX, this.viewportManager.offsetY)
    this.ctx.scale(this.viewportManager.scale, this.viewportManager.scale)

    // 更新渲染器的上下文
    this.nodeRenderer.setContext(this.ctx)
    this.edgeRenderer.setContext(this.ctx)

    // 渲染
    const currentState = this.interactionHandler.getState()
    this.edgeRenderer.renderEdges(edges, nodes, currentState.selectedNode?.id)
    this.nodeRenderer.renderNodes(nodes, currentState.selectedNode?.id, currentState.hoveredNode?.id)

    this.ctx.restore()

    // 渲染小地图
    if (this.minimapManager.isCreated) {
      this.minimapManager.render(
        nodes,
        this.calculateContentBounds(),
        this.viewportManager.getViewport(),
        this.config.width,
        this.config.height
      )
    }
  }

  // === IViewportRenderer 接口实现 ===

  getViewport(): ViewportState {
    return this.viewportManager.getViewport()
  }

  setZoom(scale: number): void {
    this.viewportManager.setZoom(scale)
    this.callbacks.onViewportChange?.(this.getViewport())
    this.render(this.nodes, this.edges)
  }

  zoomIn(): void {
    this.viewportManager.zoomIn()
    this.callbacks.onViewportChange?.(this.getViewport())
    this.render(this.nodes, this.edges)
  }

  zoomOut(): void {
    this.viewportManager.zoomOut()
    this.callbacks.onViewportChange?.(this.getViewport())
    this.render(this.nodes, this.edges)
  }

  fitToContent(): void {
    this.viewportManager.fitToContent(this.calculateContentBounds())
    this.callbacks.onViewportChange?.(this.getViewport())
    this.render(this.nodes, this.edges)
  }

  resetZoom(): void {
    this.viewportManager.reset()
    this.callbacks.onViewportChange?.(this.getViewport())
    this.render(this.nodes, this.edges)
  }

  panTo(x: number, y: number): void {
    this.viewportManager.panTo(x, y)
    this.callbacks.onViewportChange?.(this.getViewport())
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
    this.viewportManager.updateCanvasSize(width, height)
  }

  getCapabilities(): IRendererCapabilities {
    return {
      viewport: true,
      dynamicNodes: false,
      is3D: false,
      minimap: this.config.enableMinimap || false,
      orbitControls: false,
    }
  }
}