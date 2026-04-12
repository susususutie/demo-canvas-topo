import { useEffect, useRef, useState } from 'react'
import { CanvasRenderer } from '../renderer/CanvasRenderer'
import type { ViewportState } from '../renderer/CanvasRenderer'
import type { DAGNode, DAGEdge } from '../core/types'
import veeamLogo from '../assets/veeam_blue.png'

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
      headerHeight: 32,
      headerText: '用户管理',
      headerColor: '#1890ff',
      headerFontSize: 14,
      avatar: veeamLogo,
      avatarSize: 24,
      avatarPosition: 'header-left' as const,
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
      headerHeight: 34,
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
      headerHeight: 36,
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
      headerHeight: 30,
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
      headerHeight: 32,
      headerText: '网络拓扑',
      headerGradient: { start: '#eb2f96', end: '#c41e7f', angle: 135 },
      headerFontSize: 14,
      title: '服务器集群配置',
      titleFontSize: 13,
      titleFontWeight: 'bold' as const,
      description: '包含 Web 服务器，应用服务器、数据库服务器的完整集群架构。',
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
      headerHeight: 32,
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

function HeightTestCard() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [testResults, setTestResults] = useState<Array<{ name: string; width: number; height: number | undefined }>>([])

  const testCases = [
    { name: '最小卡片', config: { headerHeight: 0, title: undefined, description: undefined, buttons: undefined, footerHeight: 0 } },
    { name: '仅头部', config: { headerHeight: 36, title: undefined, description: undefined, buttons: undefined, footerHeight: 0 } },
    { name: '头部+标题', config: { headerHeight: 36, title: '测试标题', description: undefined, buttons: undefined, footerHeight: 0 } },
    { name: '头部+描述', config: { headerHeight: 36, title: undefined, description: '这是一段描述文本', buttons: undefined, footerHeight: 0 } },
    { name: '完整卡片', config: { headerHeight: 36, title: '完整测试', description: '包含所有元素的完整卡片配置', buttons: [{ id: 'b1', text: '按钮' }], footerHeight: 30 } },
    { name: '长描述换行', config: { headerHeight: 36, title: '长文本测试', description: '这是一段很长的描述文本，用于测试自动换行功能是否正常工作，需要测试多行文本的显示效果。', buttons: undefined, footerHeight: 0 } },
  ]

  useEffect(() => {
    if (!containerRef.current) return

    const container = containerRef.current
    container.style.position = 'relative'
    container.style.width = '100%'
    container.style.minHeight = '800px'
    container.innerHTML = ''

    const results: Array<{ name: string; width: number; height: number | undefined }> = []

    testCases.forEach((testCase, index) => {
      const cardNode: DAGNode = {
        type: 'card',
        id: `test-${index}`,
        x: 20,
        y: 20 + index * 130,
        width: 300,
        height: undefined,
        headerHeight: testCase.config.headerHeight,
        headerText: testCase.config.headerHeight > 0 ? `测试${testCase.name}` : undefined,
        headerColor: '#1890ff',
        headerFontSize: 14,
        title: testCase.config.title,
        titleFontSize: 14,
        titleColor: '#262626',
        description: testCase.config.description,
        descriptionFontSize: 12,
        descriptionMaxLines: 4,
        descriptionColor: '#8c8c8c',
        buttons: testCase.config.buttons as any,
        footerText: testCase.config.footerHeight > 0 ? '页脚信息' : undefined,
        footerHeight: testCase.config.footerHeight,
        footerColor: '#999',
        footerBackgroundColor: '#fafafa',
        backgroundColor: '#ffffff',
        borderColor: '#e8e8e8',
        borderRadius: 8,
        shadow: true,
      } as DAGNode

      const canvas = document.createElement('canvas')
      canvas.width = 320 * 2
      canvas.height = 120 * 2
      canvas.style.width = '320px'
      canvas.style.height = '120px'
      canvas.style.display = 'block'
      canvas.style.marginBottom = '10px'
      canvas.style.border = '1px dashed #ccc'
      canvas.style.borderRadius = '4px'

      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.scale(2, 2)

        const tempRenderer = new CanvasRenderer(container, { width: 320, height: 120, enableZoom: false })
        tempRenderer.render([cardNode], [])

        results.push({
          name: testCase.name,
          width: cardNode.width,
          height: cardNode.height,
        })

        tempRenderer.destroy()
      }

      container.appendChild(canvas)
    })

    setTestResults(results)
  }, [])

  return (
    <div style={{ marginTop: 20 }}>
      <h4 style={{ marginBottom: 12 }}>高度自适应测试结果</h4>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
        <thead>
          <tr style={{ background: '#f5f5f5' }}>
            <th style={{ padding: 8, border: '1px solid #ddd', textAlign: 'left' }}>测试用例</th>
            <th style={{ padding: 8, border: '1px solid #ddd', textAlign: 'right' }}>传入宽度</th>
            <th style={{ padding: 8, border: '1px solid #ddd', textAlign: 'right' }}>计算高度</th>
            <th style={{ padding: 8, border: '1px solid #ddd', textAlign: 'right' }}>高度状态</th>
          </tr>
        </thead>
        <tbody>
          {testResults.map((result, index) => (
            <tr key={index}>
              <td style={{ padding: 8, border: '1px solid #ddd' }}>{result.name}</td>
              <td style={{ padding: 8, border: '1px solid #ddd', textAlign: 'right' }}>{result.width}px</td>
              <td style={{ padding: 8, border: '1px solid #ddd', textAlign: 'right' }}>
                {result.height ? `${result.height}px` : 'undefined'}
              </td>
              <td style={{ padding: 8, border: '1px solid #ddd', textAlign: 'right', color: result.height ? '#52c41a' : '#ff4d4f' }}>
                {result.height ? '✓ 已计算' : '✗ 未计算'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function InteractiveTestCard() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [config, setConfig] = useState({
    showHeader: true,
    showGradient: true,
    showShadow: true,
    showAvatar: true,
    showBadge: true,
    showStatus: true,
    showTitle: true,
    showDescription: true,
    showButtons: true,
    showFooter: true,
    description: '配置用户角色、权限和访问控制策略，支持细粒度的权限管理。',
    buttonLoading: false,
    buttonDisabled: false,
    autoHeight: true,
  })

  const testCardData = {
    nodes: [
      {
        id: 'testCard',
        type: 'card' as const,
        x: 20,
        y: 20,
        width: 350,
        height: config.autoHeight ? undefined : 200,
        headerHeight: config.showHeader ? 40 : 0,
        headerText: config.showHeader ? '交互测试卡片' : undefined,
        headerColor: config.showGradient ? '#1890ff' : '#1890ff',
        headerGradient: config.showGradient ? { start: '#1890ff', end: '#096dd9', angle: 135 } : undefined,
        headerFontSize: 14,
        avatar: config.showAvatar ? veeamLogo : undefined,
        avatarSize: 26,
        avatarPosition: 'header-left' as const,
        badge: config.showBadge ? '测试' : undefined,
        badgeBackgroundColor: '#722ed1',
        badgePosition: 'header-right' as const,
        status: config.showStatus ? 'success' as const : undefined,
        statusText: config.showStatus ? '在线' : undefined,
        title: config.showTitle ? '测试标题' : undefined,
        titleFontSize: 14,
        titleFontWeight: 'bold' as const,
        titleColor: '#262626',
        description: config.showDescription ? config.description : undefined,
        descriptionFontSize: 12,
        descriptionColor: '#8c8c8c',
        descriptionMaxLines: 4,
        backgroundColor: '#ffffff',
        borderColor: '#d9d9d9',
        borderWidth: 1,
        borderRadius: 8,
        shadow: config.showShadow,
        buttons: config.showButtons ? [
          {
            id: 'btn1',
            text: '主要操作',
            backgroundColor: '#1890ff',
            textColor: '#ffffff',
            position: 'left' as const,
            loading: config.buttonLoading,
            disabled: config.buttonDisabled,
          },
          {
            id: 'btn2',
            text: '次要操作',
            backgroundColor: '#52c41a',
            textColor: '#ffffff',
            position: 'right' as const,
            disabled: config.buttonDisabled,
          },
        ] : undefined,
        footerText: config.showFooter ? '最后更新时间: 2024-01-15 10:30:25' : undefined,
        footerHeight: config.showFooter ? 30 : 0,
        footerColor: '#8c8c8c',
        footerBackgroundColor: '#fafafa',
      },
    ] as DAGNode[],
    edges: [] as DAGEdge[],
  }

  useEffect(() => {
    if (!containerRef.current) return

    const container = containerRef.current
    container.innerHTML = ''

    const renderer = new CanvasRenderer(container, {
      width: 390,
      height: config.autoHeight ? 400 : 280,
      background: '#f0f2f5',
      enableZoom: false,
    })

    renderer.setCallbacks({
      onNodeClick: (node) => {
        console.log('Node clicked:', node.label || node.id)
      },
      onButtonClick: (_node, buttonId, buttonText) => {
        console.log(`Button clicked: ${buttonText} (${buttonId})`)
        if (buttonId === 'btn1' && config.buttonLoading) {
          setTimeout(() => {
            setConfig(prev => ({ ...prev, buttonLoading: false }))
          }, 2000)
        }
      },
    })

    renderer.render(testCardData.nodes, testCardData.edges)

    return () => {
      renderer.destroy()
    }
  }, [JSON.stringify(config)])

  return (
    <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
      <div style={{ flex: '1 1 390px' }}>
        <div ref={containerRef} style={{ width: 390, border: '1px solid #e8e8e8', borderRadius: 8, background: '#f0f2f5' }} />
      </div>
      <div style={{ flex: '1 1 400px', background: '#fff', padding: 16, borderRadius: 8, border: '1px solid #e8e8e8' }}>
        <h4 style={{ marginBottom: 12, fontSize: 14, fontWeight: 500 }}>功能测试控制面板</h4>

        <div style={{ marginBottom: 16 }}>
          <h5 style={{ marginBottom: 8, fontSize: 13, fontWeight: 500 }}>按钮状态测试</h5>
          <button
            onClick={() => setConfig(prev => ({ ...prev, buttonLoading: !prev.buttonLoading }))}
            style={{
              padding: '6px 16px',
              background: config.buttonLoading ? '#52c41a' : '#1890ff',
              color: '#fff',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
              fontSize: 12,
              marginRight: 8,
            }}
          >
            {config.buttonLoading ? 'Loading中...' : '测试 Loading'}
          </button>
          <button
            onClick={() => setConfig(prev => ({ ...prev, buttonDisabled: !prev.buttonDisabled }))}
            style={{
              padding: '6px 16px',
              background: config.buttonDisabled ? '#52c41a' : '#fa8c16',
              color: '#fff',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
              fontSize: 12,
            }}
          >
            {config.buttonDisabled ? '已禁用' : '测试 Disabled'}
          </button>
        </div>

        <div style={{ marginBottom: 16 }}>
          <h5 style={{ marginBottom: 8, fontSize: 13, fontWeight: 500 }}>描述文本换行测试</h5>
          <textarea
            value={config.description}
            onChange={(e) => setConfig(prev => ({ ...prev, description: e.target.value }))}
            style={{
              width: '100%',
              minHeight: 60,
              padding: 8,
              border: '1px solid #d9d9d9',
              borderRadius: 4,
              fontSize: 12,
              fontFamily: 'inherit',
              resize: 'vertical',
            }}
            placeholder="输入描述文本测试自动换行..."
          />
          <div style={{ marginTop: 4, fontSize: 11, color: '#999' }}>
            当前字数: {config.description.length} | 宽度: 350px
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <h5 style={{ marginBottom: 8, fontSize: 13, fontWeight: 500 }}>组件开关测试</h5>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
            {[
              { key: 'showHeader', label: '头部' },
              { key: 'showGradient', label: '渐变' },
              { key: 'showShadow', label: '阴影' },
              { key: 'showAvatar', label: '头像' },
              { key: 'showBadge', label: '徽章' },
              { key: 'showStatus', label: '状态' },
              { key: 'showTitle', label: '标题' },
              { key: 'showDescription', label: '描述' },
              { key: 'showButtons', label: '按钮' },
              { key: 'showFooter', label: '页脚' },
            ].map(({ key, label }) => (
              <label key={key} style={{ display: 'flex', alignItems: 'center', fontSize: 12, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={config[key as keyof typeof config] as boolean}
                  onChange={(e) => setConfig(prev => ({ ...prev, [key]: e.target.checked }))}
                  style={{ marginRight: 6 }}
                />
                {label}
              </label>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <h5 style={{ marginBottom: 8, fontSize: 13, fontWeight: 500 }}>高度自适应测试</h5>
          <label style={{ display: 'flex', alignItems: 'center', fontSize: 12, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={config.autoHeight}
              onChange={(e) => setConfig(prev => ({ ...prev, autoHeight: e.target.checked }))}
              style={{ marginRight: 6 }}
            />
            高度自适应（不传入固定高度）
          </label>
          <div style={{ marginTop: 8, fontSize: 11, color: '#999' }}>
            {config.autoHeight
              ? '✓ 卡片高度将根据内容自动计算'
              : '✗ 卡片使用固定高度 200px'}
          </div>
        </div>
      </div>
    </div>
  )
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
        renderer.panTo(node.x + node.width / 2, node.y + (node.height || 0) / 2)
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
        展示支持头部、内容、图片、徽章、状态指示器、按钮等复杂元素的卡片节点。按钮支持悬停效果、loading 状态和点击事件。
      </p>

      <div style={{ marginBottom: 32 }}>
        <h3 style={{ marginBottom: 12, fontSize: 18, fontWeight: 500, color: '#262626' }}>
          复杂卡片节点示例
        </h3>
        <ComplexCardsCanvas data={complexCardsData} width={1000} height={550} />
      </div>

      <div style={{ marginBottom: 32 }}>
        <h3 style={{ marginBottom: 12, fontSize: 18, fontWeight: 500, color: '#262626' }}>
          交互测试卡片
        </h3>
        <InteractiveTestCard />
      </div>

      <HeightTestCard />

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
          <li><strong>卡片头部</strong> - 支持渐变背景、标题、头像、徽章、状态指示器</li>
          <li><strong>卡片内容</strong> - 支持标题、描述文本（自动换行）、图标</li>
          <li><strong>交互按钮</strong> - 支持悬停效果、点击事件、loading 状态</li>
          <li><strong>卡片页脚</strong> - 可选的底部信息区域</li>
          <li><strong>高度自适应</strong> - 不传入 height 时，高度根据内容自动计算</li>
        </ul>
      </div>
    </div>
  )
}
