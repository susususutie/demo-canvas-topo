/**
 * 交互处理器
 * 负责处理鼠标和键盘事件
 */

import type { DAGNode, DAGNodeCard, CardButton } from '../../core/types'
import { DAGEventBus, type Position } from '../../events/DAGEvent'

/**
 * 交互状态
 */
export interface InteractionState {
  /** 选中的节点 */
  selectedNode: DAGNode | null
  /** 悬停的节点 */
  hoveredNode: DAGNode | null
  /** 是否正在拖拽节点 */
  isDragging: boolean
  /** 拖拽起始 X 坐标 */
  dragStartX: number
  /** 拖拽起始 Y 坐标 */
  dragStartY: number
  /** 拖拽节点起始 X 坐标 */
  dragNodeStartX: number
  /** 拖拽节点起始 Y 坐标 */
  dragNodeStartY: number
}

/**
 * 交互处理器配置
 */
export interface InteractionHandlerConfig {
  /** 是否启用缩放功能 */
  enableZoom: boolean
}

/**
 * 坐标转换函数类型
 */
export type CoordinateConverter = (screenX: number, screenY: number) => { x: number; y: number }

/**
 * 交互处理器类
 * 管理所有用户交互事件
 */
export class InteractionHandler {
  /** Canvas 元素 */
  private canvas: HTMLCanvasElement

  /** 事件总线 */
  private eventBus: DAGEventBus | null

  /** 配置 */
  private config: InteractionHandlerConfig

  /** 交互状态 */
  private state: InteractionState

  /** 屏幕坐标转世界坐标函数 */
  private toWorldCoord: CoordinateConverter

  /** 重新渲染回调 */
  private requestRender: () => void

  /** 更新光标回调 */
  private updateCursor: (cursor: string) => void

  /** 平移开始回调 */
  private onPanStart: (clientX: number, clientY: number) => void

  constructor(
    canvas: HTMLCanvasElement,
    eventBus: DAGEventBus | null,
    config: InteractionHandlerConfig,
    toWorldCoord: CoordinateConverter,
    requestRender: () => void,
    updateCursor: (cursor: string) => void,
    onPanStart: (clientX: number, clientY: number) => void
  ) {
    this.canvas = canvas
    this.eventBus = eventBus
    this.config = config
    this.toWorldCoord = toWorldCoord
    this.requestRender = requestRender
    this.updateCursor = updateCursor
    this.onPanStart = onPanStart

    this.state = {
      selectedNode: null,
      hoveredNode: null,
      isDragging: false,
      dragStartX: 0,
      dragStartY: 0,
      dragNodeStartX: 0,
      dragNodeStartY: 0,
    }

    this.setupEventListeners()
  }

  /**
   * 获取当前状态
   */
  getState(): InteractionState {
    return this.state
  }

  /**
   * 设置选中的节点
   */
  setSelectedNode(node: DAGNode | null): void {
    this.state.selectedNode = node
  }

  /**
   * 设置悬停的节点
   */
  setHoveredNode(node: DAGNode | null): void {
    this.state.hoveredNode = node
  }

  /**
   * 设置事件总线
   */
  setEventBus(eventBus: DAGEventBus | null): void {
    this.eventBus = eventBus
  }

  /**
   * 设置坐标转换函数
   */
  setCoordinateConverter(converter: CoordinateConverter): void {
    this.toWorldCoord = converter
  }

  /**
   * 创建 Position 对象
   */
  private createPosition(screenX: number, screenY: number, canvasX: number, canvasY: number): Position {
    return {
      x: screenX,
      y: screenY,
      canvasX,
      canvasY,
    }
  }

  /**
   * 发送节点事件
   */
  private emitNodeEvent(
    eventName: 'node:click' | 'node:dblclick' | 'node:drag:start' | 'node:drag' | 'node:drag:end' | 'node:select' | 'node:unselect' | 'node:delete:request' | 'node:mouseenter' | 'node:mouseleave',
    node: DAGNode,
    position: Position
  ): void {
    if (this.eventBus) {
      this.eventBus.emit(eventName, {
        node,
        position,
        timestamp: Date.now(),
      })
    }
  }

  /**
   * 发送画布事件
   */
  private emitCanvasEvent(
    eventName: 'canvas:click' | 'canvas:mousedown' | 'canvas:mouseup' | 'canvas:mousemove',
    position: Position
  ): void {
    if (this.eventBus) {
      this.eventBus.emit(eventName, {
        position,
        timestamp: Date.now(),
      })
    }
  }

  /**
   * 发送按钮点击事件
   */
  private emitButtonClick(node: DAGNode, buttonId: string, buttonText: string, position: Position): void {
    if (this.eventBus) {
      this.eventBus.emit('button:click', {
        node,
        buttonId,
        buttonText,
        position,
        timestamp: Date.now(),
      })
    }
  }

  /**
   * 发送选择变化事件
   */
  private emitSelectionChange(): void {
    if (this.eventBus) {
      this.eventBus.emit('selection:change', {
        selectedNodes: this.state.selectedNode ? [this.state.selectedNode.id] : [],
        selectedEdges: [],
      })
    }
  }

  /**
   * 设置事件监听器
   */
  private setupEventListeners(): void {
    this.canvas.addEventListener('mousedown', this.handleMouseDown.bind(this))
    this.canvas.addEventListener('mousemove', this.handleMouseMove.bind(this))
    this.canvas.addEventListener('mouseup', this.handleMouseUp.bind(this))
    this.canvas.addEventListener('dblclick', this.handleDoubleClick.bind(this))
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault())
    this.canvas.addEventListener('keydown', this.handleKeyDown.bind(this))
  }

  /**
   * 处理鼠标按下
   */
  handleMouseDown(e: MouseEvent, nodes?: DAGNode[]): void {
    const rect = this.canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const worldCoord = this.toWorldCoord(x, y)
    const clickedNode = nodes ? this.hitTest(worldCoord.x, worldCoord.y, nodes) : null

    const position = this.createPosition(x, y, worldCoord.x, worldCoord.y)

    if (clickedNode) {
      // 处理 Card 节点内的按钮点击
      if (clickedNode.type === 'card') {
        const button = this.getButtonAtPosition(clickedNode as DAGNodeCard, worldCoord.x, worldCoord.y)
        if (button && !button.disabled) {
          this.emitButtonClick(clickedNode, button.id, button.text, position)
        }
        if (button) {
          return
        }
      }

      const previousSelectedNode = this.state.selectedNode
      this.state.selectedNode = clickedNode
      this.state.isDragging = true
      this.state.dragStartX = x
      this.state.dragStartY = y
      this.state.dragNodeStartX = clickedNode.x
      this.state.dragNodeStartY = clickedNode.y

      // 发送事件
      this.emitNodeEvent('node:click', clickedNode, position)
      this.emitNodeEvent('node:drag:start', clickedNode, position)
      if (previousSelectedNode?.id !== clickedNode.id) {
        this.emitNodeEvent('node:select', clickedNode, position)
        if (previousSelectedNode) {
          this.emitNodeEvent('node:unselect', previousSelectedNode, position)
        }
      }
      this.emitSelectionChange()

      this.updateCursor('grabbing')
      this.requestRender()
    } else {
      // 点击空白区域
      if (this.state.selectedNode !== null) {
        const previousSelectedNode = this.state.selectedNode
        this.state.selectedNode = null

        this.emitCanvasEvent('canvas:click', position)
        this.emitNodeEvent('node:unselect', previousSelectedNode, position)
        this.emitSelectionChange()

        this.requestRender()
      } else {
        this.emitCanvasEvent('canvas:click', position)
      }

      // 启动平移
      if (this.config.enableZoom) {
        this.onPanStart(e.clientX, e.clientY)
        this.updateCursor('grabbing')
      }
    }
  }

  /**
   * 处理鼠标移动
   */
  handleMouseMove(e: MouseEvent, nodes?: DAGNode[]): { isPanning: boolean } {
    const rect = this.canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const worldCoord = this.toWorldCoord(x, y)
    const position = this.createPosition(x, y, worldCoord.x, worldCoord.y)

    // 节点拖拽
    if (this.state.isDragging && this.state.selectedNode) {
      const dx = (x - this.state.dragStartX) / this.getScale()
      const dy = (y - this.state.dragStartY) / this.getScale()

      this.state.selectedNode.x = this.state.dragNodeStartX + dx
      this.state.selectedNode.y = this.state.dragNodeStartY + dy

      this.emitNodeEvent('node:drag', this.state.selectedNode, position)
      this.requestRender()
      return { isPanning: false }
    }

    // 节点悬停检测
    if (nodes) {
      const hovered = this.hitTest(worldCoord.x, worldCoord.y, nodes)

      if (hovered !== this.state.hoveredNode) {
        const previousHovered = this.state.hoveredNode
        this.state.hoveredNode = hovered

        if (previousHovered) {
          this.emitNodeEvent('node:mouseleave', previousHovered, position)
        }
        if (hovered) {
          this.emitNodeEvent('node:mouseenter', hovered, position)
        }

        if (hovered && hovered.type === 'card') {
          this.updateButtonHoverState(hovered as DAGNodeCard, worldCoord.x, worldCoord.y)
        }
        this.updateCursor(hovered ? 'grab' : (this.config.enableZoom ? 'grab' : 'default'))
        this.requestRender()
      } else if (hovered && hovered.type === 'card') {
        const oldHoveredButton = (hovered as DAGNodeCard)._hoveredButtonId
        this.updateButtonHoverState(hovered as DAGNodeCard, worldCoord.x, worldCoord.y)
        if (oldHoveredButton !== (hovered as DAGNodeCard)._hoveredButtonId) {
          this.requestRender()
        }
      }
    }

    return { isPanning: false }
  }

  /**
   * 处理鼠标抬起
   */
  handleMouseUp(e: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const worldCoord = this.toWorldCoord(x, y)
    const position = this.createPosition(x, y, worldCoord.x, worldCoord.y)

    if (this.state.isDragging && this.state.selectedNode) {
      this.emitNodeEvent('node:drag:end', this.state.selectedNode, position)
    }

    if (this.state.isDragging) {
      this.state.isDragging = false
      this.updateCursor(this.state.selectedNode ? 'grab' : (this.config.enableZoom ? 'grab' : 'default'))
    }

    this.emitCanvasEvent('canvas:mouseup', position)
  }

  /**
   * 处理双击
   */
  handleDoubleClick(e: MouseEvent, nodes?: DAGNode[]): void {
    const rect = this.canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const worldCoord = this.toWorldCoord(x, y)
    const clickedNode = nodes ? this.hitTest(worldCoord.x, worldCoord.y, nodes) : null
    const position = this.createPosition(x, y, worldCoord.x, worldCoord.y)

    if (clickedNode) {
      this.emitNodeEvent('node:dblclick', clickedNode, position)
    }
  }

  /**
   * 处理键盘按下
   */
  handleKeyDown(e: KeyboardEvent): DAGNode | null {
    if ((e.key === 'Delete' || e.key === 'Backspace') && this.state.selectedNode) {
      e.preventDefault()
      const nodeToDelete = this.state.selectedNode
      const position = this.createPosition(
        nodeToDelete.x + nodeToDelete.width / 2,
        nodeToDelete.y + (nodeToDelete.height || 0) / 2,
        nodeToDelete.x + nodeToDelete.width / 2,
        nodeToDelete.y + (nodeToDelete.height || 0) / 2
      )

      this.emitNodeEvent('node:delete:request', nodeToDelete, position)
      return nodeToDelete
    }
    return null
  }

  /**
   * 命中测试
   */
  hitTest(x: number, y: number, nodes: DAGNode[]): DAGNode | null {
    for (let i = nodes.length - 1; i >= 0; i--) {
      const node = nodes[i]
      if (this.isPointInNode(x, y, node)) {
        return node
      }
    }
    return null
  }

  /**
   * 检测点是否在节点内
   */
  isPointInNode(x: number, y: number, node: DAGNode): boolean {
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
               y >= node.y && y <= node.y + (node.height || 0)
    default:
      return false
    }
  }

  /**
   * 获取指定位置的按钮
   */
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

  /**
   * 更新按钮悬停状态
   */
  private updateButtonHoverState(node: DAGNodeCard, worldX: number, worldY: number): void {
    const hoveredButton = this.getButtonAtPosition(node, worldX, worldY)
    node._hoveredButtonId = hoveredButton?.id || null
  }

  /**
   * 获取当前缩放比例（需要由外部提供）
   */
  private getScale(): number {
    // 这个值应该从 ViewportManager 获取，这里需要外部注入
    return 1
  }

  /**
   * 设置缩放比例获取函数
   */
  setScaleGetter(getter: () => number): void {
    this.getScale = getter
  }

  /**
   * 销毁事件监听器
   */
  destroy(): void {
    this.canvas.removeEventListener('mousedown', this.handleMouseDown)
    this.canvas.removeEventListener('mousemove', this.handleMouseMove)
    this.canvas.removeEventListener('mouseup', this.handleMouseUp)
    this.canvas.removeEventListener('dblclick', this.handleDoubleClick)
    this.canvas.removeEventListener('keydown', this.handleKeyDown)
  }
}
