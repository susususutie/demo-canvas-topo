/**
 * 配置管理模块
 * 统一导出所有配置
 */

// 工具函数
export { deepFreeze, deepMerge } from './utils'

// 主题配置
export {
  defaultTheme,
  getTheme,
  setTheme,
  resetTheme,
  getStatusColor,
} from './theme.config'
export type {
  ColorConfig,
  ShadowConfig,
  FontConfig,
  ThemeConfig,
} from './theme.config'

// 布局配置
export {
  defaultLayoutConfig,
  getLayoutConfig,
  setLayoutConfig,
  resetLayoutConfig,
  getNodeDefaultSize,
} from './layout.config'
export type {
  NodeSizeConfig,
  SpacingConfig,
  LayoutConfigData,
} from './layout.config'

// 渲染配置
export {
  defaultRenderConfig,
  getRenderConfig,
  setRenderConfig,
  resetRenderConfig,
} from './render.config'
export type {
  BorderConfig,
  RenderShadowConfig,
  MinimapConfig,
  ZoomConfig,
  EdgeConfig,
  ButtonConfig,
  RenderConfigData,
} from './render.config'

import { resetTheme } from './theme.config'
import { resetLayoutConfig } from './layout.config'
import { resetRenderConfig } from './render.config'

/**
 * 重置所有配置为默认值
 */
export function resetAllConfig(): void {
  resetTheme()
  resetLayoutConfig()
  resetRenderConfig()
}
