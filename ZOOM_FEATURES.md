# Canvas 2D Zoom & MiniMap Features

## Overview

The Canvas 2D renderer now supports optional zoom, pan, and mini-map features for better navigation of large canvases.

## Features

### 1. Canvas Zoom
- **Mouse Wheel Zoom**: Scroll to zoom in/out centered on mouse position
- **Zoom Controls**: Programmatically zoom in/out/reset
- **Configurable Range**: Set min/max zoom levels
- **Smooth Zooming**: Zoom centered on cursor position

### 2. Canvas Pan
- **Shift+Drag**: Hold Shift and drag to pan
- **Middle Mouse Button**: Drag with middle mouse button to pan
- **Mini-map Navigation**: Click/drag on mini-map to navigate

### 3. Mini-map
- **Overview Display**: Shows entire canvas content in miniature
- **Viewport Indicator**: Blue rectangle shows current view
- **Quick Navigation**: Click or drag on mini-map to navigate
- **Optional**: Can be enabled/disabled via config

### 4. Additional Features
- **Fit to Content**: Auto-fit all content in view
- **Reset View**: Return to default zoom (100%) and position
- **Pan to Node**: Navigate to specific nodes (e.g., on double-click)
- **Real-time Scale Display**: Shows current zoom percentage

## Usage

### Basic Configuration

```typescript
const renderer = new CanvasRenderer(container, {
  width: 800,
  height: 600,
  background: '#fafafa',
  enableZoom: true,           // Enable zoom functionality
  enableMinimap: true,        // Enable mini-map
  minZoom: 0.1,              // Minimum zoom level (10%)
  maxZoom: 5,                // Maximum zoom level (500%)
  zoomSpeed: 0.15,           // Zoom speed per wheel tick
})
```

### Programmatically Control Viewport

```typescript
// Get current viewport state
const viewport = renderer.getViewport()
console.log(`Scale: ${viewport.scale}, Offset: (${viewport.offsetX}, ${viewport.offsetY})`)

// Zoom controls
renderer.zoomIn()        // Zoom in by zoomSpeed
renderer.zoomOut()       // Zoom out by zoomSpeed
renderer.setZoom(2.0)    // Set zoom to 200%

// Navigation
renderer.fitToContent()   // Fit all content in view
renderer.resetZoom()      // Reset to 100% zoom and origin
renderer.panTo(x, y)      // Pan to center on coordinates

// Listen to viewport changes
renderer.setCallbacks({
  onViewportChange: (viewport) => {
    console.log(`Zoom: ${(viewport.scale * 100).toFixed(0)}%`)
  }
})
```

### Event Callbacks

```typescript
renderer.setCallbacks({
  onNodeClick: (node) => {
    console.log('Node clicked:', node.label)
  },
  onNodeDoubleClick: (node) => {
    // Pan to node on double-click
    renderer.panTo(node.x + node.width / 2, node.y + node.height / 2)
  },
  onViewportChange: (viewport) => {
    // Update UI with current zoom level
    this.setState({ zoom: viewport.scale })
  }
})
```

## Mini-map Configuration

```typescript
const minimapConfig: MiniMapConfig = {
  width: 150,                    // Mini-map width in pixels
  height: 100,                  // Mini-map height in pixels
  padding: 10,                  // Padding around mini-map
  backgroundColor: '#ffffff',   // Background color
  borderColor: '#d9d9d9',       // Border color
  viewportColor: 'rgba(24, 144, 255, 0.2)',  // Viewport indicator color
  nodeColor: '#1890ff',        // Node color in mini-map
}
```

## Interactive Controls

### Mouse Interactions
- **Scroll**: Zoom in/out (when zoom enabled)
- **Shift+Drag**: Pan canvas (when zoom enabled)
- **Middle Mouse Drag**: Pan canvas
- **Left Click**: Select node
- **Left Drag on Node**: Move node
- **Double Click**: Trigger node double-click callback (can be used for navigation)

### Keyboard Shortcuts
- **Delete/Backspace**: Delete selected node (when node selected)

### Control Buttons (in demo)
- **放大 (Zoom In)**: Increase zoom by zoomSpeed
- **缩小 (Zoom Out)**: Decrease zoom by zoomSpeed
- **适应内容 (Fit to Content)**: Auto-fit all content
- **重置视图 (Reset View)**: Return to 100% zoom at origin

## Performance Considerations

1. **Rendering**: Transform applied via `ctx.save()`, `ctx.translate()`, `ctx.scale()`, `ctx.restore()`
2. **Mini-map**: Only renders when `enableMinimap: true`
3. **Event Handling**: Efficient hit-testing with world coordinate conversion
4. **Viewport Updates**: Callbacks only trigger on actual viewport changes

## TypeScript Interfaces

### CanvasRendererConfig
```typescript
interface CanvasRendererConfig {
  width: number
  height: number
  background?: string
  devicePixelRatio?: number
  enableZoom?: boolean        // Enable zoom/pan (default: false)
  enableMinimap?: boolean    // Enable mini-map (default: false)
  minZoom?: number           // Minimum zoom (default: 0.1)
  maxZoom?: number           // Maximum zoom (default: 5)
  zoomSpeed?: number         // Zoom speed (default: 0.1)
}
```

### ViewportState
```typescript
interface ViewportState {
  scale: number     // Current zoom level (1.0 = 100%)
  offsetX: number   // X offset in pixels
  offsetY: number   // Y offset in pixels
}
```

### MiniMapConfig
```typescript
interface MiniMapConfig {
  width?: number
  height?: number
  padding?: number
  backgroundColor?: string
  borderColor?: string
  viewportColor?: string
  nodeColor?: string
}
```

## Examples

See `Canvas2DZoomDemo.tsx` for a complete example with:
- Large network topology graph
- Zoom controls (buttons)
- Mini-map integration
- Real-time zoom display
- Node selection and deletion
- Double-click navigation

## Browser Support

All modern browsers supporting Canvas 2D and ES6+:
- Chrome/Edge 89+
- Firefox 89+
- Safari 14+

## Implementation Details

### Coordinate Systems
- **Screen Coordinates**: Pixel position on canvas element
- **World Coordinates**: Position in the infinite canvas space
- **Transformation**: `worldPos = (screenPos - offset) / scale`

### Hit Testing
Node hit testing is performed in world coordinates to maintain accuracy at any zoom level.

### Mini-map Rendering
Mini-map is rendered on a separate canvas overlaying the main canvas. It uses a simplified rendering of nodes and shows the current viewport as a rectangle.
