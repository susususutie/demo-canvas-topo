import { DAGModel } from '../core/DAGModel'
import { DAGEventBus, Position } from '../events/DAGEvent'
import type { DAGNode, DAGEdge } from '../core/types'

export interface LinkArrangeConfig {
  enableDrag: boolean
  enableDrop: boolean
  enableConnect: boolean
  enableDelete: boolean
  enableAdd: boolean
  snapToGrid: boolean
  gridSize: number
}

export class LinkArrangeController {
  private model: DAGModel
  private eventBus: DAGEventBus
  private config: LinkArrangeConfig
  private isDrawingLine: boolean = false
  private drawingLineStart: { nodeId: string; x: number; y: number } | null = null
  private currentMousePos: Position | null = null
  private selectedNodes: Set<string> = new Set()
  private selectedEdges: Set<string> = new Set()
  private arrangeLogs: Array<{ timestamp: number; action: string; data: any }> = []

  constructor(model: DAGModel, eventBus: DAGEventBus, config?: Partial<LinkArrangeConfig>) {
    this.model = model
    this.eventBus = eventBus
    this.config = {
      enableDrag: config?.enableDrag ?? true,
      enableDrop: config?.enableDrop ?? true,
      enableConnect: config?.enableConnect ?? true,
      enableDelete: config?.enableDelete ?? true,
      enableAdd: config?.enableAdd ?? true,
      snapToGrid: config?.snapToGrid ?? false,
      gridSize: config?.gridSize ?? 20,
    }

    this.setupEventListeners()
  }

  private setupEventListeners(): void {
    this.eventBus.on('node:drag', (data) => {
      this.onNodeDrag(data)
    })

    this.eventBus.on('node:drag:end', (data) => {
      this.onNodeDragEnd(data)
    })

    this.eventBus.on('node:remove', (data) => {
      this.onNodeRemove(data)
    })

    this.eventBus.on('canvas:mousedown', (data) => {
      this.onCanvasMouseDown(data)
    })

    this.eventBus.on('canvas:mousemove', (data) => {
      this.onCanvasMouseMove(data)
    })

    this.eventBus.on('canvas:mouseup', (data) => {
      this.onCanvasMouseUp(data)
    })
  }

  private onNodeDrag(data: { node: DAGNode; position: Position }): void {
    if (!this.config.enableDrag) return

    const { node, position } = data
    let x = position.x
    let y = position.y

    if (this.config.snapToGrid) {
      x = Math.round(x / this.config.gridSize) * this.config.gridSize
      y = Math.round(y / this.config.gridSize) * this.config.gridSize
    }

    this.model.updateNodePosition(node.id, x, y)
    this.updateConnectedEdges(node.id)

    this.log('node_drag', { nodeId: node.id, x, y })
  }

  private onNodeDragEnd(data: { node: DAGNode; position: Position }): void {
    this.log('node_drag_end', { nodeId: data.node.id })
  }

  private onNodeRemove(data: { node: DAGNode }): void {
    if (!this.config.enableDelete) return

    const edges = this.model.getNodeEdges(data.node.id)
    edges.forEach(edge => {
      this.model.deleteEdge(edge.id)
    })

    this.model.deleteNode(data.node.id)
    this.selectedNodes.delete(data.node.id)

    this.log('node_remove', { nodeId: data.node.id, removedEdges: edges.length })
  }

  private onCanvasMouseDown(data: { position: Position }): void {
    if (this.config.enableConnect && this.currentMousePos) {
      this.isDrawingLine = true
      this.drawingLineStart = {
        nodeId: '',
        x: data.position.canvasX,
        y: data.position.canvasY,
      }
      this.log('connect_start', { x: data.position.canvasX, y: data.position.canvasY })
    }
  }

  private onCanvasMouseMove(data: { position: Position }): void {
    this.currentMousePos = data.position

    if (this.isDrawingLine && this.drawingLineStart) {
      this.eventBus.emit('link:drawing', {
        startX: this.drawingLineStart.x,
        startY: this.drawingLineStart.y,
        endX: data.position.canvasX,
        endY: data.position.canvasY,
      })
    }
  }

  private onCanvasMouseUp(_data: { position: Position }): void {
    if (this.isDrawingLine && this.drawingLineStart) {
      this.isDrawingLine = false
      this.drawingLineStart = null
      this.eventBus.emit('link:drawing_end', {})
    }
  }

  private updateConnectedEdges(nodeId: string): void {
    const edges = this.model.getNodeEdges(nodeId)
    edges.forEach(edge => {
      this.eventBus.emit('edge:update', { 
        edge,
        position: { x: edge.targetX, y: edge.targetY, canvasX: edge.targetX, canvasY: edge.targetY },
        timestamp: Date.now()
      })
    })
  }

  connectNodes(sourceId: string, targetId: string, options?: Partial<DAGEdge>): DAGEdge | null {
    if (!this.config.enableConnect) {
      this.log('connect_denied', { reason: 'connect_disabled' })
      return null
    }

    if (!this.model.hasNode(sourceId) || !this.model.hasNode(targetId)) {
      this.log('connect_failed', { reason: 'node_not_found' })
      return null
    }

    if (sourceId === targetId) {
      this.log('connect_failed', { reason: 'same_node' })
      return null
    }

    const edge = this.model.createEdge({
      source: sourceId,
      target: targetId,
      ...options,
    })

    if (edge) {
      this.log('connect_success', { source: sourceId, target: targetId, edgeId: edge.id })
      this.eventBus.emit('edge:add', { 
        edge,
        position: { x: edge.targetX, y: edge.targetY, canvasX: edge.targetX, canvasY: edge.targetY },
        timestamp: Date.now()
      })
    }

    return edge
  }

  disconnectNodes(sourceId: string, targetId: string): boolean {
    const edges = this.model.getAllEdges()
    const edge = edges.find(e => e.source === sourceId && e.target === targetId)

    if (edge && this.model.deleteEdge(edge.id)) {
      this.log('disconnect_success', { source: sourceId, target: targetId })
      this.eventBus.emit('edge:remove', { 
        edge,
        position: { x: edge.targetX, y: edge.targetY, canvasX: edge.targetX, canvasY: edge.targetY },
        timestamp: Date.now()
      })
      return true
    }

    this.log('disconnect_failed', { source: sourceId, target: targetId })
    return false
  }

  selectNode(nodeId: string, addToSelection: boolean = false): void {
    if (!addToSelection) {
      this.selectedNodes.clear()
      this.selectedEdges.clear()
    }

    this.selectedNodes.add(nodeId)
    this.eventBus.emit('selection:change', {
      selectedNodes: Array.from(this.selectedNodes),
      selectedEdges: Array.from(this.selectedEdges),
    })

    this.log('node_select', { nodeId, addToSelection })
  }

  selectEdge(edgeId: string, addToSelection: boolean = false): void {
    if (!addToSelection) {
      this.selectedNodes.clear()
      this.selectedEdges.clear()
    }

    this.selectedEdges.add(edgeId)
    this.eventBus.emit('selection:change', {
      selectedNodes: Array.from(this.selectedNodes),
      selectedEdges: Array.from(this.selectedEdges),
    })

    this.log('edge_select', { edgeId, addToSelection })
  }

  clearSelection(): void {
    this.selectedNodes.clear()
    this.selectedEdges.clear()
    this.eventBus.emit('selection:change', {
      selectedNodes: [],
      selectedEdges: [],
    })
    this.log('selection_clear', {})
  }

  deleteSelected(): number {
    let deletedCount = 0

    if (this.config.enableDelete) {
      this.selectedEdges.forEach(edgeId => {
        if (this.model.deleteEdge(edgeId)) {
          deletedCount++
        }
      })

      this.selectedNodes.forEach(nodeId => {
        if (this.model.deleteNode(nodeId)) {
          deletedCount++
        }
      })

      this.clearSelection()
      this.log('delete_selected', { count: deletedCount })
    }

    return deletedCount
  }

  getSelectedNodes(): string[] {
    return Array.from(this.selectedNodes)
  }

  getSelectedEdges(): string[] {
    return Array.from(this.selectedEdges)
  }

  setConfig(config: Partial<LinkArrangeConfig>): void {
    this.config = { ...this.config, ...config }
    this.log('config_update', { config: this.config })
  }

  getConfig(): LinkArrangeConfig {
    return { ...this.config }
  }

  log(action: string, data: any): void {
    const logEntry = {
      timestamp: Date.now(),
      action,
      data,
    }
    this.arrangeLogs.push(logEntry)
    console.log(`[LinkArrangeController] ${action}:`, data)
  }

  getLogs(): Array<{ timestamp: number; action: string; data: any }> {
    return [...this.arrangeLogs]
  }

  clearLogs(): void {
    this.arrangeLogs = []
  }
}

export default LinkArrangeController
