import type {
  DAGNode,
  DAGEdge,
  DAGGraph,
  CreateNodeOptions,
  CreateEdgeOptions,
  DAGNodeCircle,
  DAGNodeRect,
  DAGNodeDouble,
} from './types'

export class DAGModel {
  private nodes: Map<string, DAGNode> = new Map()
  private edges: Map<string, DAGEdge> = new Map()
  private _width: number = 0
  private _height: number = 0

  private generateId(): string {
    return `node_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
  }

  private generateEdgeId(): string {
    return `edge_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
  }

  createNode(options: CreateNodeOptions): DAGNode {
    const id = options.id || this.generateId()
    const width = options.width || 120
    const height = options.height || 60
    const x = options.x ?? 0
    const y = options.y ?? 0

    let node: DAGNode

    switch (options.type) {
    case 'circle':
      node = {
        id,
        type: 'circle',
        label: options.label,
        x,
        y,
        width,
        height,
        backgroundColor: options.backgroundColor,
        borderColor: options.borderColor,
        borderWidth: options.borderWidth,
        labelColor: options.labelColor,
        labelFontSize: options.labelFontSize,
      } as DAGNodeCircle
      break
    case 'double':
      node = {
        id,
        type: 'double',
        label: options.label,
        x,
        y,
        width,
        height,
        backgroundColor: options.backgroundColor,
        borderRadius: options.borderRadius,
        labelColor: options.labelColor,
        labelFontSize: options.labelFontSize,
        images: options.image ? [options.image, options.image] : undefined,
        bottomTexts: options.bottomText ? [options.bottomText, options.bottomText] : undefined,
      } as DAGNodeDouble
      break
    default:
      node = {
        id,
        type: 'rect',
        label: options.label,
        x,
        y,
        width,
        height,
        backgroundColor: options.backgroundColor,
        borderRadius: options.borderRadius,
        labelColor: options.labelColor,
        labelFontSize: options.labelFontSize,
        image: options.image,
        imageWidth: options.imageWidth,
        imageHeight: options.imageHeight,
        bottomText: options.bottomText,
      } as DAGNodeRect
    }

    this.nodes.set(id, node)
    return node
  }

  createEdge(options: CreateEdgeOptions): DAGEdge | null {
    const sourceNode = this.nodes.get(options.source)
    const targetNode = this.nodes.get(options.target)

    if (!sourceNode || !targetNode) {
      console.warn('Source or target node not found')
      return null
    }

    const id = options.id || this.generateEdgeId()
    const sourceX = sourceNode.x + sourceNode.width
    const sourceY = sourceNode.y + (sourceNode.height || 0) / 2
    const targetX = targetNode.x
    const targetY = targetNode.y + (targetNode.height || 0) / 2

    const edge: DAGEdge = {
      id,
      source: options.source,
      target: options.target,
      sourceX,
      sourceY,
      targetX,
      targetY,
      label: options.label,
      strokeColor: options.strokeColor || '#1890ff',
      strokeWidth: options.strokeWidth || 2,
      arrowType: options.arrowType || 'block',
    }

    this.edges.set(id, edge)
    return edge
  }

  getNode(id: string): DAGNode | undefined {
    return this.nodes.get(id)
  }

  getEdge(id: string): DAGEdge | undefined {
    return this.edges.get(id)
  }

  getAllNodes(): DAGNode[] {
    return Array.from(this.nodes.values())
  }

  getAllEdges(): DAGEdge[] {
    return Array.from(this.edges.values())
  }

  getNodeEdges(nodeId: string): DAGEdge[] {
    return Array.from(this.edges.values()).filter(edge => edge.source === nodeId || edge.target === nodeId)
  }

  getOutgoingEdges(nodeId: string): DAGEdge[] {
    return Array.from(this.edges.values()).filter(edge => edge.source === nodeId)
  }

  getIncomingEdges(nodeId: string): DAGEdge[] {
    return Array.from(this.edges.values()).filter(edge => edge.target === nodeId)
  }

  updateNodePosition(id: string, x: number, y: number): boolean {
    const node = this.nodes.get(id)
    if (!node) return false

    node.x = x
    node.y = y
    this.updateEdgesForNode(id)
    return true
  }

  updateNode(id: string, updates: Partial<DAGNode>): boolean {
    const node = this.nodes.get(id)
    if (!node) return false

    const updatedNode = { ...node, ...updates } as DAGNode
    this.nodes.set(id, updatedNode)

    if ('x' in updates || 'y' in updates || 'width' in updates || 'height' in updates) {
      this.updateEdgesForNode(id)
    }

    return true
  }

  private updateEdgesForNode(nodeId: string): void {
    const node = this.nodes.get(nodeId)
    if (!node) return

    this.edges.forEach((edge) => {
      if (edge.source === nodeId) {
        edge.sourceX = node.x + node.width
        edge.sourceY = node.y + (node.height || 0) / 2
      }
      if (edge.target === nodeId) {
        edge.targetX = node.x
        edge.targetY = node.y + (node.height || 0) / 2
      }
    })
  }

  deleteNode(id: string): boolean {
    if (!this.nodes.has(id)) return false

    const edgesToDelete: string[] = []
    this.edges.forEach((edge, edgeId) => {
      if (edge.source === id || edge.target === id) {
        edgesToDelete.push(edgeId)
      }
    })

    edgesToDelete.forEach(edgeId => this.edges.delete(edgeId))
    this.nodes.delete(id)
    return true
  }

  deleteEdge(id: string): boolean {
    return this.edges.delete(id)
  }

  clear(): void {
    this.nodes.clear()
    this.edges.clear()
    this._width = 0
    this._height = 0
  }

  getGraph(): DAGGraph {
    return {
      nodes: new Map(this.nodes),
      edges: new Map(this.edges),
      width: this._width,
      height: this._height,
    }
  }

  setGraph(graph: DAGGraph): void {
    this.nodes = new Map(graph.nodes)
    this.edges = new Map(graph.edges)
    this._width = graph.width
    this._height = graph.height
  }

  setSize(width: number, height: number): void {
    this._width = width
    this._height = height
  }

  getSize(): { width: number; height: number } {
    return { width: this._width, height: this._height }
  }

  getNodesCount(): number {
    return this.nodes.size
  }

  getEdgesCount(): number {
    return this.edges.size
  }

  hasNode(id: string): boolean {
    return this.nodes.has(id)
  }

  hasEdge(id: string): boolean {
    return this.edges.has(id)
  }

  clone(): DAGModel {
    const newModel = new DAGModel()
    const graph = this.getGraph()
    newModel.setGraph({
      nodes: new Map(graph.nodes),
      edges: new Map(graph.edges),
      width: graph.width,
      height: graph.height,
    })
    return newModel
  }
}

export default DAGModel
