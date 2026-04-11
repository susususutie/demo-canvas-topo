import { CanvasRenderer, type CanvasRendererConfig, type InteractionCallbacks } from './CanvasRenderer'
import { ThreeJSRenderer, type ThreeJSRendererConfig, type ThreeJSInteractionCallbacks } from './ThreeJSRenderer'
import type { DAGNode, DAGEdge } from '../core/types'

export type RendererType = '2d' | '3d'

export interface RendererConfig {
  type: RendererType
  width: number
  height: number
  background?: string
  devicePixelRatio?: number
  antialias?: boolean
  enableOrbitControls?: boolean
}

export type BaseRenderer = CanvasRenderer | ThreeJSRenderer

export interface UnifiedCallbacks {
  onNodeClick?: (_node: DAGNode, _event: MouseEvent) => void
  onNodeDoubleClick?: (_node: DAGNode, _event: MouseEvent) => void
  onNodeDelete?: (_node: DAGNode) => void
  onSelectionChange?: (_selectedNode: DAGNode | null) => void
}

export class RendererFactory {
  static create(container: HTMLElement, config: RendererConfig): BaseRenderer {
    if (config.type === '3d') {
      const threeConfig: ThreeJSRendererConfig = {
        width: config.width,
        height: config.height,
        background: config.background || '#ffffff',
        antialias: config.antialias ?? true,
        enableOrbitControls: config.enableOrbitControls ?? true
      }
      return new ThreeJSRenderer(container, threeConfig)
    } else {
      const canvasConfig: CanvasRendererConfig = {
        width: config.width,
        height: config.height,
        background: config.background || '#ffffff',
        devicePixelRatio: config.devicePixelRatio || window.devicePixelRatio || 1
      }
      return new CanvasRenderer(container, canvasConfig)
    }
  }

  static setCallbacks(renderer: BaseRenderer, callbacks: UnifiedCallbacks): void {
    if (renderer instanceof ThreeJSRenderer) {
      const threeCallbacks: ThreeJSInteractionCallbacks = {
        onNodeClick: callbacks.onNodeClick,
        onNodeDoubleClick: callbacks.onNodeDoubleClick,
        onNodeDelete: callbacks.onNodeDelete,
        onSelectionChange: callbacks.onSelectionChange
      }
      renderer.setCallbacks(threeCallbacks)
    } else if (renderer instanceof CanvasRenderer) {
      const canvasCallbacks: InteractionCallbacks = {
        onNodeClick: callbacks.onNodeClick,
        onNodeDoubleClick: callbacks.onNodeDoubleClick,
        onNodeDelete: callbacks.onNodeDelete,
        onSelectionChange: callbacks.onSelectionChange
      }
      renderer.setCallbacks(canvasCallbacks)
    }
  }

  static render(renderer: BaseRenderer, nodes: DAGNode[], edges: DAGEdge[]): void {
    renderer.render(nodes, edges)
  }

  static resize(renderer: BaseRenderer, width: number, height: number): void {
    renderer.resize(width, height)
  }

  static destroy(renderer: BaseRenderer): void {
    renderer.destroy()
  }
}
