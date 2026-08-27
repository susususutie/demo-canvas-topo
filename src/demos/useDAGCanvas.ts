import React, { useEffect, useRef, useCallback, useState } from 'react'
import { DAGModel } from '../core/DAGModel'
import { HistoryManager } from '../core/HistoryManager'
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
  /** 是否可以撤销 */
  canUndo: boolean
  /** 是否可以重做 */
  canRedo: boolean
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
  /** 撤销（Ctrl+Z） */
  undo: () => void
  /** 重做（Ctrl+Shift+Z / Ctrl+Y） */
  redo: () => void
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
  const historyManagerRef = useRef<HistoryManager | null>(null)

  const [viewport, setViewport] = useState<ViewportState>({ scale: 1, offsetX: 0, offsetY: 0 })
  const [selectedNode, setSelectedNode] = useState<DAGNode | null>(null)
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)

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

    // 3. 创建历史记录管理器并保存初始状态
    const historyManager = new HistoryManager({ maxHistory: 50 })
    historyManagerRef.current = historyManager
    historyManager.push(model.getGraph())

    // 4. 创建 Controller 实例（业务逻辑控制器）
    if (config.enableController !== false) {
      const controller = new LinkArrangeController(model, eventBus, config.controllerConfig)
      controllerRef.current = controller
    }

    // 5. 通过 RendererFactory 创建渲染器（传入 EventBus）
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

    // 6. 监听 EventBus 事件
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
      if (modelRef.current && historyManagerRef.current) {
        modelRef.current.deleteNode(data.node.id)
        setSelectedNode(null)
        // 删除后推快照（与其他 API 方法保持一致）
        historyManagerRef.current.push(modelRef.current.getGraph())
        setCanUndo(historyManagerRef.current.canUndo())
        setCanRedo(historyManagerRef.current.canRedo())
        const nodes = modelRef.current.getAllNodes()
        const edges = modelRef.current.getAllEdges()
        rendererRef.current?.render(nodes, edges)
      }
    })

    // 拖拽结束时保存快照（拖拽过程中不记录，避免快照膨胀）
    eventBus.on('node:drag:end', () => {
      if (modelRef.current && historyManagerRef.current) {
        historyManagerRef.current.push(modelRef.current.getGraph())
        setCanUndo(historyManagerRef.current.canUndo())
        setCanRedo(historyManagerRef.current.canRedo())
      }
    })

    // 清理函数
    return () => {
      renderer.destroy()
      eventBus.offAll()
      model.clear()
      historyManager.clear()
      rendererRef.current = null
      eventBusRef.current = null
      modelRef.current = null
      controllerRef.current = null
      historyManagerRef.current = null
    }
  }, [config.width, config.height, config.background, config.enableZoom, config.enableMinimap, config.minZoom, config.maxZoom, config.zoomSpeed, config.rendererType, config.enableController, config.controllerConfig])

  // 渲染当前数据
  const render = useCallback(() => {
    if (!rendererRef.current || !modelRef.current) return
    const nodes = modelRef.current.getAllNodes()
    const edges = modelRef.current.getAllEdges()
    rendererRef.current.render(nodes, edges)
  }, [])

  // 推送快照并更新 canUndo/canRedo 状态
  const pushHistory = useCallback(() => {
    if (!modelRef.current || !historyManagerRef.current) return
    historyManagerRef.current.push(modelRef.current.getGraph())
    setCanUndo(historyManagerRef.current.canUndo())
    setCanRedo(historyManagerRef.current.canRedo())
  }, [])

  // 撤销
  const undo = useCallback(() => {
    const snapshot = historyManagerRef.current?.undo()
    if (snapshot && modelRef.current) {
      modelRef.current.setGraph(snapshot)
      setSelectedNode(null)
      render()
      setCanUndo(historyManagerRef.current?.canUndo() ?? false)
      setCanRedo(historyManagerRef.current?.canRedo() ?? false)
    }
  }, [render])

  // 重做
  const redo = useCallback(() => {
    const snapshot = historyManagerRef.current?.redo()
    if (snapshot && modelRef.current) {
      modelRef.current.setGraph(snapshot)
      setSelectedNode(null)
      render()
      setCanUndo(historyManagerRef.current?.canUndo() ?? false)
      setCanRedo(historyManagerRef.current?.canRedo() ?? false)
    }
  }, [render])

  // 键盘快捷键：Ctrl+Z (undo), Ctrl+Shift+Z / Ctrl+Y (redo)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return
      if (e.key === 'z' && !e.shiftKey) {
        e.preventDefault()
        undo()
      } else if ((e.key === 'z' && e.shiftKey) || e.key === 'y') {
        e.preventDefault()
        redo()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [undo, redo])

  // 批量设置节点和边
  const setData = useCallback((nodes: DAGNode[], edges: DAGEdge[]) => {
    if (!modelRef.current || !rendererRef.current) return

    modelRef.current.clear()

    nodes.forEach(node => {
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
    pushHistory()
  }, [pushHistory])

  // 创建节点
  const createNode = useCallback((options: CreateNodeOptions): DAGNode | undefined => {
    if (!modelRef.current) return undefined
    const node = modelRef.current.createNode(options)
    render()
    pushHistory()
    return node
  }, [render, pushHistory])

  // 创建边
  const createEdge = useCallback((options: CreateEdgeOptions): DAGEdge | null => {
    if (!modelRef.current) return null
    const edge = modelRef.current.createEdge(options)
    render()
    pushHistory()
    return edge
  }, [render, pushHistory])

  // 删除节点
  const deleteNode = useCallback((id: string): boolean => {
    if (!modelRef.current) return false
    const result = modelRef.current.deleteNode(id)
    if (result) {
      setSelectedNode(null)
      render()
      pushHistory()
    }
    return result
  }, [render, pushHistory])

  // 删除边
  const deleteEdge = useCallback((id: string): boolean => {
    if (!modelRef.current) return false
    const result = modelRef.current.deleteEdge(id)
    if (result) {
      render()
      pushHistory()
    }
    return result
  }, [render, pushHistory])

  // 清空
  const clear = useCallback(() => {
    if (!modelRef.current) return
    modelRef.current.clear()
    setSelectedNode(null)
    render()
    pushHistory()
  }, [render, pushHistory])

  // 视口操作（不产生历史记录）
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
      pushHistory()
    }
    return edge
  }, [createEdge, render, pushHistory])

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
      pushHistory()
    }
    return result
  }, [deleteEdge, render, pushHistory])

  return {
    containerRef,
    model: modelRef.current,
    eventBus: eventBusRef.current,
    controller: controllerRef.current,
    renderer: rendererRef.current,
    viewport,
    selectedNode,
    canUndo,
    canRedo,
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
    undo,
    redo,
  }
}

export default useDAGCanvas
