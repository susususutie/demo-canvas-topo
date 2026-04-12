import type { DAGEventBus } from '../../events/DAGEvent'

/**
 * 渲染器基础配置接口
 * 所有渲染器配置都应继承此接口
 */
export interface IRendererConfig {
  /** 渲染区域宽度 */
  width: number
  /** 渲染区域高度 */
  height: number
  /** 背景颜色 */
  background?: string
}

/**
 * 2D Canvas 渲染器配置接口
 */
export interface ICanvasRendererConfig extends IRendererConfig {
  /** 设备像素比 */
  devicePixelRatio?: number
  /** 是否启用缩放功能 */
  enableZoom?: boolean
  /** 是否启用小地图 */
  enableMinimap?: boolean
  /** 最小缩放比例 */
  minZoom?: number
  /** 最大缩放比例 */
  maxZoom?: number
  /** 缩放速度 */
  zoomSpeed?: number
}

/**
 * 3D Three.js 渲染器配置接口
 */
export interface IThreeJSRendererConfig extends IRendererConfig {
  /** 是否启用抗锯齿 */
  antialias?: boolean
  /** 是否启用轨道控制器 */
  enableOrbitControls?: boolean
}

/**
 * 渲染器类型
 */
export type RendererType = '2d' | '3d'

/**
 * 统一渲染器配置（工厂使用）
 */
export interface IUnifiedRendererConfig extends IRendererConfig {
  /** 渲染器类型 */
  type: RendererType
  /** 设备像素比 (2D 专用) */
  devicePixelRatio?: number
  /** 是否启用抗锯齿 (3D 专用) */
  antialias?: boolean
  /** 是否启用轨道控制器 (3D 专用) */
  enableOrbitControls?: boolean
  /** 是否启用缩放功能 (2D 专用) */
  enableZoom?: boolean
  /** 是否启用小地图 (2D 专用) */
  enableMinimap?: boolean
  /** 最小缩放比例 (2D 专用) */
  minZoom?: number
  /** 最大缩放比例 (2D 专用) */
  maxZoom?: number
  /** 缩放速度 (2D 专用) */
  zoomSpeed?: number
}

/**
 * 视口状态接口
 */
export interface IViewportState {
  /** 缩放比例 */
  scale: number
  /** X 轴偏移量 */
  offsetX: number
  /** Y 轴偏移量 */
  offsetY: number
}

/**
 * 渲染器构造参数接口
 */
export interface IRendererConstructorParams<TConfig extends IRendererConfig = IRendererConfig> {
  /** 容器元素 */
  container: HTMLElement
  /** 渲染器配置 */
  config: TConfig
  /** 事件总线实例（可选） */
  eventBus?: DAGEventBus
}
