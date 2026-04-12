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
      let element: SVGElement | null = null

      if (node.type === 'circle') {
        element = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
        element.setAttribute('cx', String(node.x + node.width / 2))
        element.setAttribute('cy', String(node.y + node.height / 2))
        element.setAttribute('r', String(Math.min(node.width, node.height) / 2))
        element.setAttribute('fill', node.backgroundColor || '#e8f4ff')
        element.setAttribute('stroke', node.borderColor || '#1890ff')
        element.setAttribute('stroke-width', String(node.borderWidth || 2))
      } else if (node.type === 'rect' || node.type === 'double') {
        element = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
        element.setAttribute('x', String(node.x))
        element.setAttribute('y', String(node.y))
        element.setAttribute('width', String(node.width))
        element.setAttribute('height', String(node.height))
        element.setAttribute('rx', String(node.borderRadius || 8))
        element.setAttribute('fill', node.backgroundColor || '#ffffff')
        element.setAttribute('stroke', '#d9d9d9')
        element.setAttribute('stroke-width', '1')
      } else if (node.type === 'sphere') {
        element = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
        element.setAttribute('cx', String(node.x + node.width / 2))
        element.setAttribute('cy', String(node.y + node.height / 2))
        element.setAttribute('r', String(node.radius || Math.min(node.width, node.height) / 2))
        element.setAttribute('fill', node.backgroundColor || '#e8f4ff')
        element.setAttribute('stroke', node.borderColor || '#1890ff')
        element.setAttribute('stroke-width', String(node.borderWidth || 2))
      } else if (node.type === 'cylinder') {
        const ellipse = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse')
        ellipse.setAttribute('cx', String(node.x + node.width / 2))
        ellipse.setAttribute('cy', String(node.y + node.height / 2))
        ellipse.setAttribute('rx', String(node.radiusTop || Math.min(node.width, node.height) / 4))
        ellipse.setAttribute('ry', String((node.depth || node.height || 4) / 4))
        ellipse.setAttribute('fill', node.backgroundColor || '#e8f4ff')
        ellipse.setAttribute('stroke', node.borderColor || '#1890ff')
        ellipse.setAttribute('stroke-width', String(node.borderWidth || 2))
        element = ellipse
      } else if (node.type === 'cube') {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g')

        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
        rect.setAttribute('x', String(node.x))
        rect.setAttribute('y', String(node.y))
        rect.setAttribute('width', String(node.width))
        rect.setAttribute('height', String(node.height))
        rect.setAttribute('fill', node.backgroundColor || '#e8f4ff')
        rect.setAttribute('stroke', node.borderColor || '#1890ff')
        rect.setAttribute('stroke-width', String(node.borderWidth || 2))
        rect.setAttribute('stroke-dasharray', '5,3')

        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text')
        text.setAttribute('x', String(node.x + node.width / 2))
        text.setAttribute('y', String(node.y - 8))
        text.setAttribute('text-anchor', 'middle')
        text.setAttribute('fill', '#666')
        text.setAttribute('font-size', '10')
        text.setAttribute('font-weight', 'bold')
        text.textContent = '3D'

        g.appendChild(rect)
        g.appendChild(text)
        element = g
      } else if (node.type === 'polyhedron') {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g')

        const radius = node.radius || Math.min(node.width, node.height) / 2
        const polygon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon')

        let points: string
        const cx = node.x + node.width / 2
        const cy = node.y + node.height / 2

        switch (node.polyhedronType) {
        case 'tetrahedron':
          points = this.generatePolygonPoints(cx, cy, radius, 3)
          break
        case 'octahedron':
          points = this.generatePolygonPoints(cx, cy, radius, 8)
          break
        case 'icosahedron':
          points = this.generatePolygonPoints(cx, cy, radius, 20)
          break
        case 'dodecahedron':
          points = this.generatePolygonPoints(cx, cy, radius, 12)
          break
        default:
          points = this.generatePolygonPoints(cx, cy, radius, 6)
        }

        polygon.setAttribute('points', points)
        polygon.setAttribute('fill', node.backgroundColor || '#e8f4ff')
        polygon.setAttribute('stroke', node.borderColor || '#1890ff')
        polygon.setAttribute('stroke-width', String(node.borderWidth || 2))

        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text')
        text.setAttribute('x', String(cx))
        text.setAttribute('y', String(node.y - 8))
        text.setAttribute('text-anchor', 'middle')
        text.setAttribute('fill', '#666')
        text.setAttribute('font-size', '10')
        text.setAttribute('font-weight', 'bold')
        text.textContent = '3D'

        g.appendChild(polygon)
        g.appendChild(text)
        element = g
      }

      if (node.label) {
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text')
        text.setAttribute('x', String(node.x + node.width / 2))
        text.setAttribute('y', String(node.y + (node.height || 0) / 2))
        text.setAttribute('text-anchor', 'middle')
        text.setAttribute('dominant-baseline', 'middle')
        text.setAttribute('fill', node.labelColor || '#262626')
        text.setAttribute('font-size', String(node.labelFontSize || 14))
        text.textContent = node.label
        nodesGroup!.appendChild(text)
      }

      if (element) {
        nodesGroup!.appendChild(element)
      }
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

  private generatePolygonPoints(cx: number, cy: number, radius: number, sides: number): string {
    const points: string[] = []
    for (let i = 0; i < sides; i++) {
      const angle = (i * 2 * Math.PI) / sides - Math.PI / 2
      const x = cx + radius * Math.cos(angle)
      const y = cy + radius * Math.sin(angle)
      points.push(`${x},${y}`)
    }
    return points.join(' ')
  }
}

export function createUniformDAGEditor(config: EditorConfig): UniformDAGEditor {
  return new UniformDAGEditor(config)
}

export default UniformDAGEditor
