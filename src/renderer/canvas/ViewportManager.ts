/**
 * 视口管理器
 * 负责画布的缩放、平移和坐标转换
 */

import type { IViewportState } from '../interfaces'

/**
 * 视口管理器配置
 */
export interface ViewportManagerConfig {
  /** 画布宽度 */
  canvasWidth: number
  /** 画布高度 */
  canvasHeight: number
  /** 最小缩放比例 */
  minZoom: number
  /** 最大缩放比例 */
  maxZoom: number
  /** 缩放速度 */
  zoomSpeed: number
}

/**
 * 内容边界
 */
export interface ContentBounds {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

/**
 * 视口管理器类
 * 管理画布的缩放、平移和坐标转换逻辑
 */
export class ViewportManager {
  /** 配置 */
  private config: ViewportManagerConfig

  /** 当前缩放比例 */
  private _scale: number = 1

  /** X 轴偏移量 */
  private _offsetX: number = 0

  /** Y 轴偏移量 */
  private _offsetY: number = 0

  /** 是否正在平移 */
  private _isPanning: boolean = false

  /** 平移起始 X 坐标 */
  private panStartX: number = 0

  /** 平移起始 Y 坐标 */
  private panStartY: number = 0

  /** 上次平移偏移 X */
  private lastPanOffsetX: number = 0

  /** 上次平移偏移 Y */
  private lastPanOffsetY: number = 0

  constructor(config: ViewportManagerConfig) {
    this.config = config
  }

  /**
   * 获取当前缩放比例
   */
  get scale(): number {
    return this._scale
  }

  /**
   * 获取 X 轴偏移量
   */
  get offsetX(): number {
    return this._offsetX
  }

  /**
   * 获取 Y 轴偏移量
   */
  get offsetY(): number {
    return this._offsetY
  }

  /**
   * 获取是否正在平移
   */
  get isPanning(): boolean {
    return this._isPanning
  }

  /**
   * 获取视口状态
   */
  getViewport(): IViewportState {
    return {
      scale: this._scale,
      offsetX: this._offsetX,
      offsetY: this._offsetY,
    }
  }

  /**
   * 设置视口状态
   */
  setViewport(viewport: Partial<IViewportState>): void {
    if (viewport.scale !== undefined) {
      this._scale = Math.max(this.config.minZoom, Math.min(this.config.maxZoom, viewport.scale))
    }
    if (viewport.offsetX !== undefined) {
      this._offsetX = viewport.offsetX
    }
    if (viewport.offsetY !== undefined) {
      this._offsetY = viewport.offsetY
    }
  }

  /**
   * 屏幕坐标转世界坐标
   * @param screenX 屏幕 X 坐标
   * @param screenY 屏幕 Y 坐标
   */
  screenToWorld(screenX: number, screenY: number): { x: number; y: number } {
    return {
      x: (screenX - this._offsetX) / this._scale,
      y: (screenY - this._offsetY) / this._scale,
    }
  }

  /**
   * 世界坐标转屏幕坐标
   * @param worldX 世界 X 坐标
   * @param worldY 世界 Y 坐标
   */
  worldToScreen(worldX: number, worldY: number): { x: number; y: number } {
    return {
      x: worldX * this._scale + this._offsetX,
      y: worldY * this._scale + this._offsetY,
    }
  }

  /**
   * 处理滚轮缩放
   * @param deltaX 鼠标 X 坐标
   * @param deltaY 鼠标 Y 坐标
   * @param delta 滚轮增量（正值为放大，负值为缩小）
   * @returns 视口变化信息
   */
  handleWheel(deltaX: number, deltaY: number, delta: number): {
    previousScale: number
    scale: number
  } {
    const previousScale = this._scale
    const zoomDelta = delta > 0 ? -this.config.zoomSpeed : this.config.zoomSpeed
    const newScale = Math.max(this.config.minZoom, Math.min(this.config.maxZoom, this._scale * (1 + zoomDelta)))

    // 计算鼠标位置的世界坐标
    const worldX = (deltaX - this._offsetX) / this._scale
    const worldY = (deltaY - this._offsetY) / this._scale

    this._scale = newScale

    // 保持鼠标位置不变，调整偏移量
    this._offsetX = deltaX - worldX * this._scale
    this._offsetY = deltaY - worldY * this._scale

    return { previousScale, scale: this._scale }
  }

  /**
   * 开始平移
   * @param clientX 鼠标客户端 X 坐标
   * @param clientY 鼠标客户端 Y 坐标
   */
  startPan(clientX: number, clientY: number): void {
    this._isPanning = true
    this.panStartX = clientX
    this.panStartY = clientY
    this.lastPanOffsetX = this._offsetX
    this.lastPanOffsetY = this._offsetY
  }

  /**
   * 执行平移
   * @param clientX 鼠标客户端 X 坐标
   * @param clientY 鼠标客户端 Y 坐标
   * @returns 平移变化信息
   */
  doPan(clientX: number, clientY: number): {
    previousX: number
    previousY: number
    offsetX: number
    offsetY: number
  } {
    if (!this._isPanning) {
      return { previousX: this._offsetX, previousY: this._offsetY, offsetX: this._offsetX, offsetY: this._offsetY }
    }

    const previousX = this._offsetX
    const previousY = this._offsetY

    const dx = clientX - this.panStartX
    const dy = clientY - this.panStartY

    this._offsetX = this.lastPanOffsetX + dx
    this._offsetY = this.lastPanOffsetY + dy

    return { previousX, previousY, offsetX: this._offsetX, offsetY: this._offsetY }
  }

  /**
   * 结束平移
   */
  endPan(): void {
    this._isPanning = false
  }

  /**
   * 设置缩放比例（以画布中心为基准）
   * @param scale 新缩放比例
   */
  setZoom(scale: number): { previousScale: number; scale: number } {
    const centerX = this.config.canvasWidth / 2
    const centerY = this.config.canvasHeight / 2

    const previousScale = this._scale
    const newScale = Math.max(this.config.minZoom, Math.min(this.config.maxZoom, scale))

    // 计算中心点的世界坐标
    const worldX = (centerX - this._offsetX) / this._scale
    const worldY = (centerY - this._offsetY) / this._scale

    this._scale = newScale

    // 保持中心点不变，调整偏移量
    this._offsetX = centerX - worldX * this._scale
    this._offsetY = centerY - worldY * this._scale

    return { previousScale, scale: this._scale }
  }

  /**
   * 放大
   */
  zoomIn(): { previousScale: number; scale: number } {
    return this.setZoom(this._scale * (1 + this.config.zoomSpeed))
  }

  /**
   * 缩小
   */
  zoomOut(): { previousScale: number; scale: number } {
    return this.setZoom(this._scale * (1 - this.config.zoomSpeed))
  }

  /**
   * 自适应内容
   * @param bounds 内容边界
   * @param padding 边距
   */
  fitToContent(bounds: ContentBounds | null, padding: number = 50): void {
    if (!bounds) return

    const contentWidth = bounds.maxX - bounds.minX
    const contentHeight = bounds.maxY - bounds.minY

    const scaleX = (this.config.canvasWidth - padding * 2) / contentWidth
    const scaleY = (this.config.canvasHeight - padding * 2) / contentHeight
    const newScale = Math.max(this.config.minZoom, Math.min(this.config.maxZoom, Math.min(scaleX, scaleY)))

    this._scale = newScale
    this._offsetX = (this.config.canvasWidth - contentWidth * this._scale) / 2 - bounds.minX * this._scale
    this._offsetY = (this.config.canvasHeight - contentHeight * this._scale) / 2 - bounds.minY * this._scale
  }

  /**
   * 重置视口
   */
  reset(): void {
    this._scale = 1
    this._offsetX = 0
    this._offsetY = 0
  }

  /**
   * 平移到指定位置
   * @param x 世界 X 坐标
   * @param y 世界 Y 坐标
   */
  panTo(x: number, y: number): void {
    this._offsetX = this.config.canvasWidth / 2 - x * this._scale
    this._offsetY = this.config.canvasHeight / 2 - y * this._scale
  }

  /**
   * 更新画布尺寸
   * @param width 新宽度
   * @param height 新高度
   */
  updateCanvasSize(width: number, height: number): void {
    this.config.canvasWidth = width
    this.config.canvasHeight = height
  }
}
