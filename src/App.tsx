import { useState } from 'react'
import { Menu } from 'antd'
import type { MenuProps } from 'antd'
import Canvas2DDemo from './Canvas2DDemo'
import Canvas2DZoomDemo from './Canvas2DZoomDemo'
import NodeTypesDemo from './NodeTypesDemo'
import ComplexCardsDemo from './ComplexCardsDemo'
import ThreeDDemo from './ThreeDDemo'

type MenuItem = Required<MenuProps>['items'][number]

function App() {
  const [currentDemo, setCurrentDemo] = useState<'2d' | '2d-zoom' | 'node-types' | 'complex-cards' | '3d'>('2d')

  const items: MenuItem[] = [
    { key: '2d', label: '2D Canvas' },
    { key: '2d-zoom', label: '2D 缩放版' },
    { key: 'node-types', label: '节点类型' },
    { key: 'complex-cards', label: '复杂卡片' },
    { key: '3d', label: '3D Three.js' }
  ]

  const handleMenuClick: MenuProps['onClick'] = (e) => {
    setCurrentDemo(e.key as '2d' | '2d-zoom' | 'node-types' | 'complex-cards' | '3d')
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Menu
        mode="horizontal"
        selectedKeys={[currentDemo]}
        onClick={handleMenuClick}
        items={items}
        style={{ flexShrink: 0 }}
      />
      <div style={{ flex: 1, overflow: 'auto', position: 'relative' }}>
        {currentDemo === '2d' && <Canvas2DDemo />}
        {currentDemo === '2d-zoom' && <Canvas2DZoomDemo />}
        {currentDemo === 'node-types' && <NodeTypesDemo />}
        {currentDemo === 'complex-cards' && <ComplexCardsDemo />}
        {currentDemo === '3d' && <ThreeDDemo />}
      </div>
    </div>
  )
}

export default App
