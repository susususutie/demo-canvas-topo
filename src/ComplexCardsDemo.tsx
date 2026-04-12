import { useEffect, useRef, useState } from 'react'
import { CanvasRenderer } from './renderer/CanvasRenderer'
import type { ViewportState } from './renderer/CanvasRenderer'
import type { DAGNode, DAGEdge } from './core/types'

const complexCardsData = {
  name: 'Complex Cards with Buttons',
  nodes: [
    {
      id: 'card1',
      type: 'card' as const,
      x: 50,
      y: 50,
      width: 240,
      height: 180,
      headerHeight: 40,
      headerText: '用户管理',
      headerColor: '#1890ff',
      headerFontSize: 14,
      title: '用户权限设置',
      titleFontSize: 13,
      titleFontWeight: 'bold' as const,
      description: '配置用户角色、权限和访问控制策略，支持细粒度的权限管理。',
      descriptionFontSize: 11,
      descriptionMaxLines: 3,
      badge: 'VIP',
      badgeColor: '#ffffff',
      badgeBackgroundColor: '#722ed1',
      badgePosition: 'header-right' as const,
      status: 'success' as const,
      statusText: '在线',
      buttons: [
        {
          id: 'edit1',
          text: '编辑',
          backgroundColor: '#1890ff',
          hoverBackgroundColor: '#40a9ff',
          textColor: '#ffffff',
          position: 'left' as const,
        },
        {
          id: 'view1',
          text: '查看详情',
          backgroundColor: '#52c41a',
          hoverBackgroundColor: '#73d13d',
          textColor: '#ffffff',
          position: 'right' as const,
        },
      ],
      shadow: true,
      borderRadius: 8,
      backgroundColor: '#ffffff',
      borderColor: '#e8e8e8',
    },
    {
      id: 'card2',
      type: 'card' as const,
      x: 320,
      y: 50,
      width: 260,
      height: 200,
      headerHeight: 45,
      headerText: '系统监控',
      headerGradient: { start: '#722ed1', end: '#531dab', angle: 135 },
      headerFontSize: 15,
      title: 'CPU 使用率',
      titleFontSize: 14,
      titleFontWeight: 'bold' as const,
      description: '当前CPU使用率为 45%，系统运行稳定，负载均衡良好。',
      descriptionFontSize: 12,
      descriptionMaxLines: 3,
      icon: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgdmlld0JveD0iMCAwIDEwMCAxMDAiPjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjMTg5MGZmIi8+PHBhdGggZD0iTTIwIDI1aDI1di0yNWgtMjV2MjV6bTAgMzBoMjV2LTMwaC0yNXYzMHptMjUgMTBoMjV2LTMwaC0yNXYzMHptMjUgMTBoMjV2LTMwaC0yNXYzMHoiIGZpbGw9IiNmZmYiLz48L3N2Zz4=',
      iconPosition: 'right' as const,
      iconSize: 45,
      status: 'warning' as const,
      statusText: '警告',
      buttons: [
        {
          id: 'detail',
          text: '查看详情',
          backgroundColor: '#fa8c16',
          hoverBackgroundColor: '#ffc53d',
          textColor: '#ffffff',
          position: 'center' as const,
          fontWeight: 'bold' as const,
        },
      ],
      shadow: true,
      borderRadius: 10,
      backgroundColor: '#ffffff',
      borderColor: '#d9d9d9',
      hoverBackgroundColor: '#f6ffed',
      hoverBorderColor: '#52c41a',
    },
    {
      id: 'card3',
      type: 'card' as const,
      x: 610,
      y: 50,
      width: 280,
      height: 220,
      headerHeight: 50,
      headerText: '数据可视化',
      headerColor: '#13c2c2',
      headerGradient: { start: '#13c2c2', end: '#08979c', angle: 180 },
      headerFontSize: 16,
      title: '销售数据统计',
      titleFontSize: 15,
      titleFontWeight: 'bold' as const,
      description: '本季度销售额达到 ¥1,234,567，同比增长 23.5%，市场表现优秀。',
      descriptionFontSize: 13,
      descriptionMaxLines: 3,
      badge: 'NEW',
      badgeColor: '#ffffff',
      badgeBackgroundColor: '#ff4d4f',
      badgePosition: 'top-right' as const,
      status: 'success' as const,
      statusText: '已完成',
      buttons: [
        {
          id: 'export',
          text: '导出报告',
          backgroundColor: '#52c41a',
          hoverBackgroundColor: '#73d13d',
          textColor: '#ffffff',
          position: 'left' as const,
        },
        {
          id: 'analyze',
          text: '数据分析',
          backgroundColor: '#1890ff',
          hoverBackgroundColor: '#40a9ff',
          textColor: '#ffffff',
          position: 'center' as const,
        },
        {
          id: 'share',
          text: '分享',
          backgroundColor: '#722ed1',
          hoverBackgroundColor: '#9254de',
          textColor: '#ffffff',
          position: 'right' as const,
        },
      ],
      footerText: '更新时间: 2024-01-15 10:30:25',
      footerHeight: 30,
      footerColor: '#8c8c8c',
      footerBackgroundColor: '#fafafa',
      shadow: true,
      borderRadius: 12,
      backgroundColor: '#ffffff',
      borderColor: '#e8e8e8',
    },
    {
      id: 'card4',
      type: 'card' as const,
      x: 50,
      y: 260,
      width: 250,
      height: 180,
      headerHeight: 35,
      headerText: '应用中心',
      headerColor: '#fa8c16',
      headerFontSize: 13,
      title: 'Canvas 可视化引擎',
      titleFontSize: 12,
      titleFontWeight: 'bold' as const,
      description: '高性能Canvas 2D渲染引擎，支持多种节点类型和交互功能。',
      descriptionFontSize: 11,
      descriptionMaxLines: 3,
      status: 'info' as const,
      statusText: '开发中',
      buttons: [
        {
          id: 'login',
          text: '登录',
          backgroundColor: '#1890ff',
          hoverBackgroundColor: '#40a9ff',
          textColor: '#ffffff',
          position: 'left' as const,
        },
        {
          id: 'register',
          text: '注册',
          backgroundColor: '#52c41a',
          hoverBackgroundColor: '#73d13d',
          textColor: '#ffffff',
          position: 'right' as const,
        },
      ],
      shadow: true,
      borderRadius: 8,
      backgroundColor: '#fff7e6',
      borderColor: '#fa8c16',
    },
    {
      id: 'card5',
      type: 'card' as const,
      x: 330,
      y: 280,
      width: 280,
      height: 160,
      headerHeight: 40,
      headerText: '网络拓扑',
      headerGradient: { start: '#eb2f96', end: '#c41e7f', angle: 135 },
      headerFontSize: 14,
      title: '服务器集群配置',
      titleFontSize: 13,
      titleFontWeight: 'bold' as const,
      description: '包含 Web 服务器、应用服务器、数据库服务器的完整集群架构。',
      descriptionFontSize: 12,
      descriptionMaxLines: 2,
      icon: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0NSIgaGVpZ2h0PSI0NSIgdmlld0JveD0iMCAwIDEwMCAxMDAiPjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiByeD0iMjAiIGZpbGw9IiNlYjJmOTYiLz48cGF0aCBkPSJNNDAgNjB2LTEwaDQwdi0xMGgtNDB2MjBoNDB2LTEwaC00MHYxMHoiIGZpbGw9IiNmZmYiLz48cGF0aCBkPSJNNDAgNDB2LTEwaDQwdi0xMGgtNDB2MjBoNDB2LTEwaC00MHYxMHoiIGZpbGw9IiNmZmYiLz48cGF0aCBkPSJNNDAgMjB2LTEwaDQwdi0xMGgtNDB2MjBoNDB2LTEwaC00MHYxMHoiIGZpbGw9IiNmZmYiLz48L3N2Zz4=',
      iconPosition: 'right' as const,
      iconSize: 45,
      status: 'error' as const,
      statusText: '异常',
      buttons: [
        {
          id: 'restart',
          text: '重启服务',
          backgroundColor: '#ff4d4f',
          hoverBackgroundColor: '#ff7875',
          textColor: '#ffffff',
          position: 'center' as const,
          fontWeight: 'bold' as const,
        },
      ],
      shadow: true,
      borderRadius: 8,
      backgroundColor: '#fff0f0',
      borderColor: '#ff4d4f',
    },
    {
      id: 'card6',
      type: 'card' as const,
      x: 640,
      y: 300,
      width: 260,
      height: 180,
      headerHeight: 45,
      headerText: '任务调度',
      headerColor: '#52c41a',
      headerGradient: { start: '#52c41a', end: '#389e0d', angle: 180 },
      headerFontSize: 14,
      title: '定时任务管理',
      titleFontSize: 13,
      titleFontWeight: 'bold' as const,
      description: '管理系统定时任务，支持 Cron 表达式配置，实时监控执行状态。',
      descriptionFontSize: 12,
      descriptionMaxLines: 2,
      badge: '运行中',
      badgeColor: '#ffffff',
      badgeBackgroundColor: '#52c41a',
      badgePosition: 'header-right' as const,
      status: 'success' as const,
      statusText: '正常',
      buttons: [
        {
          id: 'add',
          text: '添加任务',
          backgroundColor: '#1890ff',
          hoverBackgroundColor: '#40a9ff',
          textColor: '#ffffff',
          position: 'left' as const,
        },
        {
          id: 'view',
          text: '查看',
          backgroundColor: '#8c8c8c',
          hoverBackgroundColor: '#a6a6a6',
          textColor: '#ffffff',
          position: 'right' as const,
        },
      ],
      shadow: true,
      borderRadius: 8,
      backgroundColor: '#f6ffed',
      borderColor: '#52c41a',
    },
  ],
  edges: [
    { id: 'e1', source: 'card1', target: 'card2', sourceX: 290, sourceY: 140, targetX: 320, targetY: 150, strokeColor: '#1890ff', strokeWidth: 2, arrowType: 'block' as const },
    { id: 'e2', source: 'card2', target: 'card3', sourceX: 580, sourceY: 150, targetX: 610, targetY: 160, strokeColor: '#722ed1', strokeWidth: 2, arrowType: 'block' as const },
    { id: 'e3', source: 'card1', target: 'card4', sourceX: 290, sourceY: 160, targetX: 300, targetY: 350, strokeColor: '#52c41a', strokeWidth: 2, arrowType: 'block' as const },
    { id: 'e4', source: 'card4', target: 'card5', sourceX: 300, sourceY: 350, targetX: 330, targetY: 360, strokeColor: '#fa8c16', strokeWidth: 2, arrowType: 'block' as const },
    { id: 'e5', source: 'card5', target: 'card6', sourceX: 610, sourceY: 360, targetX: 640, targetY: 390, strokeColor: '#eb2f96', strokeWidth: 2, arrowType: 'block' as const },
  ],
}

function ComplexCardsCanvas({ data, width, height }: {
  data: { name: string; nodes: DAGNode[]; edges: DAGEdge[] }
  width: number
  height: number
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const rendererRef = useRef<CanvasRenderer | null>(null)
  const [viewport, setViewport] = useState<ViewportState>({ scale: 1, offsetX: 0, offsetY: 0 })
  const [selectedNode, setSelectedNode] = useState<DAGNode | null>(null)
  const [lastButtonClick, setLastButtonClick] = useState<string>('')

  useEffect(() => {
    if (!containerRef.current) return

    const container = containerRef.current
    container.style.position = 'relative'

    const renderer = new CanvasRenderer(container, {
      width,
      height,
      background: '#f0f2f5',
      enableZoom: true,
      enableMinimap: true,
      minZoom: 0.5,
      maxZoom: 2,
      zoomSpeed: 0.15,
    })

    rendererRef.current = renderer

    renderer.setCallbacks({
      onNodeClick: (node) => {
        console.log('Node clicked:', node.label || node.id)
      },
      onNodeDoubleClick: (node) => {
        console.log('Node double-clicked:', node.label || node.id)
        renderer.panTo(node.x + node.width / 2, node.y + node.height / 2)
      },
      onButtonClick: (node, buttonId, buttonText) => {
        console.log(`Button clicked: ${buttonText} (${buttonId}) on node: ${node.label || node.id}`)
        setLastButtonClick(`按钮: ${buttonText} - 节点: ${node.label || node.id}`)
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
        {lastButtonClick && (
          <span style={{ fontSize: 12, color: '#52c41a', fontWeight: 'bold' }}>
            | {lastButtonClick}
          </span>
        )}
      </div>
    </div>
  )
}

export default function ComplexCardsDemo() {
  return (
    <div style={{ padding: 24, background: '#f0f2f5', minHeight: '100%' }}>
      <h1 style={{ marginBottom: 16, fontSize: 24, fontWeight: 600, color: '#1f1f1f' }}>
        复杂自定义卡片节点演示
      </h1>
      <p style={{ marginBottom: 24, fontSize: 14, color: '#666', lineHeight: 1.6 }}>
        展示支持头部、内容、图片、徽章、状态指示器、按钮等复杂元素的卡片节点。按钮支持悬停效果和点击事件。
      </p>
      <div style={{ marginBottom: 32 }}>
        <h3 style={{ marginBottom: 12, fontSize: 18, fontWeight: 500, color: '#262626' }}>
          复杂卡片节点示例
        </h3>
        <ComplexCardsCanvas data={complexCardsData} width={1000} height={550} />
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 16,
          marginTop: 24,
        }}
      >
        <div style={{ padding: 16, background: '#fff', border: '1px solid #e8e8e8', borderRadius: 8 }}>
          <h4 style={{ marginBottom: 8, fontSize: 14, fontWeight: 500, color: '#262626' }}>卡片特性</h4>
          <ul style={{ margin: 0, paddingLeft: 16, fontSize: 13, color: '#666', lineHeight: 1.8 }}>
            <li><strong>头部区域</strong> - 支持渐变背景、标题、状态指示器、徽章</li>
            <li><strong>图标</strong> - 支持左侧或右侧显示图标</li>
            <li><strong>标题和描述</strong> - 支持多行文本自动截断</li>
            <li><strong>交互按钮</strong> - 支持悬停效果、点击事件</li>
            <li><strong>页脚</strong> - 可选的底部信息区域</li>
            <li><strong>状态指示</strong> - success/warning/error/info 状态</li>
          </ul>
        </div>
        <div style={{ padding: 16, background: '#fff', border: '1px solid #e8e8e8', borderRadius: 8 }}>
          <h4 style={{ marginBottom: 8, fontSize: 14, fontWeight: 500, color: '#262626' }}>交互功能</h4>
          <ul style={{ margin: 0, paddingLeft: 16, fontSize: 13, color: '#666', lineHeight: 1.8 }}>
            <li><strong>按钮悬停</strong> - 鼠标悬停时按钮颜色变化</li>
            <li><strong>按钮点击</strong> - 点击按钮触发回调，显示日志</li>
            <li><strong>卡片选择</strong> - 点击卡片选中，支持拖拽移动</li>
            <li><strong>卡片悬停</strong> - 悬停时卡片背景和边框变化</li>
            <li><strong>双击导航</strong> - 双击卡片自动平移到该位置</li>
            <li><strong>缩放平移</strong> - 滚轮缩放，拖拽平移视图</li>
          </ul>
        </div>
        <div style={{ padding: 16, background: '#fff', border: '1px solid #e8e8e8', borderRadius: 8 }}>
          <h4 style={{ marginBottom: 8, fontSize: 14, fontWeight: 500, color: '#262626' }}>通用配置</h4>
          <ul style={{ margin: 0, paddingLeft: 16, fontSize: 13, color: '#666', lineHeight: 1.8 }}>
            <li><strong>背景色</strong> - 支持渐变色、纯色</li>
            <li><strong>边框</strong> - 颜色、宽度、圆角</li>
            <li><strong>阴影</strong> - 颜色、模糊度、偏移</li>
            <li><strong>悬停效果</strong> - 背景色、边框色、阴影变化</li>
            <li><strong>按钮样式</strong> - 背景色、文本色、圆角、位置</li>
            <li><strong>位置布局</strong> - 图标、徽章、按钮位置可配置</li>
          </ul>
        </div>
        <div style={{ padding: 16, background: '#fff', border: '1px solid #e8e8e8', borderRadius: 8 }}>
          <h4 style={{ marginBottom: 8, fontSize: 14, fontWeight: 500, color: '#262626' }}>使用示例</h4>
          <pre style={{ margin: 0, padding: 12, background: '#f5f5f5', borderRadius: 4, fontSize: 11, color: '#595959', overflow: 'auto' }}>
{`{
  type: 'card',
  headerHeight: 40,
  headerText: '标题',
  headerGradient: { start: '#1890ff', end: '#096dd9' },
  title: '卡片标题',
  description: '卡片描述内容...',
  badge: 'NEW',
  badgePosition: 'header-right',
  status: 'success',
  buttons: [
    { id: 'btn1', text: '按钮1', position: 'left' },
    { id: 'btn2', text: '按钮2', position: 'right' }
  ]
}`}
          </pre>
        </div>
      </div>
    </div>
  )
}
