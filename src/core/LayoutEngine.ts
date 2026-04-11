import { DAGModel } from './DAGModel'
import type { DAGNode, Position, LayoutConfig } from './types'
import { DAGEventBus } from '../events/DAGEvent'

type NodeItem = { id: string; type?: string; data?: any }
type GItem = NodeItem[][]
type InputItem = NodeItem | GItem
type InputItems = InputItem[]

function isGItem(item: InputItem): item is GItem {
  return Array.isArray(item)
}

type Shape = { x: number; y: number; width: number; height: number }
type InnerNItem = { id: string; type: string; shape: Shape; data: Record<string, any> }
type InnerGItem = { id: string; type: 'group'; shape: Shape; data: Record<string, any>; rows: InnerNItem[][] }
type InnerItem = InnerNItem | InnerGItem
type InnerItems = InnerItem[]

function isInnerGItem(item: InnerItem): item is InnerGItem {
  return item.type === 'group'
}

const INIT_SHAPE = { x: 0, y: 0, width: 20, height: 20 }

function initNodes(nodes: InputItems): InnerItems {
  let gIndex = 0
  return nodes.map(item => {
    if (isGItem(item)) {
      return {
        id: `group${gIndex++}`,
        type: 'group',
        data: {},
        shape: { ...INIT_SHAPE },
        rows: item.map(rItem =>
          rItem.map(cItem => ({
            id: cItem.id,
            type: cItem.type || 'single',
            shape: { ...INIT_SHAPE },
            data: { ...cItem.data },
          }))
        ),
      }
    } else {
      return { id: item.id, type: item.type || 'single', shape: { ...INIT_SHAPE }, data: { ...item.data } }
    }
  })
}

type LayoutCfg = { startX: number; startY: number; gapH: number; gapV: number }

function layoutChain(nodes: InnerItems, cfg: LayoutCfg): InnerItems {
  let lastX = cfg.startX

  nodes.forEach(item => {
    if (isInnerGItem(item)) {
      const cNode = item
      const maxCols = Math.max(...cNode.rows.map(row => row.length))
      const width = maxCols * cfg.gapH
      const height = (cNode.rows.length - 1) * cfg.gapV
      const pointTopLeft = [lastX + cfg.gapH / 2, cfg.startY - cfg.gapV / 2]
      cNode.rows.forEach((row, rowIndex) => {
        const rowY = pointTopLeft[1] + rowIndex * cfg.gapV

        row.forEach((node, nodeIndex) => {
          node.shape.x = pointTopLeft[0] + cfg.gapH / 2 + nodeIndex * cfg.gapH
          node.shape.y = rowY
          node.shape.width = { circle: 50, single: 72, double: 90, add: 32 }[node.type ?? 'single'] || 20
          node.shape.height = { circle: 50, single: 72, double: 72, add: 32 }[node.type ?? 'single'] || 20
        })
      })

      cNode.shape.x = lastX + width / 2 + cfg.gapH / 2
      cNode.shape.y = cfg.startY
      cNode.shape.width = width
      cNode.shape.height = height
      lastX = lastX + width
    } else {
      const node = item
      node.shape.x = lastX + cfg.gapH
      node.shape.y = cfg.startY
      node.shape.width = { circle: 50, single: 72, double: 90, add: 32 }[node.type ?? 'single'] || 20
      node.shape.height = { circle: 50, single: 72, double: 72, add: 32 }[node.type ?? 'single'] || 20
      lastX = node.shape.x
    }
  })

  return nodes
}

export interface ChainLayoutResult {
  positions: Map<string, Position>
  edges: Array<{ source: string; target: string }>
  groups: Array<{ id: string; rect: { x: number; y: number; width: number; height: number }; nodeIds: string[] }>
}

export class LayoutEngine {
  private model: DAGModel
  private eventBus: DAGEventBus
  private config: LayoutConfig
  private layoutLogs: Array<{ timestamp: number; action: string; data: any }> = []

  constructor(model: DAGModel, eventBus: DAGEventBus, config?: Partial<LayoutConfig>) {
    this.model = model
    this.eventBus = eventBus
    this.config = {
      direction: config?.direction || 'horizontal',
      nodeSpacing: config?.nodeSpacing || { x: 100, y: 80 },
      layerSpacing: config?.layerSpacing || 120,
      startX: config?.startX ?? 50,
      startY: config?.startY ?? 50,
    }
  }

  applyChainLayout(inputItems?: InputItems): ChainLayoutResult {
    const nodes = this.model.getAllNodes()
    
    this.log('layout_start', { nodeCount: nodes.length })

    if (inputItems && inputItems.length > 0) {
      return this.applyCustomChainLayout(inputItems)
    }

    const layoutNodes = this.detectAndLayout()
    
    this.log('layout_complete', { positions: layoutNodes.positions.size })
    
    this.eventBus.emit('graph:layout', { timestamp: Date.now() })

    return layoutNodes
  }

  private applyCustomChainLayout(inputItems: InputItems): ChainLayoutResult {
    const innerNodes = initNodes(inputItems)
    const layoutCfg: LayoutCfg = {
      startX: this.config.startX ?? 50,
      startY: this.config.startY ?? 50,
      gapH: this.config.nodeSpacing.x ?? 100,
      gapV: this.config.nodeSpacing.y ?? 80,
    }
    const layoutedNodes = layoutChain(innerNodes, layoutCfg)

    const positions = new Map<string, Position>()
    const groups: ChainLayoutResult['groups'] = []
    const edges: Array<{ source: string; target: string }> = []

    layoutedNodes.forEach((item, index, arr) => {
      if (isInnerGItem(item)) {
        const nodeIds: string[] = []
        item.rows.forEach(row => {
          row.forEach(node => {
            positions.set(node.id, { x: node.shape.x, y: node.shape.y })
            this.model.updateNodePosition(node.id, node.shape.x, node.shape.y)
            nodeIds.push(node.id)
          })
        })
        groups.push({
          id: item.id,
          rect: item.shape,
          nodeIds,
        })
      } else {
        positions.set(item.id, { x: item.shape.x, y: item.shape.y })
        this.model.updateNodePosition(item.id, item.shape.x, item.shape.y)
      }

      const next = arr[index + 1]
      if (next) {
        if (isInnerGItem(item) && !isInnerGItem(next)) {
          const lastNode = item.rows[item.rows.length - 1][item.rows[item.rows.length - 1].length - 1]
          edges.push({ source: lastNode.id, target: (next as InnerNItem).id })
        } else if (!isInnerGItem(item) && !isInnerGItem(next)) {
          edges.push({ source: (item as InnerNItem).id, target: (next as InnerNItem).id })
        }
      }
    })

    this.log('chain_layout_applied', { nodeCount: positions.size, edgeCount: edges.length })

    return { positions, edges, groups }
  }

  private detectAndLayout(): ChainLayoutResult {
    const nodes = this.model.getAllNodes()
    const edges = this.model.getAllEdges()
    
    const positions = new Map<string, Position>()
    const groups: ChainLayoutResult['groups'] = []
    const layoutEdges: Array<{ source: string; target: string }> = []

    if (nodes.length === 0) {
      return { positions, edges: layoutEdges, groups }
    }

    const nodeMap = new Map<string, DAGNode>()
    nodes.forEach(node => nodeMap.set(node.id, node))

    const { chains, parallelGroups } = this.detectChains(nodes, edges)

    let currentX: number = this.config.startX ?? 50
    let currentY: number = this.config.startY ?? 50

    chains.forEach((chain, chainIndex) => {
      chain.forEach((nodeId, nodeIndex) => {
        const node = nodeMap.get(nodeId)
        if (!node) return

        const x = this.config.direction === 'horizontal' 
          ? currentX + nodeIndex * this.config.nodeSpacing.x
          : currentX
        const y = this.config.direction === 'horizontal'
          ? currentY + chainIndex * this.config.layerSpacing
          : currentY + nodeIndex * this.config.nodeSpacing.y

        positions.set(nodeId, { x, y })
        this.model.updateNodePosition(nodeId, x, y)

        if (nodeIndex < chain.length - 1) {
          layoutEdges.push({ source: nodeId, target: chain[nodeIndex + 1] })
        }
      })

      if (this.config.direction === 'horizontal') {
        currentY += this.config.layerSpacing
      } else {
        currentX += this.config.layerSpacing
      }
    })

    parallelGroups.forEach((group, groupIndex) => {
      const nodeIds: string[] = []
      group.forEach((nodeId, nodeIndex) => {
        const node = nodeMap.get(nodeId)
        if (!node) return

        const x = this.config.direction === 'horizontal'
          ? currentX + nodeIndex * this.config.nodeSpacing.x
          : currentX
        const y = this.config.direction === 'horizontal'
          ? currentY
          : currentY + nodeIndex * this.config.nodeSpacing.y

        positions.set(nodeId, { x, y })
        this.model.updateNodePosition(nodeId, x, y)
        nodeIds.push(nodeId)
      })

      groups.push({
        id: `group_${groupIndex}`,
        rect: { x: currentX, y: currentY, width: group.length * this.config.nodeSpacing.x, height: this.config.nodeSpacing.y },
        nodeIds,
      })
    })

    return { positions, edges: layoutEdges, groups }
  }

  private detectChains(nodes: DAGNode[], edges: any[]): { chains: string[][]; parallelGroups: string[][] } {
    const chains: string[][] = []
    const parallelGroups: string[][] = []
    const visited = new Set<string>()

    const inDegree = new Map<string, number>()
    const outDegree = new Map<string, number>()
    nodes.forEach(node => {
      inDegree.set(node.id, 0)
      outDegree.set(node.id, 0)
    })
    edges.forEach(edge => {
      inDegree.set(edge.target, (inDegree.get(edge.target) || 0) + 1)
      outDegree.set(edge.target, outDegree.get(edge.target) || 0)
    })

    const findStartNodes = () => nodes.filter(node => (inDegree.get(node.id) || 0) === 0).map(n => n.id)

    const dfs = (nodeId: string, chain: string[]) => {
      if (visited.has(nodeId)) {
        if (outDegree.get(nodeId)! > 1) {
          chains.push([...chain])
        }
        return
      }

      visited.add(nodeId)
      chain.push(nodeId)

      const outgoingEdges = edges.filter(e => e.source === nodeId)
      if (outgoingEdges.length === 1) {
        dfs(outgoingEdges[0].target, chain)
      } else if (outgoingEdges.length > 1) {
        chains.push([...chain])
        outgoingEdges.forEach(edge => {
          if (!visited.has(edge.target)) {
            dfs(edge.target, [edge.target])
          }
        })
      }
    }

    const startNodes = findStartNodes()
    startNodes.forEach(startNode => {
      if (!visited.has(startNode)) {
        dfs(startNode, [startNode])
      }
    })

    nodes.forEach(node => {
      if (!visited.has(node.id)) {
        parallelGroups.push([node.id])
      }
    })

    return { chains, parallelGroups }
  }

  log(action: string, data: any): void {
    const logEntry = {
      timestamp: Date.now(),
      action,
      data,
    }
    this.layoutLogs.push(logEntry)
    console.log(`[LayoutEngine] ${action}:`, data)
  }

  getLogs(): Array<{ timestamp: number; action: string; data: any }> {
    return [...this.layoutLogs]
  }

  clearLogs(): void {
    this.layoutLogs = []
  }

  setConfig(config: Partial<LayoutConfig>): void {
    this.config = { ...this.config, ...config }
  }

  getConfig(): LayoutConfig {
    return { ...this.config }
  }
}

export default LayoutEngine
