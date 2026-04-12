import React, { useEffect, useRef, useCallback, useState } from 'react'
import { DAGModel } from '../core/DAGModel'
import { DAGEventBus } from '../events/DAGEvent'
import { LinkArrangeController, type LinkArrangeConfig } from '../controller/LinkArrangeController'
import { RendererFactory } from '../renderer/RendererFactory'
import type { IViewportRenderer } from '../renderer/interfaces'
import type { DAGNode, DAGEdge, CreateNodeOptions, CreateEdgeOptions } from '../core/types'

export interface UseDAGCanvasConfig {
  /** 容器宽度 */
  width: number
  /** 容器高度 */
  height: number
  /** 背景颜色 */
  background?: string
  /** 是否启用缩放 */
  enableZoom?: boolean
  /** 是否启用小地图 */
  enableMinimap?: boolean
  /** 最小缩放比例 */
  minZoom?: number
  /** 最大缩放比例 */
  maxZoom?: number
  /** 缩放速度 */
  zoomSpeed?: number
  /** 渲染器类型 */
  rendererType?: '2d' | '3d'
  /** 是否启用 Controller（节点拖拽、连接等高级功能） */
  enableController?: boolean
  /** Controller 配置 */
  controllerConfig?: Partial<LinkArrangeConfig>
}

export interface ViewportState {
  scale: number
  offsetX: number
  offsetY: number
}

export interface UseDAGCanvasReturn {
  /** 容器 ref */
  containerRef: React.RefObject<HTMLDivElement>
  /** DAGModel 实例 */
  model: DAGModel | null
  /** EventBus 实例 */
  eventBus: DAGEventBus | null
  /** Controller 实例 */
  controller: LinkArrangeController | null
  /** 渲染器实例 */
  renderer: IViewportRenderer | null
  /** 视口状态 */
  viewport: ViewportState
  /** 选中的节点 */
  selectedNode: DAGNode | null
  /** 渲染当前数据 */
  render: () => void
  /** 批量设置节点和边 */
  setData: (nodes: DAGNode[], edges: DAGEdge[]) => void
  /** 使用 Model API 创建节点 */
  createNode: (options: CreateNodeOptions) => DAGNode | undefined
  /** 使用 Model API 创建边 */
  createEdge: (options: CreateEdgeOptions) => DAGEdge | null
  /** 删除节点 */
  deleteNode: (id: string) => boolean
  /** 删除边 */
  deleteEdge: (id: string) => boolean
  /** 清空所有数据 */
  clear: () => void
  /** 放大 */
  zoomIn: () => void
  /** 缩小 */
  zoomOut: () => void
  /** 适应内容 */
  fitToContent: () => void
  /** 重置视图 */
  resetZoom: () => void
  /** 平移到指定位置 */
  panTo: (x: number, y: number) => void
  /** 连接两个节点 */
  connectNodes: (sourceId: string, targetId: string, options?: Partial<DAGEdge>) => DAGEdge | null
  /** 断开两个节点的连接 */
  disconnectNodes: (sourceId: string, targetId: string) => boolean
}

/**
 * DAG Canvas Hook
 * 封装核心架构的使用，提供统一的 API
 * 
 * 架构：Model (DAGModel) → Controller (LinkArrangeController) → EventBus → Renderer
 */
export function useDAGCanvas(config: UseDAGCanvasConfig): UseDAGCanvasReturn {
  const containerRef = useRef<HTMLDivElement>(null)
  const modelRef = useRef<DAGModel | null>(null)
  const eventBusRef = useRef<DAGEventBus | null>(null)
  const controllerRef = useRef<LinkArrangeController | null>(null)
  const rendererRef = useRef<IViewportRenderer | null>(null)

  const [viewport, setViewport] = useState<ViewportState>({ scale: 1, offsetX: 0, offsetY: 0 })
  const [selectedNode, setSelectedNode] = useState<DAGNode | null>(null)

  // 初始化核心架构
  useEffect(() => {
    if (!containerRef.current) return

    const container = containerRef.current
    container.style.position = 'relative'

    // 1. 创建 EventBus 实例（统一事件系统）
    const eventBus = new DAGEventBus()
    eventBusRef.current = eventBus

    // 2. 创建 DAGModel 实例（数据模型）
    const model = new DAGModel()
    modelRef.current = model

    // 3. 创建 Controller 实例（业务逻辑控制器）
    if (config.enableController !== false) {
      const controller = new LinkArrangeController(model, eventBus, config.controllerConfig)
      controllerRef.current = controller
    }

    // 4. 通过 RendererFactory 创建渲染器（传入 EventBus）
    const renderer = RendererFactory.create(container, {
      type: config.rendererType || '2d',
      width: config.width,
      height: config.height,
      background: config.background || '#fafafa',
      enableZoom: config.enableZoom ?? true,
      enableMinimap: config.enableMinimap ?? false,
      minZoom: config.minZoom,
      maxZoom: config.maxZoom,
      zoomSpeed: config.zoomSpeed,
    }, eventBus) as IViewportRenderer
    rendererRef.current = renderer

    // 5. 监听 EventBus 事件
    eventBus.on('node:select', (data) => {
      setSelectedNode(data.node)
    })

    eventBus.on('node:unselect', () => {
      setSelectedNode(null)
    })

    eventBus.on('viewport:change', (data) => {
      setViewport({
        scale: data.scale,
        offsetX: data.offsetX,
        offsetY: data.offsetY,
      })
    })

    eventBus.on('node:delete:request', (data) => {
      // 处理删除请求
      if (modelRef.current) {
        modelRef.current.deleteNode(data.node.id)
        setSelectedNode(null)
        // 触发重新渲染
        const nodes = modelRef.current.getAllNodes()
        const edges = modelRef.current.getAllEdges()
        rendererRef.current?.render(nodes, edges)
      }
    })

    // 清理函数
    return () => {
      renderer.destroy()
      eventBus.offAll()
      model.clear()
      rendererRef.current = null
      eventBusRef.current = null
      modelRef.current = null
      controllerRef.current = null
    }
  }, [config.width, config.height, config.background, config.enableZoom, config.enableMinimap, config.minZoom, config.maxZoom, config.zoomSpeed, config.rendererType, config.enableController, config.controllerConfig])

  // 渲染当前数据
  const render = useCallback(() => {
    if (!rendererRef.current || !modelRef.current) return
    const nodes = modelRef.current.getAllNodes()
    const edges = modelRef.current.getAllEdges()
    rendererRef.current.render(nodes, edges)
  }, [])

  // 批量设置节点和边
  const setData = useCallback((nodes: DAGNode[], edges: DAGEdge[]) => {
    if (!modelRef.current || !rendererRef.current) return

    modelRef.current.clear()

    // 设置节点 - 直接将节点数据传入渲染器
    // 由于节点类型复杂，使用渲染器直接渲染而非通过 Model 创建
    nodes.forEach(node => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      // 使用 Model 存储节点数据
      // label 是必填项，如果没有 label 则使用 id 作为默认值
      modelRef.current!.createNode({
        id: node.id,
        type: node.type,
        label: node.label || node.id,
        x: node.x,
        y: node.y,
        width: node.width,
        height: node.height,
        backgroundColor: (node as any).backgroundColor,
        borderColor: (node as any).borderColor,
        borderRadius: (node as any).borderRadius,
        borderWidth: (node as any).borderWidth,
        labelColor: (node as any).labelColor,
        labelFontSize: (node as any).labelFontSize,
        image: (node as any).image,
        imageWidth: (node as any).imageWidth,
        imageHeight: (node as any).imageHeight,
        bottomText: (node as any).bottomText,
      })
    })

    // 设置边 - 由于边的连接点坐标已提供，直接渲染
    // 创建边时需要 source 和 target 节点存在
    edges.forEach(edge => {
      modelRef.current!.createEdge({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        label: edge.label,
        strokeColor: edge.strokeColor,
        strokeWidth: edge.strokeWidth,
        arrowType: edge.arrowType,
      })
    })

    // 直接使用渲染器渲染原始数据（保持边连接点坐标）
    rendererRef.current.render(nodes, edges)
  }, [])

  // 创建节点
  const createNode = useCallback((options: CreateNodeOptions): DAGNode | undefined => {
    if (!modelRef.current) return undefined
    const node = modelRef.current.createNode(options)
    render()
    return node
  }, [render])

  // 创建边
  const createEdge = useCallback((options: CreateEdgeOptions): DAGEdge | null => {
    if (!modelRef.current) return null
    const edge = modelRef.current.createEdge(options)
    render()
    return edge
  }, [render])

  // 删除节点
  const deleteNode = useCallback((id: string): boolean => {
    if (!modelRef.current) return false
    const result = modelRef.current.deleteNode(id)
    if (result) {
      setSelectedNode(null)
      render()
    }
    return result
  }, [render])

  // 删除边
  const deleteEdge = useCallback((id: string): boolean => {
    if (!modelRef.current) return false
    const result = modelRef.current.deleteEdge(id)
    if (result) {
      render()
    }
    return result
  }, [render])

  // 清空
  const clear = useCallback(() => {
    if (!modelRef.current) return
    modelRef.current.clear()
    setSelectedNode(null)
    render()
  }, [render])

  // 视口操作
  const zoomIn = useCallback(() => {
    rendererRef.current?.zoomIn()
  }, [])

  const zoomOut = useCallback(() => {
    rendererRef.current?.zoomOut()
  }, [])

  const fitToContent = useCallback(() => {
    rendererRef.current?.fitToContent()
  }, [])

  const resetZoom = useCallback(() => {
    rendererRef.current?.resetZoom()
  }, [])

  const panTo = useCallback((x: number, y: number) => {
    rendererRef.current?.panTo(x, y)
  }, [])

  // 连接两个节点
  const connectNodes = useCallback((sourceId: string, targetId: string, options?: Partial<DAGEdge>): DAGEdge | null => {
    if (!controllerRef.current) {
      // 如果没有启用 Controller，直接使用 Model 创建边
      const edge = createEdge({ source: sourceId, target: targetId, ...options })
      return edge
    }
    const edge = controllerRef.current.connectNodes(sourceId, targetId, options)
    if (edge) {
      render()
    }
    return edge
  }, [createEdge, render])

  // 断开两个节点的连接
  const disconnectNodes = useCallback((sourceId: string, targetId: string): boolean => {
    if (!controllerRef.current) {
      // 如果没有启用 Controller，直接使用 Model 删除边
      const edges = modelRef.current?.getAllEdges() || []
      const edge = edges.find(e => e.source === sourceId && e.target === targetId)
      if (edge) {
        return deleteEdge(edge.id)
      }
      return false
    }
    const result = controllerRef.current.disconnectNodes(sourceId, targetId)
    if (result) {
      render()
    }
    return result
  }, [deleteEdge, render])

  return {
    containerRef,
    model: modelRef.current,
    eventBus: eventBusRef.current,
    controller: controllerRef.current,
    renderer: rendererRef.current,
    viewport,
    selectedNode,
    render,
    setData,
    createNode,
    createEdge,
    deleteNode,
    deleteEdge,
    clear,
    zoomIn,
    zoomOut,
    fitToContent,
    resetZoom,
    panTo,
    connectNodes,
    disconnectNodes,
  }
}

export default useDAGCanvas