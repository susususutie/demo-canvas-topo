import { useEffect, useState } from 'react'
import { useDAGCanvas } from './useDAGCanvas'
import type { DAGNode, DAGEdge } from '../core/types'

const largeGraphData = {
  name: 'Large Network Topology',
  nodes: [
    { id: 'core', label: 'Core Router', type: 'circle' as const, x: 350, y: 300, width: 80, height: 80, backgroundColor: '#722ed1', borderColor: '#531dab', labelFontSize: 12 },
    { id: 'sw1', label: 'Switch 1', type: 'rect' as const, x: 150, y: 200, width: 100, height: 50, backgroundColor: '#e6f7ff', borderColor: '#1890ff', bottomText: '10.0.1.1' },
    { id: 'sw2', label: 'Switch 2', type: 'rect' as const, x: 150, y: 350, width: 100, height: 50, backgroundColor: '#e6f7ff', borderColor: '#1890ff', bottomText: '10.0.1.2' },
    { id: 'sw3', label: 'Switch 3', type: 'rect' as const, x: 550, y: 200, width: 100, height: 50, backgroundColor: '#e6f7ff', borderColor: '#1890ff', bottomText: '10.0.2.1' },
    { id: 'sw4', label: 'Switch 4', type: 'rect' as const, x: 550, y: 350, width: 100, height: 50, backgroundColor: '#e6f7ff', borderColor: '#1890ff', bottomText: '10.0.2.2' },
    { id: 's1', label: 'Server 1', type: 'rect' as const, x: 30, y: 100, width: 90, height: 45, backgroundColor: '#f6ffed', borderColor: '#52c41a', bottomText: 'Web' },
    { id: 's2', label: 'Server 2', type: 'rect' as const, x: 30, y: 160, width: 90, height: 45, backgroundColor: '#f6ffed', borderColor: '#52c41a', bottomText: 'API' },
    { id: 's3', label: 'Server 3', type: 'rect' as const, x: 30, y: 290, width: 90, height: 45, backgroundColor: '#f6ffed', borderColor: '#52c41a', bottomText: 'DB Primary' },
    { id: 's4', label: 'Server 4', type: 'rect' as const, x: 30, y: 350, width: 90, height: 45, backgroundColor: '#f6ffed', borderColor: '#52c41a', bottomText: 'DB Replica' },
    { id: 's5', label: 'Server 5', type: 'rect' as const, x: 680, y: 100, width: 90, height: 45, backgroundColor: '#fff7e6', borderColor: '#fa8c16', bottomText: 'Cache' },
    { id: 's6', label: 'Server 6', type: 'rect' as const, x: 680, y: 160, width: 90, height: 45, backgroundColor: '#fff7e6', borderColor: '#fa8c16', bottomText: 'Queue' },
    { id: 's7', label: 'Server 7', type: 'rect' as const, x: 680, y: 290, width: 90, height: 45, backgroundColor: '#fff7e6', borderColor: '#fa8c16', bottomText: 'Worker 1' },
    { id: 's8', label: 'Server 8', type: 'rect' as const, x: 680, y: 350, width: 90, height: 45, backgroundColor: '#fff7e6', borderColor: '#fa8c16', bottomText: 'Worker 2' },
    { id: 'gw1', label: 'Gateway 1', type: 'circle' as const, x: 150, y: 500, width: 70, height: 70, backgroundColor: '#ff4d4f', borderColor: '#cf1322' },
    { id: 'gw2', label: 'Gateway 2', type: 'circle' as const, x: 550, y: 500, width: 70, height: 70, backgroundColor: '#ff4d4f', borderColor: '#cf1322' },
    { id: 'fw1', label: 'Firewall 1', type: 'rect' as const, x: 50, y: 500, width: 70, height: 70, backgroundColor: '#fff0f0', borderColor: '#ff4d4f', borderRadius: 10 },
    { id: 'fw2', label: 'Firewall 2', type: 'rect' as const, x: 650, y: 500, width: 70, height: 70, backgroundColor: '#fff0f0', borderColor: '#ff4d4f', borderRadius: 10 },
    { id: 'lb', label: 'Load Balancer', type: 'circle' as const, x: 350, y: 80, width: 80, height: 80, backgroundColor: '#1890ff', borderColor: '#096dd9' },
  ],
  edges: [
    { id: 'e1', source: 'sw1', target: 'core', sourceX: 200, sourceY: 225, targetX: 350, targetY: 310, strokeColor: '#1890ff', strokeWidth: 3 },
    { id: 'e2', source: 'sw2', target: 'core', sourceX: 200, sourceY: 375, targetX: 350, targetY: 370, strokeColor: '#1890ff', strokeWidth: 3 },
    { id: 'e3', source: 'core', target: 'sw3', sourceX: 430, targetX: 550, sourceY: 310, targetY: 225, strokeColor: '#1890ff', strokeWidth: 3 },
    { id: 'e4', source: 'core', target: 'sw4', sourceX: 430, targetY: 550, sourceY: 370, targetX: 370, strokeColor: '#1890ff', strokeWidth: 3 },
    { id: 'e5', source: 's1', target: 'sw1', sourceX: 120, sourceY: 122, targetX: 150, targetY: 215, strokeColor: '#52c41a', strokeWidth: 2 },
    { id: 'e6', source: 's2', target: 'sw1', sourceX: 120, sourceY: 182, targetX: 150, targetY: 230, strokeColor: '#52c41a', strokeWidth: 2 },
    { id: 'e7', source: 's3', target: 'sw2', sourceX: 120, sourceY: 312, targetX: 150, targetY: 370, strokeColor: '#52c41a', strokeWidth: 2 },
    { id: 'e8', source: 's4', target: 'sw2', sourceX: 120, sourceY: 372, targetX: 150, targetY: 385, strokeColor: '#52c41a', strokeWidth: 2 },
    { id: 'e9', source: 'sw3', target: 's5', sourceX: 650, sourceY: 122, targetX: 680, targetY: 122, strokeColor: '#fa8c16', strokeWidth: 2 },
    { id: 'e10', source: 'sw3', target: 's6', sourceX: 650, sourceY: 182, targetX: 680, targetY: 182, strokeColor: '#fa8c16', strokeWidth: 2 },
    { id: 'e11', source: 'sw4', target: 's7', sourceX: 650, sourceY: 312, targetX: 680, targetY: 312, strokeColor: '#fa8c16', strokeWidth: 2 },
    { id: 'e12', source: 'sw4', target: 's8', sourceX: 650, sourceY: 372, targetX: 680, targetY: 372, strokeColor: '#fa8c16', strokeWidth: 2 },
    { id: 'e13', source: 'sw1', target: 'gw1', sourceX: 200, sourceY: 535, targetX: 185, targetY: 500, strokeColor: '#ff4d4f', strokeWidth: 2 },
    { id: 'e14', source: 'sw3', target: 'gw2', sourceX: 550, sourceY: 535, targetX: 585, targetY: 500, strokeColor: '#ff4d4f', strokeWidth: 2 },
    { id: 'e15', source: 'fw1', target: 'gw1', sourceX: 120, sourceY: 535, targetX: 150, targetY: 535, strokeColor: '#ff4d4f', strokeWidth: 2 },
    { id: 'e16', source: 'fw2', target: 'gw2', sourceX: 650, sourceY: 535, targetX: 620, targetY: 535, strokeColor: '#ff4d4f', strokeWidth: 2 },
    { id: 'e17', source: 'lb', target: 'sw1', sourceX: 350, sourceY: 160, targetX: 200, targetY: 215, strokeColor: '#1890ff', strokeWidth: 2, arrowType: 'none' as const },
    { id: 'e18', source: 'lb', target: 'sw3', sourceX: 430, sourceY: 120, targetX: 550, targetY: 225, strokeColor: '#1890ff', strokeWidth: 2, arrowType: 'none' as const },
  ],
}

function ZoomCanvas({ data, width, height, showControls = true }: {
  data: { name: string; nodes: DAGNode[]; edges: DAGEdge[] }
  width: number
  height: number
  showControls?: boolean
}) {
  const [nodes, setNodes] = useState<DAGNode[]>(data.nodes)
  const [edges, setEdges] = useState<DAGEdge[]>(data.edges)

  // 使用核心架构的 Hook
  const {
    containerRef,
    eventBus,
    viewport,
    selectedNode,
    canUndo,
    canRedo,
    setData,
    deleteNode,
    zoomIn,
    zoomOut,
    fitToContent,
    resetZoom,
    panTo,
    undo,
    redo,
  } = useDAGCanvas({
    width,
    height,
    background: '#fafafa',
    enableZoom: true,
    enableMinimap: true,
    minZoom: 0.1,
    maxZoom: 5,
    zoomSpeed: 0.15,
  })

  // 监听数据变化
  useEffect(() => {
    setNodes(data.nodes)
    setEdges(data.edges)
  }, [data.nodes, data.edges])

  // 监听 EventBus 事件
  useEffect(() => {
    if (!eventBus) return

    const unsubscribers: Array<() => void> = []

    // 节点点击事件
    unsubscribers.push(
      eventBus.on('node:click', (data) => {
        console.log('Node clicked:', data.node.label || data.node.id)
      })
    )

    // 节点双击事件
    unsubscribers.push(
      eventBus.on('node:dblclick', (data) => {
        console.log('Node double-clicked:', data.node.label || data.node.id)
        panTo(data.node.x + data.node.width / 2, data.node.y + (data.node.height || 0) / 2)
      })
    )

    // 节点删除请求事件
    unsubscribers.push(
      eventBus.on('node:delete:request', (data) => {
        console.log('Node deleted:', data.node.label || data.node.id)
        setNodes(prev => prev.filter(n => n.id !== data.node.id))
        setEdges(prev => prev.filter(e => e.source !== data.node.id && e.target !== data.node.id))
      })
    )

    return () => {
      unsubscribers.forEach(unsub => unsub())
    }
  }, [eventBus, panTo])

  // 当数据变化时更新
  useEffect(() => {
    setData(nodes, edges)
  }, [nodes, edges, setData])

  const handleDelete = () => {
    if (selectedNode) {
      deleteNode(selectedNode.id)
      setNodes(prev => prev.filter(n => n.id !== selectedNode.id))
      setEdges(prev => prev.filter(e => e.source !== selectedNode.id && e.target !== selectedNode.id))
    }
  }

  return (
    <div>
      <div
        ref={containerRef}
        style={{
          border: '1px solid #e8e8e8',
          borderRadius: 8,
          overflow: 'hidden',
          background: '#fafafa',
          marginBottom: 12,
        }}
      />
      {showControls && (
        <>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 12px',
              background: '#fff',
              border: '1px solid #e8e8e8',
              borderRadius: 8,
              marginBottom: 8,
              flexWrap: 'wrap',
            }}
          >
            <button
              onClick={undo}
              disabled={!canUndo}
              style={{
                padding: '4px 12px',
                background: canUndo ? '#fa8c16' : '#d9d9d9',
                color: '#fff',
                border: 'none',
                borderRadius: 4,
                cursor: canUndo ? 'pointer' : 'not-allowed',
                fontSize: 12,
              }}
            >
              撤销 (Ctrl+Z)
            </button>
            <button
              onClick={redo}
              disabled={!canRedo}
              style={{
                padding: '4px 12px',
                background: canRedo ? '#fa8c16' : '#d9d9d9',
                color: '#fff',
                border: 'none',
                borderRadius: 4,
                cursor: canRedo ? 'pointer' : 'not-allowed',
                fontSize: 12,
              }}
            >
              重做 (Ctrl+Y)
            </button>
            <button
              onClick={zoomIn}
              style={{
                padding: '4px 12px',
                background: '#1890ff',
                color: '#fff',
                border: 'none',
                borderRadius: 4,
                cursor: 'pointer',
                fontSize: 12,
              }}
            >
              放大
            </button>
            <button
              onClick={zoomOut}
              style={{
                padding: '4px 12px',
                background: '#1890ff',
                color: '#fff',
                border: 'none',
                borderRadius: 4,
                cursor: 'pointer',
                fontSize: 12,
              }}
            >
              缩小
            </button>
            <button
              onClick={fitToContent}
              style={{
                padding: '4px 12px',
                background: '#52c41a',
                color: '#fff',
                border: 'none',
                borderRadius: 4,
                cursor: 'pointer',
                fontSize: 12,
              }}
            >
              适应内容
            </button>
            <button
              onClick={resetZoom}
              style={{
                padding: '4px 12px',
                background: '#722ed1',
                color: '#fff',
                border: 'none',
                borderRadius: 4,
                cursor: 'pointer',
                fontSize: 12,
              }}
            >
              重置视图
            </button>
            <span style={{ marginLeft: 'auto', fontSize: 12, color: '#666' }}>
              缩放: {(viewport.scale * 100).toFixed(0)}%
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '8px 12px',
              background: '#fff',
              border: '1px solid #e8e8e8',
              borderRadius: 8,
            }}
          >
            <span style={{ fontSize: 12, color: '#666' }}>
              {selectedNode ? (
                <>已选中: <strong>{selectedNode.label || selectedNode.id}</strong> (Type: {selectedNode.type})</>
              ) : (
                '点击节点以选中'
              )}
            </span>
            {selectedNode && (
              <button
                onClick={handleDelete}
                style={{
                  padding: '4px 12px',
                  background: '#ff4d4f',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 4,
                  cursor: 'pointer',
                  fontSize: 12,
                }}
              >
                删除节点
              </button>
            )}
            <span style={{ marginLeft: 'auto', fontSize: 11, color: '#999' }}>
              滚轮缩放 | 拖拽空白区域平移 | 双击定位 | 拖拽节点移动
            </span>
          </div>
        </>
      )}
    </div>
  )
}

export default function Canvas2DZoomDemo() {
  return (
    <div style={{ padding: 24, background: '#f0f2f5', minHeight: '100%' }}>
      <h1 style={{ marginBottom: 16, fontSize: 24, fontWeight: 600, color: '#1f1f1f' }}>
        Canvas 2D 缩放与小地图演示
      </h1>
      <p style={{ marginBottom: 24, fontSize: 14, color: '#666', lineHeight: 1.6 }}>
        Canvas 2D渲染器支持画布缩放、平移和小地图功能。这些功能可以按需启用，提供更好的大画布导航体验。
      </p>
      <div style={{ marginBottom: 32 }}>
        <h3 style={{ marginBottom: 12, fontSize: 18, fontWeight: 500, color: '#262626' }}>
          复杂网络拓扑图 (带缩放和小地图)
        </h3>
        <ZoomCanvas data={largeGraphData} width={800} height={650} />
      </div>
      <div
        style={{
          marginTop: 24,
          padding: 16,
          background: '#fff',
          border: '1px solid #e8e8e8',
          borderRadius: 8,
        }}
      >
        <h4 style={{ marginBottom: 12, fontSize: 16, fontWeight: 500, color: '#262626' }}>
          功能说明
        </h4>
        <ul style={{ margin: 0, paddingLeft: 20, fontSize: 13, color: '#666', lineHeight: 1.8 }}>
          <li><strong>鼠标滚轮缩放</strong> - 在画布上滚动鼠标滚轮可以缩放视图，缩放中心在鼠标位置</li>
          <li><strong>平移画布</strong> - 按住Shift键并拖拽可以平移视图，也可以使用鼠标中键拖拽</li>
          <li><strong>小地图导航</strong> - 右下角的小地图显示整体布局，蓝框表示当前视口，点击或拖拽可快速导航</li>
          <li><strong>双击定位</strong> - 双击节点会自动平移到该节点位置</li>
          <li><strong>控制按钮</strong> - 提供放大、缩小、适应内容、重置视图等快捷操作</li>
          <li><strong>实时缩放显示</strong> - 工具栏显示当前缩放比例</li>
        </ul>
      </div>
    </div>
  )
}