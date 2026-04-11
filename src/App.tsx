import { useState } from 'react'
import { Menu } from 'antd'
import type { MenuProps } from 'antd'
import Canvas2DDemo from './Canvas2DDemo'
import ThreeDDemo from './ThreeDDemo'

type MenuItem = Required<MenuProps>['items'][number]

function App() {
  const [currentDemo, setCurrentDemo] = useState<'2d' | '3d'>('2d')

  const items: MenuItem[] = [
    { key: '2d', label: '2D Canvas Demo' },
    { key: '3d', label: '3D Three.js Demo' }
  ]

  const handleMenuClick: MenuProps['onClick'] = (e) => {
    setCurrentDemo(e.key as '2d' | '3d')
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Menu
        mode="horizontal"
        selectedKeys={[currentDemo]}
        onClick={handleMenuClick}
        items={items}
        style={{ flexShrink: 0 }}
      />
      <div style={{ flex: 1, overflow: 'hidden' }}>
        {currentDemo === '2d' ? <Canvas2DDemo /> : <ThreeDDemo />}
      </div>
    </div>
  )
}

export default App
