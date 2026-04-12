/**
 * 主题配置
 * 统一管理颜色、字体等视觉相关配置
 */

import { deepFreeze } from './utils'

/**
 * 颜色配置接口
 */
export interface ColorConfig {
  /** 主色调 */
  primary: string
  /** 主色调悬停态 */
  primaryHover: string
  /** 主色调选中态 */
  primaryActive: string
  /** 主色调浅色背景 */
  primaryBg: string
  /** 主色调浅色背景（备选） */
  primaryBgAlt: string

  /** 成功色 */
  success: string
  /** 警告色 */
  warning: string
  /** 错误色 */
  error: string
  /** 信息色 */
  info: string

  /** 边框色 */
  border: string
  /** 边框色悬停态 */
  borderHover: string
  /** 分割线颜色 */
  divider: string

  /** 背景色 */
  background: string
  /** 背景色（浅灰） */
  backgroundSecondary: string
  /** 背景色（禁用态） */
  backgroundDisabled: string

  /** 主文本色 */
  textPrimary: string
  /** 次要文本色 */
  textSecondary: string
  /** 辅助文本色 */
  textTertiary: string
  /** 禁用文本色 */
  textDisabled: string
}

/**
 * 阴影配置接口
 */
export interface ShadowConfig {
  /** 选中态阴影颜色 */
  selected: string
  /** 悬停态阴影颜色 */
  hovered: string
  /** 卡片阴影颜色 */
  card: string
  /** 小地图阴影颜色 */
  minimap: string
}

/**
 * 字体配置接口
 */
export interface FontConfig {
  /** 字体族 */
  fontFamily: string
  /** 标签默认字体大小 */
  labelFontSize: number
  /** 标题默认字体大小 */
  titleFontSize: number
  /** 描述默认字体大小 */
  descriptionFontSize: number
  /** 小文本字体大小 */
  smallFontSize: number
}

/**
 * 主题配置接口
 */
export interface ThemeConfig {
  colors: ColorConfig
  shadows: ShadowConfig
  fonts: FontConfig
}

/**
 * 默认颜色配置
 */
const defaultColors: ColorConfig = deepFreeze({
  // 主色调
  primary: '#1890ff',
  primaryHover: '#40a9ff',
  primaryActive: '#096dd9',
  primaryBg: '#e6f7ff',
  primaryBgAlt: '#e8f4ff',

  // 状态色
  success: '#52c41a',
  warning: '#faad14',
  error: '#ff4d4f',
  info: '#1890ff',

  // 边框色
  border: '#d9d9d9',
  borderHover: '#40a9ff',
  divider: '#f0f0f0',

  // 背景色
  background: '#ffffff',
  backgroundSecondary: '#f5f5f5',
  backgroundDisabled: '#f5f5f5',

  // 文本色
  textPrimary: '#262626',
  textSecondary: '#595959',
  textTertiary: '#8c8c8c',
  textDisabled: '#bfbfbf',
})

/**
 * 默认阴影配置
 */
const defaultShadows: ShadowConfig = deepFreeze({
  selected: 'rgba(24, 144, 255, 0.5)',
  hovered: 'rgba(24, 144, 255, 0.3)',
  card: 'rgba(0, 0, 0, 0.1)',
  minimap: 'rgba(0, 0, 0, 0.15)',
})

/**
 * 默认字体配置
 */
const defaultFonts: FontConfig = deepFreeze({
  fontFamily: 'system-ui, sans-serif',
  labelFontSize: 14,
  titleFontSize: 14,
  descriptionFontSize: 12,
  smallFontSize: 11,
})

/**
 * 默认主题配置
 */
export const defaultTheme: ThemeConfig = deepFreeze({
  colors: defaultColors,
  shadows: defaultShadows,
  fonts: defaultFonts,
})

/**
 * 当前主题实例（支持运行时切换）
 */
let currentTheme: ThemeConfig = defaultTheme

/**
 * 获取当前主题
 */
export function getTheme(): ThemeConfig {
  return currentTheme
}

/**
 * 设置主题（用于主题覆盖）
 * @param theme 部分主题配置
 */
export function setTheme(theme: Partial<ThemeConfig>): void {
  currentTheme = deepFreeze({
    colors: { ...defaultTheme.colors, ...theme.colors },
    shadows: { ...defaultTheme.shadows, ...theme.shadows },
    fonts: { ...defaultTheme.fonts, ...theme.fonts },
  })
}

/**
 * 重置为默认主题
 */
export function resetTheme(): void {
  currentTheme = defaultTheme
}

/**
 * 获取状态对应的颜色
 * @param status 状态类型
 */
export function getStatusColor(status: string | undefined): string {
  const { colors } = getTheme()
  switch (status) {
  case 'success':
    return colors.success
  case 'warning':
    return colors.warning
  case 'error':
    return colors.error
  case 'info':
    return colors.info
  default:
    return colors.textTertiary
  }
}

export type { ColorConfig as Colors, ShadowConfig as Shadows, FontConfig as Fonts }
