import { useEffect, useRef, useState } from 'react'
import { CanvasRenderer } from './renderer/CanvasRenderer'
import type { DAGNode, DAGEdge } from './core/types'

const example1Data = {
  name: 'Basic Chain',
  nodes: [
    { id: '1', label: 'Start', type: 'circle' as const, x: 50, y: 100, width: 60, height: 60, backgroundColor: '#52c41a', borderColor: '#389e0d' },
    { id: '2', label: 'Process A', type: 'rect' as const, x: 180, y: 85, width: 120, height: 50 },
    { id: '3', label: 'Process B', type: 'rect' as const, x: 370, y: 85, width: 120, height: 50, backgroundColor: '#e6f7ff', borderRadius: 12 },
    { id: '4', label: 'End', type: 'circle' as const, x: 560, y: 100, width: 60, height: 60, backgroundColor: '#ff4d4f', borderColor: '#cf1322' },
  ],
  edges: [
    { id: 'e1', source: '1', target: '2', sourceX: 110, sourceY: 130, targetX: 180, targetY: 110, strokeColor: '#1890ff' },
    { id: 'e2', source: '2', target: '3', sourceX: 300, sourceY: 110, targetX: 370, targetY: 110, strokeColor: '#1890ff' },
    { id: 'e3', source: '3', target: '4', sourceX: 490, sourceY: 110, targetX: 560, targetY: 130, strokeColor: '#1890ff' },
  ],
}

const example2Data = {
  name: 'Complex Flow',
  nodes: [
    { id: 's', label: 'Source', type: 'circle' as const, x: 50, y: 150, width: 70, height: 70, backgroundColor: '#fa8c16', borderColor: '#d46b08' },
    { id: 'a', label: 'Node A', type: 'rect' as const, x: 180, y: 50, width: 130, height: 55, backgroundColor: '#f6ffed', borderColor: '#52c41a' },
    { id: 'b', label: 'Node B', type: 'rect' as const, x: 180, y: 150, width: 130, height: 55, backgroundColor: '#fff0f0', borderColor: '#ff4d4f' },
    { id: 'c', label: 'Node C', type: 'rect' as const, x: 180, y: 250, width: 130, height: 55, backgroundColor: '#e6f7ff', borderColor: '#1890ff' },
    { id: 'd', label: 'Merge', type: 'double' as const, x: 380, y: 120, width: 140, height: 80, backgroundColor: '#fff7e6', bottomTexts: ['Input A', 'Input B'] as [string, string] },
    { id: 'e', label: 'Output', type: 'rect' as const, x: 580, y: 135, width: 100, height: 50, backgroundColor: '#f9f0ff', borderColor: '#722ed1' },
  ],
  edges: [
    { id: 'e1', source: 's', target: 'a', sourceX: 120, sourceY: 165, targetX: 180, targetY: 77, strokeColor: '#1890ff', label: 'path 1' },
    { id: 'e2', source: 's', target: 'b', sourceX: 120, sourceY: 180, targetX: 180, targetY: 177, strokeColor: '#1890ff' },
    { id: 'e3', source: 's', target: 'c', sourceX: 120, sourceY: 195, targetX: 180, targetY: 277, strokeColor: '#1890ff', label: 'path 3' },
    { id: 'e4', source: 'a', target: 'd', sourceX: 310, sourceY: 77, targetX: 380, targetY: 145, strokeColor: '#52c41a', arrowType: 'none' as const },
    { id: 'e5', source: 'b', target: 'd', sourceX: 310, sourceY: 177, targetX: 380, targetY: 175, strokeColor: '#ff4d4f', arrowType: 'circle' as const },
    { id: 'e6', source: 'd', target: 'e', sourceX: 520, sourceY: 160, targetX: 580, targetY: 160, strokeColor: '#722ed1' },
  ],
}

const example3Data = {
  name: 'Decision Tree',
  nodes: [
    { id: 'root', label: 'Start', type: 'circle' as const, x: 320, y: 30, width: 80, height: 80, backgroundColor: '#1890ff', borderColor: '#096dd9' },
    { id: 'check1', label: 'Valid?', type: 'rect' as const, x: 295, y: 150, width: 100, height: 60, backgroundColor: '#fffbe6', borderColor: '#faad14', borderRadius: 30 },
    { id: 'yes1', label: 'Process', type: 'rect' as const, x: 150, y: 260, width: 100, height: 50, backgroundColor: '#f6ffed', borderColor: '#52c41a' },
    { id: 'no1', label: 'Reject', type: 'rect' as const, x: 450, y: 260, width: 100, height: 50, backgroundColor: '#fff2f0', borderColor: '#ff4d4f' },
    { id: 'check2', label: 'Retry?', type: 'rect' as const, x: 130, y: 360, width: 100, height: 60, backgroundColor: '#fffbe6', borderColor: '#faad14', borderRadius: 30 },
    { id: 'end1', label: 'Success', type: 'circle' as const, x: 50, y: 470, width: 70, height: 70, backgroundColor: '#52c41a', borderColor: '#389e0d' },
    { id: 'end2', label: 'Failed', type: 'circle' as const, x: 300, y: 470, width: 70, height: 70, backgroundColor: '#ff4d4f', borderColor: '#cf1322' },
  ],
  edges: [
    { id: 'e1', source: 'root', target: 'check1', sourceX: 360, sourceY: 90, targetX: 345, targetY: 150, strokeColor: '#1890ff' },
    { id: 'e2', source: 'check1', target: 'yes1', sourceX: 295, sourceY: 180, targetX: 200, targetY: 275, strokeColor: '#52c41a', label: 'Yes' },
    { id: 'e3', source: 'check1', target: 'no1', sourceX: 395, sourceY: 180, targetX: 450, targetY: 275, strokeColor: '#ff4d4f', label: 'No' },
    { id: 'e4', source: 'yes1', target: 'check2', sourceX: 200, sourceY: 285, targetX: 180, targetY: 360, strokeColor: '#52c41a' },
    { id: 'e5', source: 'check2', target: 'end1', sourceX: 130, sourceY: 390, targetX: 85, targetY: 480, strokeColor: '#52c41a', label: 'Retry' },
    { id: 'e6', source: 'check2', target: 'end2', sourceX: 230, sourceY: 390, targetX: 335, targetY: 485, strokeColor: '#faad14', label: 'Skip' },
  ],
}

const example4Data = {
  name: 'Network Topology',
  nodes: [
    { id: 'hub', label: 'Hub', type: 'circle' as const, x: 340, y: 140, width: 100, height: 100, backgroundColor: '#722ed1', borderColor: '#531dab', labelFontSize: 18 },
    { id: 'n1', label: 'Server 1', type: 'rect' as const, x: 100, y: 50, width: 100, height: 50, backgroundColor: '#e6f7ff', borderColor: '#1890ff', bottomText: '192.168.1.1' },
    { id: 'n2', label: 'Server 2', type: 'rect' as const, x: 100, y: 280, width: 100, height: 50, backgroundColor: '#e6f7ff', borderColor: '#1890ff', bottomText: '192.168.1.2' },
    { id: 'n3', label: 'Client A', type: 'rect' as const, x: 520, y: 50, width: 100, height: 50, backgroundColor: '#fff7e6', borderColor: '#fa8c16', bottomText: '10.0.0.1' },
    { id: 'n4', label: 'Client B', type: 'rect' as const, x: 520, y: 280, width: 100, height: 50, backgroundColor: '#fff7e6', borderColor: '#fa8c16', bottomText: '10.0.0.2' },
    { id: 'n5', label: 'DB', type: 'rect' as const, x: 300, y: 350, width: 80, height: 50, backgroundColor: '#f6ffed', borderColor: '#52c41a', bottomText: 'MySQL' },
  ],
  edges: [
    { id: 'e1', source: 'n1', target: 'hub', sourceX: 200, sourceY: 75, targetX: 340, targetY: 165, strokeColor: '#1890ff', strokeWidth: 3 },
    { id: 'e2', source: 'n2', target: 'hub', sourceX: 200, sourceY: 305, targetX: 340, targetY: 215, strokeColor: '#1890ff', strokeWidth: 3 },
    { id: 'e3', source: 'hub', target: 'n3', sourceX: 440, sourceY: 165, targetX: 520, targetY: 75, strokeColor: '#fa8c16', strokeWidth: 3 },
    { id: 'e4', source: 'hub', target: 'n4', sourceX: 440, sourceY: 215, targetX: 520, targetY: 305, strokeColor: '#fa8c16', strokeWidth: 3 },
    { id: 'e5', source: 'hub', target: 'n5', sourceX: 380, sourceY: 240, targetX: 340, targetY: 350, strokeColor: '#52c41a', strokeWidth: 2, arrowType: 'circle' as const },
  ],
}

const example5Data = {
  name: 'Pipeline Stages',
  nodes: [
    { id: 'p0', label: 'Input', type: 'rect' as const, x: 30, y: 120, width: 90, height: 60, backgroundColor: '#e6f7ff', borderColor: '#1890ff', borderRadius: 8 },
    { id: 'p1', label: 'Stage 1', type: 'rect' as const, x: 160, y: 120, width: 90, height: 60, backgroundColor: '#fff7e6', borderColor: '#fa8c16', borderRadius: 8 },
    { id: 'p2', label: 'Stage 2', type: 'rect' as const, x: 290, y: 120, width: 90, height: 60, backgroundColor: '#fff7e6', borderColor: '#fa8c16', borderRadius: 8 },
    { id: 'p3', label: 'Stage 3', type: 'rect' as const, x: 420, y: 120, width: 90, height: 60, backgroundColor: '#fff7e6', borderColor: '#fa8c16', borderRadius: 8 },
    { id: 'p4', label: 'Stage 4', type: 'rect' as const, x: 550, y: 120, width: 90, height: 60, backgroundColor: '#fff7e6', borderColor: '#fa8c16', borderRadius: 8 },
    { id: 'p5', label: 'Output', type: 'rect' as const, x: 680, y: 120, width: 90, height: 60, backgroundColor: '#f6ffed', borderColor: '#52c41a', borderRadius: 8 },
    { id: 's1', label: 'S1', type: 'circle' as const, x: 190, y: 50, width: 30, height: 30, backgroundColor: '#1890ff', borderColor: '#096dd9' },
    { id: 's2', label: 'S2', type: 'circle' as const, x: 320, y: 50, width: 30, height: 30, backgroundColor: '#1890ff', borderColor: '#096dd9' },
    { id: 's3', label: 'S3', type: 'circle' as const, x: 450, y: 50, width: 30, height: 30, backgroundColor: '#1890ff', borderColor: '#096dd9' },
    { id: 's4', label: 'S4', type: 'circle' as const, x: 580, y: 50, width: 30, height: 30, backgroundColor: '#1890ff', borderColor: '#096dd9' },
  ],
  edges: [
    { id: 'e1', source: 'p0', target: 'p1', sourceX: 120, sourceY: 150, targetX: 160, targetY: 150, strokeColor: '#722ed1', strokeWidth: 4 },
    { id: 'e2', source: 'p1', target: 'p2', sourceX: 250, sourceY: 150, targetX: 290, targetY: 150, strokeColor: '#722ed1', strokeWidth: 4 },
    { id: 'e3', source: 'p2', target: 'p3', sourceX: 380, sourceY: 150, targetX: 420, targetY: 150, strokeColor: '#722ed1', strokeWidth: 4 },
    { id: 'e4', source: 'p3', target: 'p4', sourceX: 510, sourceY: 150, targetX: 550, targetY: 150, strokeColor: '#722ed1', strokeWidth: 4 },
    { id: 'e5', source: 'p4', target: 'p5', sourceX: 640, sourceY: 150, targetX: 680, targetY: 150, strokeColor: '#722ed1', strokeWidth: 4 },
    { id: 'e6', source: 's1', target: 'p1', sourceX: 205, sourceY: 80, targetX: 205, targetY: 120, strokeColor: '#1890ff', strokeWidth: 1, arrowType: 'none' as const },
    { id: 'e7', source: 's2', target: 'p2', sourceX: 335, sourceY: 80, targetX: 335, targetY: 120, strokeColor: '#1890ff', strokeWidth: 1, arrowType: 'none' as const },
    { id: 'e8', source: 's3', target: 'p3', sourceX: 465, sourceY: 80, targetX: 465, targetY: 120, strokeColor: '#1890ff', strokeWidth: 1, arrowType: 'none' as const },
    { id: 'e9', source: 's4', target: 'p4', sourceX: 595, sourceY: 80, targetX: 595, targetY: 120, strokeColor: '#1890ff', strokeWidth: 1, arrowType: 'none' as const },
  ],
}

const examples = [example1Data, example2Data, example3Data, example4Data, example5Data]

interface DemoCanvasProps {
  data: {
    name: string
    nodes: DAGNode[]
    edges: DAGEdge[]
  }
  width: number
  height: number
}

function DemoCanvas({ data, width, height }: DemoCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const rendererRef = useRef<CanvasRenderer | null>(null)
  const [selectedNode, setSelectedNode] = useState<DAGNode | null>(null)
  const [nodes, setNodes] = useState<DAGNode[]>(data.nodes)
  const [edges, setEdges] = useState<DAGEdge[]>(data.edges)

  useEffect(() => {
    setNodes(data.nodes)
    setEdges(data.edges)
  }, [data.nodes, data.edges])

  useEffect(() => {
    if (!containerRef.current) return

    const renderer = new CanvasRenderer(containerRef.current, {
      width,
      height,
      background: '#fafafa',
    })

    rendererRef.current = renderer

    renderer.setCallbacks({
      onNodeClick: (node) => {
        console.log('Node clicked:', node.label || node.id)
      },
      onNodeDoubleClick: (node) => {
        console.log('Node double-clicked:', node.label || node.id)
      },
      onNodeDelete: (node) => {
        console.log('Node deleted:', node.label || node.id)
        setNodes(prev => prev.filter(n => n.id !== node.id))
        setEdges(prev => prev.filter(e => e.source !== node.id && e.target !== node.id))
        setSelectedNode(null)
      },
      onSelectionChange: (node) => {
        setSelectedNode(node)
      },
    })

    renderer.render(nodes, edges)

    return () => {
      renderer.destroy()
      rendererRef.current = null
    }
  }, [width, height])

  useEffect(() => {
    if (rendererRef.current) {
      rendererRef.current.render(nodes, edges)
    }
  }, [nodes, edges])

  const handleDelete = () => {
    if (selectedNode) {
      setNodes(prev => prev.filter(n => n.id !== selectedNode.id))
      setEdges(prev => prev.filter(e => e.source !== selectedNode.id && e.target !== selectedNode.id))
      setSelectedNode(null)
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
            删除节点 (Delete)
          </button>
        )}
        <span style={{ marginLeft: 'auto', fontSize: 11, color: '#999' }}>
          拖拽移动 | 双击 | Delete 删除
        </span>
      </div>
    </div>
  )
}

export default function Canvas2DDemo() {
  return (
    <div style={{ padding: 24, background: '#f0f2f5', minHeight: '100vh' }}>
      <h1 style={{ marginBottom: 24, fontSize: 24, fontWeight: 600, color: '#1f1f1f' }}>
        Canvas 2D Renderer Demo
      </h1>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
          gap: 24,
        }}
      >
        {examples.map((example, index) => (
          <div key={index}>
            <h3 style={{ marginBottom: 12, fontSize: 16, fontWeight: 500, color: '#262626' }}>
              {index + 1}. {example.name}
            </h3>
            <DemoCanvas data={example} width={800} height={600} />
          </div>
        ))}
      </div>
    </div>
  )
}
