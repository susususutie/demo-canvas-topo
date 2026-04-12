import { CanvasRenderer, type CanvasRendererConfig, type InteractionCallbacks } from './CanvasRenderer'
import { ThreeJSRenderer, type ThreeJSRendererConfig, type ThreeJSInteractionCallbacks } from './ThreeJSRenderer'
import type { DAGNode, DAGEdge } from '../core/types'
import { DAGEventBus } from '../events/DAGEvent'
import type {
  IRenderer,
  IViewportRenderer,
  IDynamicRenderer,
  RendererType,
  IUnifiedRendererConfig,
} from './interfaces'

export type { RendererType } from './interfaces'

/**
 * @deprecated 请使用 IUnifiedRendererConfig 替代
 */
export interface RendererConfig {
  type: RendererType
  width: number
  height: number
  background?: string
  devicePixelRatio?: number
  antialias?: boolean
  enableOrbitControls?: boolean
  enableZoom?: boolean
  enableMinimap?: boolean
  minZoom?: number
  maxZoom?: number
  zoomSpeed?: number
}

/** 渲染器联合类型 */
export type BaseRenderer = CanvasRenderer | ThreeJSRenderer

/**
 * @deprecated 使用 EventBus 替代。将在下个版本移除。
 */
export interface UnifiedCallbacks {
  onNodeClick?: (_node: DAGNode, _event: MouseEvent) => void
  onNodeDoubleClick?: (_node: DAGNode, _event: MouseEvent) => void
  onNodeDelete?: (_node: DAGNode) => void
  onSelectionChange?: (_selectedNode: DAGNode | null) => void
}

/**
 * 渲染器工厂类
 * 用于创建和管理不同类型的渲染器
 */
export class RendererFactory {
  /**
   * 创建渲染器实例
   * @param container 容器元素
   * @param config 渲染器配置
   * @param eventBus 可选的事件总线实例，用于统一事件系统
   * @returns 渲染器实例（实现 IRenderer 接口）
   */
  static create(container: HTMLElement, config: IUnifiedRendererConfig, eventBus?: DAGEventBus): IRenderer {
    if (config.type === '3d') {
      return RendererFactory.create3DRenderer(container, config, eventBus)
    } else {
      return RendererFactory.create2DRenderer(container, config, eventBus)
    }
  }

  /**
   * 创建 2D Canvas 渲染器
   */
  private static create2DRenderer(
    container: HTMLElement,
    config: IUnifiedRendererConfig,
    eventBus?: DAGEventBus
  ): IViewportRenderer {
    const canvasConfig: CanvasRendererConfig = {
      width: config.width,
      height: config.height,
      background: config.background || '#ffffff',
      devicePixelRatio: config.devicePixelRatio || window.devicePixelRatio || 1,
      enableZoom: config.enableZoom,
      enableMinimap: config.enableMinimap,
      minZoom: config.minZoom,
      maxZoom: config.maxZoom,
      zoomSpeed: config.zoomSpeed,
    }
    return new CanvasRenderer(container, canvasConfig, eventBus)
  }

  /**
   * 创建 3D Three.js 渲染器
   */
  private static create3DRenderer(
    container: HTMLElement,
    config: IUnifiedRendererConfig,
    eventBus?: DAGEventBus
  ): IDynamicRenderer {
    const threeConfig: ThreeJSRendererConfig = {
      width: config.width,
      height: config.height,
      background: config.background || '#ffffff',
      antialias: config.antialias ?? true,
      enableOrbitControls: config.enableOrbitControls ?? true,
    }
    return new ThreeJSRenderer(container, threeConfig, eventBus)
  }

  /**
   * 判断渲染器是否支持视口操作
   */
  static supportsViewport(renderer: IRenderer): renderer is IViewportRenderer {
    const capabilities = (renderer as any).getCapabilities?.()
    return capabilities?.viewport === true
  }

  /**
   * 判断渲染器是否支持动态节点操作
   */
  static supportsDynamicNodes(renderer: IRenderer): renderer is IDynamicRenderer {
    const capabilities = (renderer as any).getCapabilities?.()
    return capabilities?.dynamicNodes === true
  }

  /**
   * @deprecated 使用 EventBus 替代。将在下个版本移除。
   * 请在 create() 方法中传入 eventBus 实例，通过 eventBus.on() 监听事件。
   */
  static setCallbacks(renderer: BaseRenderer, callbacks: UnifiedCallbacks): void {
    if (renderer instanceof ThreeJSRenderer) {
      const threeCallbacks: ThreeJSInteractionCallbacks = {
        onNodeClick: callbacks.onNodeClick,
        onNodeDoubleClick: callbacks.onNodeDoubleClick,
        onNodeDelete: callbacks.onNodeDelete,
        onSelectionChange: callbacks.onSelectionChange,
      }
      renderer.setCallbacks(threeCallbacks)
    } else if (renderer instanceof CanvasRenderer) {
      const canvasCallbacks: InteractionCallbacks = {
        onNodeClick: callbacks.onNodeClick,
        onNodeDoubleClick: callbacks.onNodeDoubleClick,
        onNodeDelete: callbacks.onNodeDelete,
        onSelectionChange: callbacks.onSelectionChange,
      }
      renderer.setCallbacks(canvasCallbacks)
    }
  }

  /**
   * 渲染节点和边
   */
  static render(renderer: IRenderer, nodes: DAGNode[], edges: DAGEdge[]): void {
    renderer.render(nodes, edges)
  }

  /**
   * 调整渲染器大小
   */
  static resize(renderer: IRenderer, width: number, height: number): void {
    renderer.resize(width, height)
  }

  /**
   * 销毁渲染器
   */
  static destroy(renderer: IRenderer): void {
    renderer.destroy()
  }
}