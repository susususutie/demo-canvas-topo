import { useEffect, useRef } from 'react'
import { UniformDAGEditor, createUniformDAGEditor, type EditorConfig } from './index'

export function IntegrationDemo() {
  const containerRef = useRef<HTMLDivElement>(null)
  const editorRef = useRef<UniformDAGEditor | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    const config: EditorConfig = {
      container: containerRef.current,
      width: 800,
      height: 600,
      background: '#f5f5f5',
      enableDrag: true,
      enableConnect: true,
      enableDelete: true,
      enableAdd: true,
      snapToGrid: true,
      gridSize: 20,
    }

    editorRef.current = createUniformDAGEditor(config)

    const editor = editorRef.current
    const node1 = editor.addNode({
      id: 'node-1',
      label: '开始',
      x: 100,
      y: 100,
      width: 100,
      height: 50,
      type: 'rect',
      backgroundColor: '#1890ff',
      labelColor: '#ffffff',
    })

    const node2 = editor.addNode({
      id: 'node-2',
      label: '处理',
      x: 300,
      y: 100,
      width: 100,
      height: 50,
      type: 'rect',
    })

    const node3 = editor.addNode({
      id: 'node-3',
      label: '结束',
      x: 500,
      y: 100,
      width: 100,
      height: 50,
      type: 'circle',
      backgroundColor: '#52c41a',
      labelColor: '#ffffff',
    })

    editor.addEdge({ source: node1.id, target: node2.id })
    editor.addEdge({ source: node2.id, target: node3.id })

    editor.eventBus.on('node:click', (data) => {
      console.log('Node clicked:', data.node.id)
    })

    editor.eventBus.on('edge:add', (data) => {
      console.log('Edge added:', data.edge.id)
    })

    editor.render()

    return () => {
      editor.destroy()
    }
  }, [])

  return (
    <div>
      <h2>UniformDAGEditor 集成演示</h2>
      <div ref={containerRef} style={{ border: '1px solid #d9d9d9' }} />
      <div style={{ marginTop: 16 }}>
        <button
          onClick={() => {
            editorRef.current?.applyLayout()
          }}
        >
          自动布局
        </button>
        <button
          onClick={async () => {
            const result = await editorRef.current?.exportImage({
              format: 'png',
              quality: 1,
              backgroundColor: '#ffffff',
            })
            console.log('Export result:', result)
          }}
        >
          导出PNG
        </button>
        <button
          onClick={() => {
            const logs = editorRef.current?.layoutEngine.getLogs()
            console.log('Layout logs:', logs)
          }}
        >
          查看布局日志
        </button>
      </div>
    </div>
  )
}
