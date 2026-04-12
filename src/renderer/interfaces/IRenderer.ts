import type { DAGNode, DAGEdge } from '../../core/types'
import type { DAGEventBus } from '../../events/DAGEvent'
import type { IViewportState } from './IConfig'

/**
 * 渲染器基础接口
 * 所有渲染器都应实现此接口，确保统一的 API
 */
export interface IRenderer {
  /**
   * 渲染节点和边
   * @param nodes 节点数组
   * @param edges 边数组
   */
  render(nodes: DAGNode[], edges: DAGEdge[]): void

  /**
   * 调整渲染器大小
   * @param width 新宽度
   * @param height 新高度
   */
  resize(width: number, height: number): void

  /**
   * 销毁渲染器，释放资源
   */
  destroy(): void

  /**
   * 获取当前选中的节点
   * @returns 选中的节点或 null
   */
  getSelectedNode(): DAGNode | null

  /**
   * 设置选中的节点
   * @param node 要选中的节点或 null
   */
  setSelectedNode(node: DAGNode | null): void

  /**
   * 清除选中状态
   */
  clearSelection(): void

  /**
   * 获取所有节点
   * @returns 节点数组
   */
  getNodes(): DAGNode[]

  /**
   * 获取所有边
   * @returns 边数组
   */
  getEdges(): DAGEdge[]

  /**
   * 获取事件总线实例
   * @returns 事件总线实例或 null
   */
  getEventBus(): DAGEventBus | null

  /**
   * 清空画布内容
   */
  clear(): void

  /**
   * 获取底层 Canvas 元素
   * @returns Canvas 元素
   */
  getCanvas(): HTMLCanvasElement
}

/**
 * 支持 2D 视口操作的渲染器接口
 * 扩展基础接口，添加缩放和平移功能
 */
export interface IViewportRenderer extends IRenderer {
  /**
   * 获取当前视口状态
   * @returns 视口状态
   */
  getViewport(): IViewportState

  /**
   * 设置缩放比例
   * @param scale 缩放比例
   */
  setZoom(scale: number): void

  /**
   * 放大
   */
  zoomIn(): void

  /**
   * 缩小
   */
  zoomOut(): void

  /**
   * 自适应内容
   */
  fitToContent(): void

  /**
   * 重置缩放
   */
  resetZoom(): void

  /**
   * 平移到指定位置
   * @param x 目标 X 坐标
   * @param y 目标 Y 坐标
   */
  panTo(x: number, y: number): void
}

/**
 * 支持节点动态操作的渲染器接口
 * 扩展基础接口，添加节点的增删改功能
 */
export interface IDynamicRenderer extends IRenderer {
  /**
   * 添加单个节点
   * @param node 要添加的节点
   */
  addNode(node: DAGNode): void

  /**
   * 移除节点
   * @param nodeId 节点 ID
   */
  removeNode(nodeId: string): void

  /**
   * 更新节点位置
   * @param nodeId 节点 ID
   * @param x 新 X 坐标
   * @param y 新 Y 坐标
   */
  updateNodePosition(nodeId: string, x: number, y: number): void
}

/**
 * 渲染器能力标志
 * 用于判断渲染器支持哪些扩展功能
 */
export interface IRendererCapabilities {
  /** 是否支持视口操作（缩放、平移） */
  viewport: boolean
  /** 是否支持动态节点操作 */
  dynamicNodes: boolean
  /** 是否支持 3D 渲染 */
  is3D: boolean
  /** 是否支持小地图 */
  minimap: boolean
  /** 是否支持轨道控制 */
  orbitControls: boolean
}

/**
 * 带能力查询的渲染器接口
 */
export interface ICapabilityRenderer extends IRenderer {
  /**
   * 获取渲染器能力
   * @returns 能力标志
   */
  getCapabilities(): IRendererCapabilities
}
