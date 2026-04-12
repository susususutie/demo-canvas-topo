/**
 * 小地图管理器
 * 负责渲染和交互小地图
 */

import type { DAGNode } from '../../core/types'
import { getTheme, getRenderConfig } from '../../config'
import type { ContentBounds } from './ViewportManager'

/**
 * 小地图配置
 */
export interface MinimapConfig {
  width?: number
  height?: number
  padding?: number
  backgroundColor?: string
  borderColor?: string
  viewportColor?: string
  nodeColor?: string
}

/**
 * 小地图管理器类
 * 渲染缩略图并支持通过点击/拖拽导航
 */
export class MinimapManager {
  /** 小地图 Canvas 元素 */
  private minimapCanvas: HTMLCanvasElement | null = null

  /** 小地图容器 */
  private minimapContainer: HTMLDivElement | null = null

  /** 配置 */
  private config: MinimapConfig

  /** 是否正在拖拽 */
  private isDragging: boolean = false

  /** 视口变化回调 */
  private onViewportChange?: (worldX: number, worldY: number) => void

  constructor(config: MinimapConfig = {}) {
    this.config = {
      width: config.width || 150,
      height: config.height || 100,
      padding: config.padding || 10,
      backgroundColor: config.backgroundColor,
      borderColor: config.borderColor,
      viewportColor: config.viewportColor || 'rgba(24, 144, 255, 0.2)',
      nodeColor: config.nodeColor,
    }
  }

  /**
   * 创建小地图
   * @param container 容器元素
   */
  create(container: HTMLElement): void {
    const theme = getTheme()
    const renderConfig = getRenderConfig()

    if (this.minimapCanvas) return

    this.minimapContainer = document.createElement('div')
    this.minimapContainer.style.position = 'absolute'
    this.minimapContainer.style.right = '10px'
    this.minimapContainer.style.bottom = '10px'
    this.minimapContainer.style.border = `${renderConfig.minimap.borderWidth}px solid ${this.config.borderColor || theme.colors.border}`
    this.minimapContainer.style.borderRadius = `${renderConfig.minimap.borderRadius}px`
    this.minimapContainer.style.backgroundColor = this.config.backgroundColor || theme.colors.background
    this.minimapContainer.style.boxShadow = `0 2px 8px ${theme.shadows.minimap}`
    this.minimapContainer.style.zIndex = '1000'
    this.minimapContainer.style.overflow = 'hidden'

    const mmWidth = this.config.width || renderConfig.minimap.width
    const mmHeight = this.config.height || renderConfig.minimap.height
    const containerPadding = renderConfig.minimap.containerPadding
    this.minimapContainer.style.width = `${mmWidth + containerPadding * 2}px`
    this.minimapContainer.style.height = `${mmHeight + containerPadding * 2}px`

    this.minimapCanvas = document.createElement('canvas')
    this.minimapCanvas.width = mmWidth
    this.minimapCanvas.height = mmHeight
    this.minimapCanvas.style.margin = '10px'
    this.minimapCanvas.style.cursor = 'pointer'

    this.minimapContainer.appendChild(this.minimapCanvas)
    container.appendChild(this.minimapContainer)

    // 绑定事件
    this.minimapCanvas.addEventListener('mousedown', this.handleMouseDown.bind(this))
    this.minimapCanvas.addEventListener('mousemove', this.handleMouseMove.bind(this))
    this.minimapCanvas.addEventListener('mouseup', this.handleMouseUp.bind(this))
    this.minimapCanvas.addEventListener('mouseleave', this.handleMouseUp.bind(this))
  }

  /**
   * 设置视口变化回调
   */
  setOnViewportChange(callback: (worldX: number, worldY: number) => void): void {
    this.onViewportChange = callback
  }

  /**
   * 渲染小地图
   * @param nodes 节点数组
   * @param bounds 内容边界
   * @param viewport 当前视口状态
   * @param canvasWidth 主画布宽度
   * @param canvasHeight 主画布高度
   */
  render(
    nodes: DAGNode[],
    bounds: ContentBounds | null,
    viewport: { scale: number; offsetX: number; offsetY: number },
    canvasWidth: number,
    canvasHeight: number
  ): void {
    if (!this.minimapCanvas) return

    const mmCtx = this.minimapCanvas.getContext('2d')
    if (!mmCtx) return

    const theme = getTheme()
    const mmWidth = this.minimapCanvas.width
    const mmHeight = this.minimapCanvas.height

    // 清空背景
    mmCtx.fillStyle = this.config.backgroundColor || theme.colors.background
    mmCtx.fillRect(0, 0, mmWidth, mmHeight)

    if (!bounds) return

    const contentWidth = bounds.maxX - bounds.minX
    const contentHeight = bounds.maxY - bounds.minY

    // 计算缩放比例
    const scaleX = mmWidth / contentWidth
    const scaleY = mmHeight / contentHeight
    const mmScale = Math.min(scaleX, scaleY) * 0.8

    // 计算偏移量
    const offsetX = (mmWidth - contentWidth * mmScale) / 2 - bounds.minX * mmScale
    const offsetY = (mmHeight - contentHeight * mmScale) / 2 - bounds.minY * mmScale

    // 绘制节点缩略图
    mmCtx.fillStyle = this.config.nodeColor || theme.colors.primary
    nodes.forEach(node => {
      const x = node.x * mmScale + offsetX
      const y = node.y * mmScale + offsetY
      const w = node.width * mmScale
      const h = (node.height || 0) * mmScale
      mmCtx.fillRect(x, y, w, h)
    })

    // 绘制视口框
    const viewX = -viewport.offsetX / viewport.scale * mmScale + offsetX
    const viewY = -viewport.offsetY / viewport.scale * mmScale + offsetY
    const viewW = canvasWidth * mmScale
    const viewH = canvasHeight * mmScale

    const viewportStrokeColor = 'rgba(24, 144, 255, 0.5)'
    const viewportFillColor = this.config.viewportColor || 'rgba(24, 144, 255, 0.1)'

    mmCtx.strokeStyle = viewportStrokeColor
    mmCtx.lineWidth = 2
    mmCtx.strokeRect(viewX, viewY, viewW, viewH)
    mmCtx.fillStyle = viewportFillColor
    mmCtx.fillRect(viewX, viewY, viewW, viewH)
  }

  /**
   * 处理鼠标按下
   */
  private handleMouseDown(e: MouseEvent): void {
    if (!this.minimapCanvas) return
    this.isDragging = true
    this.panToPosition(e.clientX, e.clientY)
  }

  /**
   * 处理鼠标移动
   */
  private handleMouseMove(e: MouseEvent): void {
    if (!this.minimapCanvas || !this.isDragging) return
    this.panToPosition(e.clientX, e.clientY)
  }

  /**
   * 处理鼠标抬起
   */
  private handleMouseUp(): void {
    this.isDragging = false
  }

  /**
   * 计算并导航到指定位置
   */
  private panToPosition(clientX: number, clientY: number): void {
    if (!this.minimapCanvas || !this.onViewportChange) return

    const rect = this.minimapCanvas.getBoundingClientRect()
    const mmX = clientX - rect.left
    const mmY = clientY - rect.top

    // 这里需要外部提供 bounds 信息，暂时存储坐标
    // 实际转换在 CanvasRenderer 中进行
    this.onViewportChange(mmX, mmY)
  }

  /**
   * 将小地图坐标转换为世界坐标
   */
  minimapToWorld(
    mmX: number,
    mmY: number,
    bounds: ContentBounds
  ): { worldX: number; worldY: number } {
    if (!this.minimapCanvas) return { worldX: 0, worldY: 0 }

    const mmWidth = this.minimapCanvas.width
    const mmHeight = this.minimapCanvas.height

    const contentWidth = bounds.maxX - bounds.minX
    const contentHeight = bounds.maxY - bounds.minY

    const mmScale = Math.min(mmWidth / contentWidth, mmHeight / contentHeight) * 0.8

    const mmOffsetX = (mmWidth - contentWidth * mmScale) / 2 - bounds.minX * mmScale
    const mmOffsetY = (mmHeight - contentHeight * mmScale) / 2 - bounds.minY * mmScale

    const worldX = (mmX - mmOffsetX) / mmScale
    const worldY = (mmY - mmOffsetY) / mmScale

    return { worldX, worldY }
  }

  /**
   * 获取小地图 Canvas
   */
  getCanvas(): HTMLCanvasElement | null {
    return this.minimapCanvas
  }

  /**
   * 获取小地图容器
   */
  getContainer(): HTMLDivElement | null {
    return this.minimapContainer
  }

  /**
   * 销毁小地图
   */
  destroy(): void {
    if (this.minimapCanvas) {
      this.minimapCanvas.removeEventListener('mousedown', this.handleMouseDown)
      this.minimapCanvas.removeEventListener('mousemove', this.handleMouseMove)
      this.minimapCanvas.removeEventListener('mouseup', this.handleMouseUp)
      this.minimapCanvas.removeEventListener('mouseleave', this.handleMouseUp)
      this.minimapCanvas.remove()
      this.minimapCanvas = null
    }
    if (this.minimapContainer) {
      this.minimapContainer.remove()
      this.minimapContainer = null
    }
  }

  /**
   * 是否已创建
   */
  get isCreated(): boolean {
    return this.minimapCanvas !== null
  }
}
