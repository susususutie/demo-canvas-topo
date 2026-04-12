import type { DAGNode, DAGEdge } from '../core/types'

export type Position = {
  x: number
  y: number
  canvasX: number
  canvasY: number
}

export type NodeEvent = {
  node: DAGNode
  position: Position
  timestamp: number
}

export type EdgeEvent = {
  edge: DAGEdge
  position: Position
  timestamp: number
}

export type CanvasEvent = {
  position: Position
  timestamp: number
}

export type GraphEvent = {
  timestamp: number
}

export interface DAGEventMap {
  'node:add': NodeEvent & { options?: any }
  'node:remove': NodeEvent & { previousNode?: DAGNode }
  'node:update': NodeEvent & { previousNode?: DAGNode }
  'node:drag:start': NodeEvent
  'node:drag': NodeEvent
  'node:drag:end': NodeEvent
  'node:click': NodeEvent
  'node:dblclick': NodeEvent
  'node:mouseenter': NodeEvent
  'node:mouseleave': NodeEvent
  'node:mousemove': NodeEvent
  'node:select': NodeEvent
  'node:unselect': NodeEvent

  'edge:add': EdgeEvent & { options?: any }
  'edge:remove': EdgeEvent & { previousEdge?: DAGEdge }
  'edge:update': EdgeEvent & { previousEdge?: DAGEdge }
  'edge:click': EdgeEvent
  'edge:dblclick': EdgeEvent
  'edge:mouseenter': EdgeEvent
  'edge:mouseleave': EdgeEvent
  'edge:select': EdgeEvent
  'edge:unselect': EdgeEvent

  'canvas:click': CanvasEvent
  'canvas:mousedown': CanvasEvent
  'canvas:mouseup': CanvasEvent
  'canvas:mousemove': CanvasEvent
  'canvas:mouseenter': CanvasEvent
  'canvas:mouseleave': CanvasEvent

  'graph:clear': GraphEvent
  'graph:change': GraphEvent
  'graph:layout': GraphEvent
  'graph:export': { timestamp: number; format: string; success: boolean; error?: string }

  'zoom:change': { scale: number; previousScale: number }
  'pan:change': { x: number; y: number; previousX: number; previousY: number }

  'selection:change': { selectedNodes: string[]; selectedEdges: string[] }
  'undo': GraphEvent
  'redo': GraphEvent

  'link:drawing': { startX: number; startY: number; endX: number; endY: number }
  'link:drawing_end': Record<string, never>
  'link:create': { edge: DAGEdge }
  'link:remove': { edge: DAGEdge }

  // 按钮点击事件 (用于 Card 节点内的按钮)
  'button:click': { node: DAGNode; buttonId: string; buttonText: string; position: Position; timestamp: number }

  // 节点删除请求 (区别于 node:remove，这是用户请求删除，而非已删除)
  'node:delete:request': NodeEvent

  // 视口变化事件
  'viewport:change': { scale: number; offsetX: number; offsetY: number; timestamp: number }
}

export type EventKey = keyof DAGEventMap

export type EventHandler<T = any> = (_event: T) => void

export class DAGEventBus {
  private handlers: Map<EventKey, Set<EventHandler>> = new Map()
  private onceHandlers: Map<EventKey, Set<EventHandler>> = new Map()
  private globalHandlers: Set<EventHandler> = new Set()
  private eventHistory: Array<{ key: EventKey; data: any }> = []
  private maxHistory: number = 100

  on<K extends EventKey>(key: K, handler: EventHandler<DAGEventMap[K]>): () => void {
    if (!this.handlers.has(key)) {
      this.handlers.set(key, new Set())
    }
    this.handlers.get(key)!.add(handler as EventHandler)

    return () => this.off(key, handler)
  }

  off<K extends EventKey>(key: K, handler: EventHandler<DAGEventMap[K]>): void {
    const handlers = this.handlers.get(key)
    if (handlers) {
      handlers.delete(handler as EventHandler)
    }
  }

  once<K extends EventKey>(key: K, handler: EventHandler<DAGEventMap[K]>): () => void {
    if (!this.onceHandlers.has(key)) {
      this.onceHandlers.set(key, new Set())
    }
    this.onceHandlers.get(key)!.add(handler as EventHandler)

    return () => {
      const handlers = this.onceHandlers.get(key)
      if (handlers) {
        handlers.delete(handler as EventHandler)
      }
    }
  }

  emit<K extends EventKey>(key: K, data: DAGEventMap[K]): void {
    this.eventHistory.push({ key, data })
    if (this.eventHistory.length > this.maxHistory) {
      this.eventHistory.shift()
    }

    const handlers = this.handlers.get(key)
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(data)
        } catch (error) {
          console.error(`Error in event handler for ${key}:`, error)
        }
      })
    }

    const onceHandlers = this.onceHandlers.get(key)
    if (onceHandlers) {
      onceHandlers.forEach(handler => {
        try {
          handler(data)
        } catch (error) {
          console.error(`Error in once event handler for ${key}:`, error)
        }
      })
      this.onceHandlers.delete(key)
    }

    this.globalHandlers.forEach(handler => {
      try {
        handler({ type: key, ...data })
      } catch (error) {
        console.error('Error in global event handler:', error)
      }
    })
  }

  onAny(handler: EventHandler): () => void {
    this.globalHandlers.add(handler)
    return () => this.globalHandlers.delete(handler)
  }

  offAll(): void {
    this.handlers.clear()
    this.onceHandlers.clear()
    this.globalHandlers.clear()
  }

  getEventHistory(): Array<{ key: EventKey; data: any }> {
    return [...this.eventHistory]
  }

  clearHistory(): void {
    this.eventHistory = []
  }

  hasListeners(key?: EventKey): boolean {
    if (key) {
      return (this.handlers.has(key) && this.handlers.get(key)!.size > 0) ||
        (this.onceHandlers.has(key) && this.onceHandlers.get(key)!.size > 0)
    }
    return this.handlers.size > 0 || this.onceHandlers.size > 0 || this.globalHandlers.size > 0
  }

  getListenerCount(key: EventKey): number {
    const handlers = this.handlers.get(key)
    const onceHandlers = this.onceHandlers.get(key)
    return (handlers?.size || 0) + (onceHandlers?.size || 0)
  }
}

export default DAGEventBus
