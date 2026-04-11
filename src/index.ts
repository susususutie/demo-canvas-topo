export { DAGModel } from './core/DAGModel'
export type { DAGNode, DAGEdge, DAGGraph, Position, Rect, NodeType, ArrowType, CreateNodeOptions, CreateEdgeOptions, LayoutConfig, LayoutDirection, ImageExportConfig } from './core/types'
export type { DAGNodeBase, DAGNodeCircle, DAGNodeRect, DAGNodeDouble } from './core/types'

export { DAGEventBus } from './events/DAGEvent'
export type { DAGEventMap, EventKey, EventHandler, Position as EventPosition, NodeEvent, EdgeEvent, CanvasEvent, GraphEvent } from './events/DAGEvent'

export { LayoutEngine } from './core/LayoutEngine'
export type { ChainLayoutResult } from './core/LayoutEngine'

export { ImageExporter } from './core/ImageExporter'

export { LinkArrangeController } from './controller/LinkArrangeController'
export type { LinkArrangeConfig } from './controller/LinkArrangeController'

import { DAGModel } from './core/DAGModel'
import { DAGEventBus } from './events/DAGEvent'
import { LayoutEngine } from './core/LayoutEngine'
import { ImageExporter } from './core/ImageExporter'
import { LinkArrangeController } from './controller/LinkArrangeController'
import type { DAGNode, CreateNodeOptions, CreateEdgeOptions, LayoutConfig, ImageExportConfig } from './core/types'

export type EditorMode = 'view' | 'edit' | 'drag' | 'connect'

export interface EditorConfig {
  container: HTMLElement
  width: number
  height: number
  background?: string
  grid?: boolean
  gridGap?: number
  zoom?: boolean
  pan?: boolean
  mode?: EditorMode
  enableDrag?: boolean
  enableDrop?: boolean
  enableConnect?: boolean
  enableDelete?: boolean
  enableAdd?: boolean
  snapToGrid?: boolean
  gridSize?: number
  renderer?: 'svg' | 'canvas' | 'konva'
}

export class UniformDAGEditor {
  readonly model: DAGModel
  readonly eventBus: DAGEventBus
  readonly layoutEngine: LayoutEngine
  readonly imageExporter: ImageExporter
  readonly linkController: LinkArrangeController
  private config: EditorConfig
  private svgElement: SVGSVGElement | null = null

  constructor(config: EditorConfig) {
    this.config = config
    this.model = new DAGModel()
    this.eventBus = new DAGEventBus()
    this.layoutEngine = new LayoutEngine(this.model, this.eventBus)
    this.imageExporter = new ImageExporter(this.model, this.eventBus)
    this.linkController = new LinkArrangeController(this.model, this.eventBus)

    this.setupEventListeners()
  }

  private setupEventListeners(): void {
    this.eventBus.on('node:add', (data) => {
      console.log('[UniformDAGEditor] Node added:', data.node.id)
    })

    this.eventBus.on('node:remove', (data) => {
      console.log('[UniformDAGEditor] Node removed:', data.node.id)
    })

    this.eventBus.on('edge:add', (data) => {
      console.log('[UniformDAGEditor] Edge added:', data.edge.id)
    })

    this.eventBus.on('graph:change', () => {
      this.render()
    })
  }

  addNode(options: CreateNodeOptions): DAGNode {
    const node = this.model.createNode(options)
    this.eventBus.emit('node:add', {
      node,
      position: { x: node.x, y: node.y, canvasX: node.x, canvasY: node.y },
      timestamp: Date.now(),
    })
    return node
  }

  removeNode(nodeId: string): boolean {
    const node = this.model.getNode(nodeId)
    if (!node) return false

    if (this.model.deleteNode(nodeId)) {
      this.eventBus.emit('node:remove', {
        node,
        position: { x: node.x, y: node.y, canvasX: node.x, canvasY: node.y },
        timestamp: Date.now(),
      })
      return true
    }
    return false
  }

  addEdge(options: CreateEdgeOptions) {
    const edge = this.model.createEdge(options)
    if (edge) {
      this.eventBus.emit('edge:add', {
        edge,
        position: { x: edge.targetX, y: edge.targetY, canvasX: edge.targetX, canvasY: edge.targetY },
        timestamp: Date.now(),
      })
    }
    return edge
  }

  removeEdge(edgeId: string): boolean {
    const edge = this.model.getEdge(edgeId)
    if (!edge) return false

    if (this.model.deleteEdge(edgeId)) {
      this.eventBus.emit('edge:remove', {
        edge,
        position: { x: edge.targetX, y: edge.targetY, canvasX: edge.targetX, canvasY: edge.targetY },
        timestamp: Date.now(),
      })
      return true
    }
    return false
  }

  applyLayout(config?: Partial<LayoutConfig>) {
    if (config) {
      this.layoutEngine.setConfig(config)
    }
    this.layoutEngine.applyChainLayout()
  }

  async exportImage(config: ImageExportConfig): Promise<Blob | string> {
    return this.imageExporter.exportToImage(config, this.svgElement || undefined)
  }

  render(): void {
    const container = this.config.container
    let svg = container.querySelector('svg')
    
    if (!svg) {
      svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
      svg.setAttribute('width', String(this.config.width))
      svg.setAttribute('height', String(this.config.height))
      svg.style.background = this.config.background || '#ffffff'
      container.appendChild(svg)
      this.svgElement = svg
    }

    const nodes = this.model.getAllNodes()
    const edges = this.model.getAllEdges()

    let nodesGroup = svg.querySelector('.nodes') as SVGGElement | null
    if (!nodesGroup) {
      nodesGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g')
      nodesGroup.setAttribute('class', 'nodes')
      svg.appendChild(nodesGroup)
    }

    let edgesGroup = svg.querySelector('.edges') as SVGGElement | null
    if (!edgesGroup) {
      edgesGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g')
      edgesGroup.setAttribute('class', 'edges')
      svg.insertBefore(edgesGroup, nodesGroup)
    }

    edgesGroup.innerHTML = ''
    edges.forEach(edge => {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
      line.setAttribute('x1', String(edge.sourceX))
      line.setAttribute('y1', String(edge.sourceY))
      line.setAttribute('x2', String(edge.targetX))
      line.setAttribute('y2', String(edge.targetY))
      line.setAttribute('stroke', edge.strokeColor || '#1890ff')
      line.setAttribute('stroke-width', String(edge.strokeWidth || 2))
      edgesGroup!.appendChild(line)
    })

    nodesGroup.innerHTML = ''
    nodes.forEach(node => {
      let element: SVGElement

      if (node.type === 'circle') {
        element = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
        element.setAttribute('cx', String(node.x + node.width / 2))
        element.setAttribute('cy', String(node.y + node.height / 2))
        element.setAttribute('r', String(Math.min(node.width, node.height) / 2))
        element.setAttribute('fill', node.backgroundColor || '#e8f4ff')
        element.setAttribute('stroke', node.borderColor || '#1890ff')
        element.setAttribute('stroke-width', String(node.borderWidth || 2))
      } else {
        element = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
        element.setAttribute('x', String(node.x))
        element.setAttribute('y', String(node.y))
        element.setAttribute('width', String(node.width))
        element.setAttribute('height', String(node.height))
        element.setAttribute('rx', String(node.borderRadius || 8))
        element.setAttribute('fill', node.backgroundColor || '#ffffff')
        element.setAttribute('stroke', '#d9d9d9')
        element.setAttribute('stroke-width', '1')
      }

      if (node.label) {
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text')
        text.setAttribute('x', String(node.x + node.width / 2))
        text.setAttribute('y', String(node.y + node.height / 2))
        text.setAttribute('text-anchor', 'middle')
        text.setAttribute('dominant-baseline', 'middle')
        text.setAttribute('fill', node.labelColor || '#262626')
        text.setAttribute('font-size', String(node.labelFontSize || 14))
        text.textContent = node.label
        nodesGroup!.appendChild(text)
      }

      nodesGroup!.appendChild(element)
    })
  }

  clear(): void {
    this.model.clear()
    this.eventBus.emit('graph:clear', { timestamp: Date.now() })
  }

  getConfig(): EditorConfig {
    return { ...this.config }
  }

  setMode(mode: EditorMode): void {
    this.config.mode = mode
    this.linkController.setConfig({
      enableDrag: mode === 'edit' || mode === 'drag',
      enableConnect: mode === 'edit' || mode === 'connect',
      enableDelete: mode === 'edit',
      enableAdd: mode === 'edit',
    })
  }

  destroy(): void {
    this.eventBus.offAll()
    this.clear()
    if (this.svgElement) {
      this.svgElement.remove()
      this.svgElement = null
    }
  }
}

export function createUniformDAGEditor(config: EditorConfig): UniformDAGEditor {
  return new UniformDAGEditor(config)
}

export default UniformDAGEditor
