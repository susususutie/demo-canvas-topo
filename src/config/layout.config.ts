/**
 * 布局配置
 * 统一管理节点尺寸、间距等布局相关配置
 */

import { deepFreeze } from './utils'

/**
 * 节点尺寸配置接口
 */
export interface NodeSizeConfig {
  /** 圆形节点直径 */
  circle: number
  /** 单节点尺寸 */
  single: number
  /** 双节点尺寸 */
  double: number
  /** 添加按钮尺寸 */
  add: number
  /** 卡片节点默认宽度 */
  cardWidth: number
  /** 卡片节点最小高度 */
  cardMinHeight: number
}

/**
 * 间距配置接口
 */
export interface SpacingConfig {
  /** 水平间距 */
  x: number
  /** 垂直间距 */
  y: number
}

/**
 * 布局配置接口
 */
export interface LayoutConfigData {
  /** 节点默认尺寸 */
  nodeSize: NodeSizeConfig
  /** 节点间距 */
  nodeSpacing: SpacingConfig
  /** 层间距 */
  layerSpacing: number
  /** 默认起始 X 坐标 */
  startX: number
  /** 默认起始 Y 坐标 */
  startY: number
  /** 内容边界 padding */
  contentPadding: number
  /** 默认布局方向 */
  direction: 'horizontal' | 'vertical'
}

/**
 * 默认节点尺寸配置
 */
const defaultNodeSize: NodeSizeConfig = deepFreeze({
  circle: 50,
  single: 72,
  double: 90,
  add: 32,
  cardWidth: 240,
  cardMinHeight: 100,
})

/**
 * 默认间距配置
 */
const defaultNodeSpacing: SpacingConfig = deepFreeze({
  x: 100,
  y: 80,
})

/**
 * 默认布局配置
 */
export const defaultLayoutConfig: LayoutConfigData = deepFreeze({
  nodeSize: defaultNodeSize,
  nodeSpacing: defaultNodeSpacing,
  layerSpacing: 120,
  startX: 50,
  startY: 50,
  contentPadding: 50,
  direction: 'horizontal',
})

/**
 * 当前布局配置实例
 */
let currentLayoutConfig: LayoutConfigData = defaultLayoutConfig

/**
 * 获取当前布局配置
 */
export function getLayoutConfig(): LayoutConfigData {
  return currentLayoutConfig
}

/**
 * 设置布局配置
 * @param config 部分布局配置
 */
export function setLayoutConfig(config: Partial<LayoutConfigData>): void {
  currentLayoutConfig = deepFreeze({
    nodeSize: { ...defaultLayoutConfig.nodeSize, ...config.nodeSize },
    nodeSpacing: { ...defaultLayoutConfig.nodeSpacing, ...config.nodeSpacing },
    layerSpacing: config.layerSpacing ?? defaultLayoutConfig.layerSpacing,
    startX: config.startX ?? defaultLayoutConfig.startX,
    startY: config.startY ?? defaultLayoutConfig.startY,
    contentPadding: config.contentPadding ?? defaultLayoutConfig.contentPadding,
    direction: config.direction ?? defaultLayoutConfig.direction,
  })
}

/**
 * 重置为默认布局配置
 */
export function resetLayoutConfig(): void {
  currentLayoutConfig = defaultLayoutConfig
}

/**
 * 根据节点类型获取默认尺寸
 * @param type 节点类型
 * @returns 包含 width 和 height 的对象
 */
export function getNodeDefaultSize(type: string): { width: number; height: number } {
  const { nodeSize } = getLayoutConfig()
  switch (type) {
  case 'circle':
    return { width: nodeSize.circle, height: nodeSize.circle }
  case 'single':
    return { width: nodeSize.single, height: nodeSize.single }
  case 'double':
    return { width: nodeSize.double, height: nodeSize.single } // double 高度与 single 相同
  case 'add':
    return { width: nodeSize.add, height: nodeSize.add }
  case 'card':
    return { width: nodeSize.cardWidth, height: nodeSize.cardMinHeight }
  default:
    return { width: nodeSize.single, height: nodeSize.single }
  }
}

export type { NodeSizeConfig as NodeSize, SpacingConfig as Spacing }
