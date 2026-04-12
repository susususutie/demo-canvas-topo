/**
 * 渲染配置
 * 统一管理渲染相关的默认配置
 */

import { deepFreeze } from './utils'

/**
 * 边框配置接口
 */
export interface BorderConfig {
  /** 默认边框宽度 */
  defaultWidth: number
  /** 选中态边框宽度增量 */
  selectedExtraWidth: number
  /** 悬停态边框宽度增量 */
  hoveredExtraWidth: number
  /** 默认圆角半径 */
  defaultRadius: number
  /** 卡片圆角半径 */
  cardRadius: number
  /** 按钮圆角半径 */
  buttonRadius: number
}

/**
 * 阴影配置接口
 */
export interface RenderShadowConfig {
  /** 选中态阴影模糊值 */
  selectedBlur: number
  /** 悬停态阴影模糊值 */
  hoveredBlur: number
  /** 卡片阴影模糊值 */
  cardBlur: number
  /** 卡片阴影偏移 X */
  cardOffsetX: number
  /** 卡片阴影偏移 Y */
  cardOffsetY: number
}

/**
 * 小地图配置接口
 */
export interface MinimapConfig {
  /** 默认宽度 */
  width: number
  /** 默认高度 */
  height: number
  /** 内边距 */
  padding: number
  /** 边框宽度 */
  borderWidth: number
  /** 圆角半径 */
  borderRadius: number
  /** 容器额外 padding */
  containerPadding: number
}

/**
 * 缩放配置接口
 */
export interface ZoomConfig {
  /** 最小缩放比例 */
  minZoom: number
  /** 最大缩放比例 */
  maxZoom: number
  /** 缩放速度 */
  zoomSpeed: number
}

/**
 * 边配置接口
 */
export interface EdgeConfig {
  /** 默认边宽度 */
  defaultWidth: number
  /** 高亮态边宽度增量 */
  highlightedExtraWidth: number
  /** 箭头长度 */
  arrowLength: number
  /** 箭头角度 */
  arrowAngle: number
  /** 圆形箭头半径 */
  circleArrowRadius: number
}

/**
 * 按钮配置接口
 */
export interface ButtonConfig {
  /** 默认高度 */
  height: number
  /** 默认间距 */
  gap: number
  /** 水平内边距 */
  paddingX: number
}

/**
 * 渲染配置接口
 */
export interface RenderConfigData {
  border: BorderConfig
  shadow: RenderShadowConfig
  minimap: MinimapConfig
  zoom: ZoomConfig
  edge: EdgeConfig
  button: ButtonConfig
}

/**
 * 默认边框配置
 */
const defaultBorder: BorderConfig = deepFreeze({
  defaultWidth: 2,
  selectedExtraWidth: 2,
  hoveredExtraWidth: 1,
  defaultRadius: 8,
  cardRadius: 8,
  buttonRadius: 4,
})

/**
 * 默认阴影配置
 */
const defaultShadow: RenderShadowConfig = deepFreeze({
  selectedBlur: 12,
  hoveredBlur: 8,
  cardBlur: 10,
  cardOffsetX: 0,
  cardOffsetY: 2,
})

/**
 * 默认小地图配置
 */
const defaultMinimap: MinimapConfig = deepFreeze({
  width: 150,
  height: 100,
  padding: 10,
  borderWidth: 1,
  borderRadius: 4,
  containerPadding: 10,
})

/**
 * 默认缩放配置
 */
const defaultZoom: ZoomConfig = deepFreeze({
  minZoom: 0.1,
  maxZoom: 5,
  zoomSpeed: 0.1,
})

/**
 * 默认边配置
 */
const defaultEdge: EdgeConfig = deepFreeze({
  defaultWidth: 2,
  highlightedExtraWidth: 1,
  arrowLength: 12,
  arrowAngle: Math.PI / 6,
  circleArrowRadius: 5,
})

/**
 * 默认按钮配置
 */
const defaultButton: ButtonConfig = deepFreeze({
  height: 28,
  gap: 8,
  paddingX: 12,
})

/**
 * 默认渲染配置
 */
export const defaultRenderConfig: RenderConfigData = deepFreeze({
  border: defaultBorder,
  shadow: defaultShadow,
  minimap: defaultMinimap,
  zoom: defaultZoom,
  edge: defaultEdge,
  button: defaultButton,
})

/**
 * 当前渲染配置实例
 */
let currentRenderConfig: RenderConfigData = defaultRenderConfig

/**
 * 获取当前渲染配置
 */
export function getRenderConfig(): RenderConfigData {
  return currentRenderConfig
}

/**
 * 设置渲染配置
 * @param config 部分渲染配置
 */
export function setRenderConfig(config: Partial<RenderConfigData>): void {
  currentRenderConfig = deepFreeze({
    border: { ...defaultRenderConfig.border, ...config.border },
    shadow: { ...defaultRenderConfig.shadow, ...config.shadow },
    minimap: { ...defaultRenderConfig.minimap, ...config.minimap },
    zoom: { ...defaultRenderConfig.zoom, ...config.zoom },
    edge: { ...defaultRenderConfig.edge, ...config.edge },
    button: { ...defaultRenderConfig.button, ...config.button },
  })
}

/**
 * 重置为默认渲染配置
 */
export function resetRenderConfig(): void {
  currentRenderConfig = defaultRenderConfig
}

export type {
  BorderConfig as Border,
  RenderShadowConfig as RenderShadow,
  MinimapConfig as Minimap,
  ZoomConfig as Zoom,
  EdgeConfig as Edge,
  ButtonConfig as Button,
}
