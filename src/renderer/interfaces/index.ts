/**
 * 渲染器接口定义模块
 * 提供统一的渲染器接口和配置类型
 */

export type {
  IRenderer,
  IViewportRenderer,
  IDynamicRenderer,
  IRendererCapabilities,
  ICapabilityRenderer,
} from './IRenderer'

export type {
  IRendererConfig,
  ICanvasRendererConfig,
  IThreeJSRendererConfig,
  RendererType,
  IUnifiedRendererConfig,
  IViewportState,
  IRendererConstructorParams,
} from './IConfig'
