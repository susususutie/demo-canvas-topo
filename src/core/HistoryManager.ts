/**
 * 历史记录管理器
 * 基于快照实现 Undo/Redo 功能
 * 利用 DAGModel 的 getGraph() 和 setGraph() 进行状态快照存储与恢复
 */

import type { DAGNode, DAGEdge } from './types'

/**
 * 图快照 - 轻量表示，用于历史记录存储
 */
export interface GraphSnapshot {
  nodes: Map<string, DAGNode>
  edges: Map<string, DAGEdge>
  width: number
  height: number
}

export interface HistoryManagerConfig {
  /** 最大历史记录数，默认 50 */
  maxHistory?: number
}

export class HistoryManager {
  private history: GraphSnapshot[] = []
  private currentIndex = -1
  private readonly maxHistory: number

  constructor(config?: HistoryManagerConfig) {
    this.maxHistory = config?.maxHistory ?? 50
  }

  /** 是否可以撤销（有之前的状态可恢复） */
  canUndo(): boolean {
    return this.currentIndex > 0
  }

  /** 是否可以重做（有被撤销的状态可恢复） */
  canRedo(): boolean {
    return this.currentIndex < this.history.length - 1
  }

  /**
   * 推送新快照到历史记录
   * - 如果当前不在末端（做过撤销后又操作），截断 redo 部分
   * - 深拷贝 Map 避免外部修改污染快照
   */
  push(snapshot: GraphSnapshot): void {
    // 截断撤销后未被重做的历史
    if (this.currentIndex < this.history.length - 1) {
      this.history = this.history.slice(0, this.currentIndex + 1)
    }

    this.history.push(this.cloneSnapshot(snapshot))
    this.currentIndex++

    // 超出最大历史数，移除最旧的
    if (this.history.length > this.maxHistory) {
      this.history.shift()
      this.currentIndex--
    }
  }

  /**
   * 撤销 - 返回前一个快照，若无可撤销记录则返回 null
   */
  undo(): GraphSnapshot | null {
    if (!this.canUndo()) return null
    this.currentIndex--
    return this.cloneSnapshot(this.history[this.currentIndex])
  }

  /**
   * 重做 - 返回下一个快照，若无可重做记录则返回 null
   */
  redo(): GraphSnapshot | null {
    if (!this.canRedo()) return null
    this.currentIndex++
    return this.cloneSnapshot(this.history[this.currentIndex])
  }

  /** 清空所有历史记录 */
  clear(): void {
    this.history = []
    this.currentIndex = -1
  }

  getCurrentIndex(): number {
    return this.currentIndex
  }

  getHistorySize(): number {
    return this.history.length
  }

  /**
   * 深拷贝快照，避免外部引用修改内部状态
   * Map 需要逐条拷贝（浅拷贝节点/边对象本身足够，因为操作总是替换而非修改）
   */
  private cloneSnapshot(snapshot: GraphSnapshot): GraphSnapshot {
    return {
      nodes: new Map(snapshot.nodes),
      edges: new Map(snapshot.edges),
      width: snapshot.width,
      height: snapshot.height,
    }
  }
}

export default HistoryManager
