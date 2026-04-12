import { useEffect, useRef, useState } from 'react'
import { CanvasRenderer } from '../renderer/CanvasRenderer'
import type { ViewportState } from '../renderer/CanvasRenderer'
import type { DAGNode, DAGEdge } from '../core/types'

const allNodeTypesData = {
  name: 'All Node Types',
  nodes: [
    { id: 'circle1', label: 'Circle', type: 'circle' as const, x: 100, y: 80, width: 80, height: 80, backgroundColor: '#52c41a', borderColor: '#389e0d' },
    { id: 'rect1', label: 'Rectangle', type: 'rect' as const, x: 250, y: 80, width: 100, height: 60, backgroundColor: '#1890ff', borderColor: '#096dd9', borderRadius: 8 },
    { id: 'double1', label: 'Double', type: 'double' as const, x: 420, y: 70, width: 120, height: 80, backgroundColor: '#722ed1', borderColor: '#531dab' },
    { id: 'cube1', label: 'Cube', type: 'cube' as const, x: 620, y: 60, width: 90, height: 90, backgroundColor: '#fa8c16', borderColor: '#d46b08' },
    { id: 'cylinder1', label: 'Cylinder', type: 'cylinder' as const, x: 100, y: 250, width: 80, height: 100, backgroundColor: '#ff4d4f', borderColor: '#cf1322' },
    { id: 'sphere1', label: 'Sphere', type: 'sphere' as const, x: 260, y: 250, width: 90, height: 90, backgroundColor: '#13c2c2', borderColor: '#08979c' },
    { id: 'poly1', label: 'Tetrahedron', type: 'polyhedron' as const, polyhedronType: 'tetrahedron' as const, x: 430, y: 250, width: 80, height: 80, backgroundColor: '#eb2f96', borderColor: '#c41e7f' },
    { id: 'poly2', label: 'Octahedron', type: 'polyhedron' as const, polyhedronType: 'octahedron' as const, x: 580, y: 250, width: 80, height: 80, backgroundColor: '#faad14', borderColor: '#d48806' },
    { id: 'poly3', label: 'Icosahedron', type: 'polyhedron' as const, polyhedronType: 'icosahedron' as const, x: 730, y: 250, width: 80, height: 80, backgroundColor: '#a0d911', borderColor: '#7cb305' },
    { id: 'cube2', label: 'Isometric', type: 'cube' as const, x: 100, y: 430, width: 80, height: 80, backgroundColor: '#2f54d0', borderColor: '#1d39c4' },
    { id: 'sphere2', label: 'Globe', type: 'sphere' as const, x: 250, y: 430, width: 80, height: 80, backgroundColor: '#597ef7', borderColor: '#3f7ef7' },
    { id: 'cylinder2', label: 'Tall', type: 'cylinder' as const, x: 400, y: 420, width: 60, height: 120, backgroundColor: '#73d13d', borderColor: '#52c41a' },
    { id: 'rect2', label: 'Rounded', type: 'rect' as const, x: 530, y: 430, width: 100, height: 70, backgroundColor: '#ff6b6b', borderColor: '#ee5a5a', borderRadius: 20 },
    { id: 'circle2', label: 'Small', type: 'circle' as const, x: 700, y: 440, width: 50, height: 50, backgroundColor: '#40c9c6', borderColor: '#18b2b0' },
    { id: 'card1', label: 'User Profile', type: 'card' as const, x: 100, y: 620, width: 140, height: 100, title: 'John Doe', description: 'Software Engineer', badge: 'Active', status: 'success' as const, backgroundColor: '#ffffff', borderColor: '#e8e8e8' },
    { id: 'card2', label: 'Project Card', type: 'card' as const, x: 280, y: 620, width: 160, height: 120, title: 'Canvas Demo', description: 'Interactive topology visualization with zoom and pan support', badge: 'New', badgeBackgroundColor: '#1890ff', image: 'https://via.placeholder.com/60', imagePosition: 'top' as const, status: 'info' as const, backgroundColor: '#f6ffed', borderColor: '#52c41a' },
    { id: 'card3', label: 'Server Card', type: 'card' as const, x: 480, y: 620, width: 180, height: 110, title: 'Production Server', description: '12.34.56.78', footerText: 'Last updated: 2 hours ago', status: 'warning' as const, gradient: { start: '#667eea', end: '#764ba2', angle: 135 }, borderColor: '#667eea' },
    { id: 'card4', label: 'Alert Card', type: 'card' as const, x: 700, y: 620, width: 150, height: 100, title: 'Critical Error', description: 'System overload detected', badge: 'Error', badgeBackgroundColor: '#ff4d4f', status: 'error' as const, backgroundColor: '#fff2f0', borderColor: '#ff4d4f' },
  ],
  edges: [
    { id: 'e1', source: 'circle1', target: 'rect1', sourceX: 140, sourceY: 120, targetX: 250, targetY: 110, strokeColor: '#1890ff' },
    { id: 'e2', source: 'rect1', target: 'double1', sourceX: 300, sourceY: 110, targetX: 420, targetY: 110, strokeColor: '#1890ff' },
    { id: 'e3', source: 'double1', target: 'cube1', sourceX: 480, sourceY: 110, targetX: 620, targetY: 105, strokeColor: '#1890ff' },
    { id: 'e4', source: 'circle1', target: 'cylinder1', sourceX: 140, sourceY: 130, targetX: 140, targetY: 250, strokeColor: '#52c41a' },
    { id: 'e5', source: 'cylinder1', target: 'sphere1', sourceX: 180, sourceY: 300, targetX: 260, targetY: 295, strokeColor: '#52c41a' },
    { id: 'e6', source: 'sphere1', target: 'poly1', sourceX: 305, sourceY: 295, targetX: 430, targetY: 290, strokeColor: '#52c41a' },
    { id: 'e7', source: 'poly1', target: 'poly2', sourceX: 470, sourceY: 290, targetX: 580, targetY: 290, strokeColor: '#722ed1' },
    { id: 'e8', source: 'poly2', target: 'poly3', sourceX: 620, sourceY: 290, targetX: 730, targetY: 290, strokeColor: '#722ed1' },
    { id: 'e9', source: 'cube2', target: 'sphere2', sourceX: 180, sourceY: 470, targetX: 250, targetY: 470, strokeColor: '#fa8c16' },
    { id: 'e10', source: 'sphere2', target: 'cylinder2', sourceX: 290, sourceY: 470, targetX: 400, targetY: 480, strokeColor: '#13c2c2' },
    { id: 'e11', source: 'cylinder2', target: 'rect2', sourceX: 460, sourceY: 480, targetX: 530, targetY: 465, strokeColor: '#ff4d4f' },
    { id: 'e12', source: 'rect2', target: 'circle2', sourceX: 580, sourceY: 465, targetX: 700, targetY: 465, strokeColor: '#a0d911' },
    { id: 'e13', source: 'card1', target: 'card2', sourceX: 170, sourceY: 720, targetX: 280, targetY: 680, strokeColor: '#1890ff' },
    { id: 'e14', source: 'card2', target: 'card3', sourceX: 360, sourceY: 680, targetX: 480, targetY: 675, strokeColor: '#52c41a' },
    { id: 'e15', source: 'card3', target: 'card4', sourceX: 570, sourceY: 675, targetX: 700, targetY: 670, strokeColor: '#faad14' },
  ],
}

function NodeTypesCanvas({ data, width, height }: {
  data: { name: string; nodes: DAGNode[]; edges: DAGEdge[] }
  width: number
  height: number
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const rendererRef = useRef<CanvasRenderer | null>(null)
  const [viewport, setViewport] = useState<ViewportState>({ scale: 1, offsetX: 0, offsetY: 0 })
  const [selectedNode, setSelectedNode] = useState<DAGNode | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    const container = containerRef.current
    container.style.position = 'relative'

    const renderer = new CanvasRenderer(container, {
      width,
      height,
      background: '#fafafa',
      enableZoom: true,
      enableMinimap: true,
      minZoom: 0.3,
      maxZoom: 3,
      zoomSpeed: 0.15,
    })

    rendererRef.current = renderer

    renderer.setCallbacks({
      onNodeClick: (node) => {
        console.log('Node clicked:', node.label || node.id)
      },
      onNodeDoubleClick: (node) => {
        console.log('Node double-clicked:', node.label || node.id)
        renderer.panTo(node.x + node.width / 2, node.y + (node.height || 0) / 2)
      },
      onSelectionChange: (node) => {
        setSelectedNode(node)
      },
      onViewportChange: (vp) => {
        setViewport(vp)
      },
    })

    renderer.render(data.nodes, data.edges)

    return () => {
      renderer.destroy()
      rendererRef.current = null
    }
  }, [width, height, data.nodes, data.edges])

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
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 12px',
          background: '#fff',
          border: '1px solid #e8e8e8',
          borderRadius: 8,
          flexWrap: 'wrap',
        }}
      >
        <button
          onClick={() => rendererRef.current?.zoomIn()}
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
          onClick={() => rendererRef.current?.zoomOut()}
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
          onClick={() => rendererRef.current?.fitToContent()}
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
          onClick={() => rendererRef.current?.resetZoom()}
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
        <span style={{ fontSize: 12, color: '#666' }}>
          | 已选: {selectedNode ? selectedNode.label || selectedNode.id : '无'}
        </span>
      </div>
    </div>
  )
}

export default function NodeTypesDemo() {
  return (
    <div style={{ padding: 24, background: '#f0f2f5', minHeight: '100%' }}>
      <h1 style={{ marginBottom: 16, fontSize: 24, fontWeight: 600, color: '#1f1f1f' }}>
        Canvas 2D 节点类型演示
      </h1>
      <p style={{ marginBottom: 24, fontSize: 14, color: '#666', lineHeight: 1.6 }}>
        展示 Canvas 2D 渲染器支持的所有节点类型，包括基础形状（圆形、矩形，双联）和3D风格形状（立方体、圆柱体、球体、多面体）。
      </p>
      <div style={{ marginBottom: 32 }}>
        <h3 style={{ marginBottom: 12, fontSize: 18, fontWeight: 500, color: '#262626' }}>
          所有节点类型展示
        </h3>
        <NodeTypesCanvas data={allNodeTypesData} width={950} height={780} />
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 16,
          marginTop: 24,
        }}
      >
        <div style={{ padding: 16, background: '#fff', border: '1px solid #e8e8e8', borderRadius: 8 }}>
          <h4 style={{ marginBottom: 8, fontSize: 14, fontWeight: 500, color: '#262626' }}>基础形状</h4>
          <ul style={{ margin: 0, paddingLeft: 16, fontSize: 13, color: '#666', lineHeight: 1.8 }}>
            <li><strong>Circle</strong> - 圆形节点，支持背景色、边框色</li>
            <li><strong>Rectangle</strong> - 矩形节点，支持圆角</li>
            <li><strong>Double</strong> - 双联节点，带分隔线</li>
          </ul>
        </div>
        <div style={{ padding: 16, background: '#fff', border: '1px solid #e8e8e8', borderRadius: 8 }}>
          <h4 style={{ marginBottom: 8, fontSize: 14, fontWeight: 500, color: '#262626' }}>3D 形状</h4>
          <ul style={{ margin: 0, paddingLeft: 16, fontSize: 13, color: '#666', lineHeight: 1.8 }}>
            <li><strong>Cube</strong> - 等距投影立方体</li>
            <li><strong>Cylinder</strong> - 圆柱体，带渐变效果</li>
            <li><strong>Sphere</strong> - 球体，带光照渐变</li>
          </ul>
        </div>
        <div style={{ padding: 16, background: '#fff', border: '1px solid #e8e8e8', borderRadius: 8 }}>
          <h4 style={{ marginBottom: 8, fontSize: 14, fontWeight: 500, color: '#262626' }}>自定义卡片</h4>
          <ul style={{ margin: 0, paddingLeft: 16, fontSize: 13, color: '#666', lineHeight: 1.8 }}>
            <li><strong>Title</strong> - 标题文本</li>
            <li><strong>Description</strong> - 描述文本（自动换行）</li>
            <li><strong>Image</strong> - 图片（top/left/right）</li>
            <li><strong>Badge</strong> - 徽章标签</li>
            <li><strong>Status</strong> - 状态指示器</li>
            <li><strong>Gradient</strong> - 渐变背景</li>
          </ul>
        </div>
        <div style={{ padding: 16, background: '#fff', border: '1px solid #e8e8e8', borderRadius: 8 }}>
          <h4 style={{ marginBottom: 8, fontSize: 14, fontWeight: 500, color: '#262626' }}>交互功能</h4>
          <ul style={{ margin: 0, paddingLeft: 16, fontSize: 13, color: '#666', lineHeight: 1.8 }}>
            <li>滚轮缩放 | 拖拽平移</li>
            <li>点击选择 | 双击导航</li>
            <li>小地图快速定位</li>
            <li><strong>所有节点都支持拖拽移动</strong></li>
          </ul>
        </div>
      </div>
    </div>
  )
}
