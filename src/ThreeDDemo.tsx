import { useEffect, useRef, useState } from 'react'
import { Button, Space, Select, InputNumber, ColorPicker } from 'antd'
import { ThreeJSRenderer } from './renderer/ThreeJSRenderer'
import type { DAGNode, DAGEdge, DAGNodeCube, DAGNodeCylinder, DAGNodeSphere, DAGNodePolyhedron } from './core/types'

export default function ThreeDDemo() {
  const containerRef = useRef<HTMLDivElement>(null)
  const rendererRef = useRef<ThreeJSRenderer | null>(null)
  const [selectedNode, setSelectedNode] = useState<DAGNode | null>(null)
  const [nodeCount, setNodeCount] = useState(0)

  useEffect(() => {
    if (containerRef.current && !rendererRef.current) {
      const renderer = new ThreeJSRenderer(containerRef.current, {
        width: containerRef.current.clientWidth,
        height: containerRef.current.clientHeight,
        background: '#1a1a2e',
        antialias: true,
        enableOrbitControls: true
      })

      renderer.setCallbacks({
        onNodeClick: (node) => {
          setSelectedNode(node)
        },
        onNodeDelete: (node) => {
          renderer.removeNode(node.id)
          setNodeCount(prev => prev - 1)
          setSelectedNode(null)
        }
      })

      const sampleNodes: DAGNode[] = [
        {
          id: 'cube-1',
          type: 'cube',
          label: 'Server 1',
          x: -15,
          y: 10,
          width: 4,
          height: 4,
          depth: 4,
          backgroundColor: '#e74c3c',
          rotationY: 0.5,
          materialType: 'solid'
        } as DAGNodeCube,
        {
          id: 'sphere-1',
          type: 'sphere',
          label: 'Database',
          x: 0,
          y: 10,
          width: 4,
          height: 4,
          radius: 3,
          backgroundColor: '#3498db',
          materialType: 'solid'
        } as DAGNodeSphere,
        {
          id: 'cylinder-1',
          type: 'cylinder',
          label: 'API',
          x: 15,
          y: 10,
          width: 4,
          height: 4,
          depth: 6,
          radiusTop: 2,
          radiusBottom: 2,
          backgroundColor: '#2ecc71',
          rotationY: 0.3,
          materialType: 'solid'
        } as DAGNodeCylinder,
        {
          id: 'octahedron-1',
          type: 'polyhedron',
          polyhedronType: 'octahedron',
          label: 'Gateway',
          x: -15,
          y: -5,
          width: 4,
          height: 4,
          radius: 3,
          backgroundColor: '#f39c12',
          materialType: 'solid'
        } as DAGNodePolyhedron,
        {
          id: 'icosahedron-1',
          type: 'polyhedron',
          polyhedronType: 'icosahedron',
          label: 'Cache',
          x: 0,
          y: -5,
          width: 4,
          height: 4,
          radius: 2.5,
          backgroundColor: '#9b59b6',
          rotationX: 0.5,
          rotationY: 0.5,
          materialType: 'solid'
        } as DAGNodePolyhedron,
        {
          id: 'dodecahedron-1',
          type: 'polyhedron',
          polyhedronType: 'dodecahedron',
          label: 'Storage',
          x: 15,
          y: -5,
          width: 4,
          height: 4,
          radius: 3,
          backgroundColor: '#1abc9c',
          rotationX: 0.3,
          rotationY: 0.3,
          materialType: 'solid'
        } as DAGNodePolyhedron
      ]

      const sampleEdges: DAGEdge[] = [
        { id: 'e1', source: 'cube-1', target: 'sphere-1', sourceX: 0, sourceY: 0, targetX: 0, targetY: 0, strokeColor: '#ffffff' },
        { id: 'e2', source: 'sphere-1', target: 'cylinder-1', sourceX: 0, sourceY: 0, targetX: 0, targetY: 0, strokeColor: '#ffffff' },
        { id: 'e3', source: 'octahedron-1', target: 'icosahedron-1', sourceX: 0, sourceY: 0, targetX: 0, targetY: 0, strokeColor: '#ffffff' },
        { id: 'e4', source: 'icosahedron-1', target: 'dodecahedron-1', sourceX: 0, sourceY: 0, targetX: 0, targetY: 0, strokeColor: '#ffffff' },
        { id: 'e5', source: 'sphere-1', target: 'icosahedron-1', sourceX: 0, sourceY: 0, targetX: 0, targetY: 0, strokeColor: '#ffffff' }
      ]

      renderer.render(sampleNodes, sampleEdges)
      setNodeCount(sampleNodes.length)
      rendererRef.current = renderer
    }

    const handleResize = () => {
      if (rendererRef.current && containerRef.current) {
        rendererRef.current.resize(containerRef.current.clientWidth, containerRef.current.clientHeight)
      }
    }

    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      if (rendererRef.current) {
        rendererRef.current.destroy()
        rendererRef.current = null
      }
    }
  }, [])

  const addNode = (type: string) => {
    if (!rendererRef.current) return

    const id = `${type}-${Date.now()}`
    let node: DAGNode

    const positions = [
      { x: -20 + Math.random() * 40, y: -15 + Math.random() * 30 }
    ]

    const colors = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c', '#e67e22', '#34495e']

    switch (type) {
    case 'cube':
      node = {
        id,
        type: 'cube',
        label: `Cube ${nodeCount + 1}`,
        x: positions[0].x,
        y: positions[0].y,
        width: 4,
        height: 4,
        depth: 4,
        backgroundColor: colors[Math.floor(Math.random() * colors.length)],
        rotationY: Math.random() * Math.PI,
        materialType: 'solid'
      } as DAGNodeCube
      break
    case 'sphere':
      node = {
        id,
        type: 'sphere',
        label: `Sphere ${nodeCount + 1}`,
        x: positions[0].x,
        y: positions[0].y,
        width: 4,
        height: 4,
        radius: 2 + Math.random() * 2,
        backgroundColor: colors[Math.floor(Math.random() * colors.length)],
        materialType: 'solid'
      } as DAGNodeSphere
      break
    case 'cylinder':
      node = {
        id,
        type: 'cylinder',
        label: `Cylinder ${nodeCount + 1}`,
        x: positions[0].x,
        y: positions[0].y,
        width: 4,
        height: 4,
        depth: 5,
        radiusTop: 1.5,
        radiusBottom: 2,
        backgroundColor: colors[Math.floor(Math.random() * colors.length)],
        rotationY: Math.random() * Math.PI,
        materialType: 'solid'
      } as DAGNodeCylinder
      break
    case 'octahedron':
      node = {
        id,
        type: 'polyhedron',
        polyhedronType: 'octahedron',
        label: `Octahedron ${nodeCount + 1}`,
        x: positions[0].x,
        y: positions[0].y,
        width: 4,
        height: 4,
        radius: 2.5,
        backgroundColor: colors[Math.floor(Math.random() * colors.length)],
        rotationX: Math.random() * Math.PI,
        rotationY: Math.random() * Math.PI,
        materialType: 'solid'
      } as DAGNodePolyhedron
      break
    case 'icosahedron':
      node = {
        id,
        type: 'polyhedron',
        polyhedronType: 'icosahedron',
        label: `Icosahedron ${nodeCount + 1}`,
        x: positions[0].x,
        y: positions[0].y,
        width: 4,
        height: 4,
        radius: 2.5,
        backgroundColor: colors[Math.floor(Math.random() * colors.length)],
        rotationX: Math.random() * Math.PI,
        rotationY: Math.random() * Math.PI,
        materialType: 'solid'
      } as DAGNodePolyhedron
      break
    case 'dodecahedron':
      node = {
        id,
        type: 'polyhedron',
        polyhedronType: 'dodecahedron',
        label: `Dodecahedron ${nodeCount + 1}`,
        x: positions[0].x,
        y: positions[0].y,
        width: 4,
        height: 4,
        radius: 2.5,
        backgroundColor: colors[Math.floor(Math.random() * colors.length)],
        rotationX: Math.random() * Math.PI,
        rotationY: Math.random() * Math.PI,
        materialType: 'solid'
      } as DAGNodePolyhedron
      break
    default:
      return
    }

    rendererRef.current.addNode(node)
    setNodeCount(prev => prev + 1)
  }

  const updateSelectedNode = (key: string, value: any) => {
    if (!rendererRef.current || !selectedNode) return

    const nodes = rendererRef.current.getNodes()
    const updatedNodes = nodes.map(n => {
      if (n.id === selectedNode.id) {
        return { ...n, [key]: value }
      }
      return n
    })

    rendererRef.current.render(updatedNodes, rendererRef.current.getEdges())
    setSelectedNode(updatedNodes.find(n => n.id === selectedNode.id) || null)
  }

  const clearAll = () => {
    if (!rendererRef.current) return
    rendererRef.current.render([], [])
    setNodeCount(0)
    setSelectedNode(null)
  }

  return (
    <div style={{ width: '100%', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{
        padding: '16px',
        background: '#16213e',
        borderBottom: '1px solid #0f3460',
        display: 'flex',
        gap: '16px',
        alignItems: 'center',
        flexWrap: 'wrap'
      }}>
        <Space wrap>
          <Select
            placeholder="Add Node"
            style={{ width: 150 }}
            onChange={addNode}
            options={[
              { label: 'Cube', value: 'cube' },
              { label: 'Sphere', value: 'sphere' },
              { label: 'Cylinder', value: 'cylinder' },
              { label: 'Octahedron', value: 'octahedron' },
              { label: 'Icosahedron', value: 'icosahedron' },
              { label: 'Dodecahedron', value: 'dodecahedron' }
            ]}
          />
          <Button onClick={clearAll} danger>Clear All</Button>
        </Space>

        <div style={{ marginLeft: 'auto', color: '#fff' }}>
          Total Nodes: {nodeCount}
        </div>
      </div>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <div ref={containerRef} style={{ flex: 1, background: '#1a1a2e' }} />

        {selectedNode && (
          <div style={{
            width: '300px',
            background: '#16213e',
            borderLeft: '1px solid #0f3460',
            padding: '16px',
            overflow: 'auto',
            color: '#fff'
          }}>
            <h3 style={{ color: '#e94560', marginBottom: '16px' }}>Node Properties</h3>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '12px' }}>ID</label>
              <div style={{ fontSize: '14px', color: '#a0a0a0' }}>{selectedNode.id}</div>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '12px' }}>Type</label>
              <div style={{ fontSize: '14px', color: '#a0a0a0' }}>{selectedNode.type}</div>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '12px' }}>Label</label>
              <InputNumber
                value={parseInt(selectedNode.label?.match(/\d+/)?.[0] || '0')}
                onChange={(val) => updateSelectedNode('label', `${selectedNode.type} ${val}`)}
                style={{ width: '100%' }}
              />
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '12px' }}>Position X</label>
              <InputNumber
                value={selectedNode.x}
                onChange={(val) => val !== undefined && updateSelectedNode('x', val)}
                style={{ width: '100%' }}
              />
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '12px' }}>Position Y</label>
              <InputNumber
                value={selectedNode.y}
                onChange={(val) => val !== undefined && updateSelectedNode('y', val)}
                style={{ width: '100%' }}
              />
            </div>

            {'backgroundColor' in selectedNode && (
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', marginBottom: '4px', fontSize: '12px' }}>Color</label>
                <ColorPicker
                  value={selectedNode.backgroundColor}
                  onChange={(color) => updateSelectedNode('backgroundColor', color.toHexString())}
                />
              </div>
            )}

            {'rotationX' in selectedNode && (
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', marginBottom: '4px', fontSize: '12px' }}>Rotation X</label>
                <InputNumber
                  value={(selectedNode as any).rotationX}
                  onChange={(val) => val !== undefined && updateSelectedNode('rotationX', val)}
                  step={0.1}
                  style={{ width: '100%' }}
                />
              </div>
            )}

            {'rotationY' in selectedNode && (
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', marginBottom: '4px', fontSize: '12px' }}>Rotation Y</label>
                <InputNumber
                  value={(selectedNode as any).rotationY}
                  onChange={(val) => val !== undefined && updateSelectedNode('rotationY', val)}
                  step={0.1}
                  style={{ width: '100%' }}
                />
              </div>
            )}

            {'materialType' in selectedNode && (
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', marginBottom: '4px', fontSize: '12px' }}>Material Type</label>
                <Select
                  value={(selectedNode as any).materialType}
                  onChange={(val) => updateSelectedNode('materialType', val)}
                  style={{ width: '100%' }}
                  options={[
                    { label: 'Solid', value: 'solid' },
                    { label: 'Wireframe', value: 'wireframe' },
                    { label: 'Glass', value: 'glass' }
                  ]}
                />
              </div>
            )}

            <Button
              danger
              onClick={() => {
                if (rendererRef.current) {
                  rendererRef.current.removeNode(selectedNode.id)
                  setNodeCount(prev => prev - 1)
                  setSelectedNode(null)
                }
              }}
              style={{ width: '100%', marginTop: '16px' }}
            >
              Delete Node
            </Button>
          </div>
        )}
      </div>

      <div style={{
        padding: '12px',
        background: '#16213e',
        borderTop: '1px solid #0f3460',
        color: '#a0a0a0',
        fontSize: '12px'
      }}>
        <strong style={{ color: '#e94560' }}>Controls:</strong> Drag to rotate view | Scroll to zoom | Click node to select | Press Delete to remove
      </div>
    </div>
  )
}
