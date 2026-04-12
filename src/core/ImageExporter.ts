import type { DAGNode, DAGEdge, ImageExportConfig } from './types'
import { DAGModel } from './DAGModel'
import { DAGEventBus } from '../events/DAGEvent'

export class ImageExporter {
  private model: DAGModel
  private eventBus: DAGEventBus
  private exportLogs: Array<{ timestamp: number; action: string; data: any }> = []

  constructor(model: DAGModel, eventBus: DAGEventBus) {
    this.model = model
    this.eventBus = eventBus
  }

  async exportToImage(config: ImageExportConfig, svgElement?: SVGElement): Promise<Blob | string> {
    this.log('export_start', { format: config.format, nodeCount: this.model.getNodesCount() })

    try {
      let result: Blob | string

      switch (config.format) {
      case 'svg':
        result = await this.exportSVG(svgElement, config)
        break
      case 'png':
        result = await this.exportPNG(config, svgElement)
        break
      case 'jpeg':
        result = await this.exportJPEG(config, svgElement)
        break
      default:
        throw new Error(`Unsupported format: ${config.format}`)
      }

      this.log('export_complete', { format: config.format, success: true })
      this.eventBus.emit('graph:export', { 
        timestamp: Date.now(), 
        format: config.format,
        success: true 
      })

      return result
    } catch (error) {
      this.log('export_error', { format: config.format, error: (error as Error).message })
      this.eventBus.emit('graph:export', { 
        timestamp: Date.now(), 
        format: config.format,
        success: false,
        error: (error as Error).message
      })
      throw error
    }
  }

  private async exportSVG(svgElement: SVGElement | undefined, config: ImageExportConfig): Promise<string> {
    if (!svgElement) {
      throw new Error('SVG element is required for SVG export')
    }

    const clone = svgElement.cloneNode(true) as SVGElement
    
    const padding = config.padding || 0
    const nodes = this.model.getAllNodes()
    if (nodes.length > 0) {
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
      nodes.forEach(node => {
        minX = Math.min(minX, node.x)
        minY = Math.min(minY, node.y)
        maxX = Math.max(maxX, node.x + node.width)
        maxY = Math.max(maxY, node.y + (node.height || 0))
      })
      
      const width = maxX - minX + padding * 2
      const height = maxY - minY + padding * 2
      
      clone.setAttribute('width', String(width))
      clone.setAttribute('height', String(height))
      clone.setAttribute('viewBox', `${minX - padding} ${minY - padding} ${width} ${height}`)

      if (config.backgroundColor) {
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
        rect.setAttribute('x', String(minX - padding))
        rect.setAttribute('y', String(minY - padding))
        rect.setAttribute('width', String(width))
        rect.setAttribute('height', String(height))
        rect.setAttribute('fill', config.backgroundColor)
        clone.insertBefore(rect, clone.firstChild)
      }
    }

    const serializer = new XMLSerializer()
    const svgString = serializer.serializeToString(clone)
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' })

    return URL.createObjectURL(svgBlob)
  }

  private async exportPNG(config: ImageExportConfig, _svgElement?: SVGElement): Promise<Blob> {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')!
    
    const nodes = this.model.getAllNodes()
    const edges = this.model.getAllEdges()
    
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    nodes.forEach(node => {
      minX = Math.min(minX, node.x)
      minY = Math.min(minY, node.y)
      maxX = Math.max(maxX, node.x + node.width)
      maxY = Math.max(maxY, node.y + (node.height || 0))
    })

    if (nodes.length === 0) {
      minX = 0; minY = 0; maxX = 800; maxY = 600
    }

    const padding = config.padding || 20
    const width = (maxX - minX + padding * 2) * 2
    const height = (maxY - minY + padding * 2) * 2
    
    canvas.width = width
    canvas.height = height

    ctx.scale(2, 2)

    if (config.backgroundColor) {
      ctx.fillStyle = config.backgroundColor
      ctx.fillRect(0, 0, width, height)
    }

    ctx.translate(-minX + padding, -minY + padding)

    this.renderEdgesToCanvas(ctx, edges)
    this.renderNodesToCanvas(ctx, nodes)

    return new Promise((resolve, reject) => {
      canvas.toBlob(
        blob => {
          if (blob) {
            resolve(blob)
          } else {
            reject(new Error('Failed to create PNG blob'))
          }
        },
        'image/png',
        config.quality
      )
    })
  }

  private async exportJPEG(config: ImageExportConfig, _svgElement?: SVGElement): Promise<Blob> {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')!
    
    const nodes = this.model.getAllNodes()
    const edges = this.model.getAllEdges()
    
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    nodes.forEach(node => {
      minX = Math.min(minX, node.x)
      minY = Math.min(minY, node.y)
      maxX = Math.max(maxX, node.x + node.width)
      maxY = Math.max(maxY, node.y + (node.height || 0))
    })

    if (nodes.length === 0) {
      minX = 0; minY = 0; maxX = 800; maxY = 600
    }

    const padding = config.padding || 20
    const width = (maxX - minX + padding * 2) * 2
    const height = (maxY - minY + padding * 2) * 2
    
    canvas.width = width
    canvas.height = height

    ctx.scale(2, 2)

    ctx.fillStyle = config.backgroundColor || '#ffffff'
    ctx.fillRect(0, 0, width, height)

    ctx.translate(-minX + padding, -minY + padding)

    this.renderEdgesToCanvas(ctx, edges)
    this.renderNodesToCanvas(ctx, nodes)

    return new Promise((resolve, reject) => {
      canvas.toBlob(
        blob => {
          if (blob) {
            resolve(blob)
          } else {
            reject(new Error('Failed to create JPEG blob'))
          }
        },
        'image/jpeg',
        config.quality || 0.92
      )
    })
  }

  private renderNodesToCanvas(ctx: CanvasRenderingContext2D, nodes: DAGNode[]): void {
    nodes.forEach(node => {
      ctx.save()

      switch (node.type) {
      case 'circle': {
        ctx.beginPath()
        ctx.arc(
          node.x + node.width / 2,
          node.y + node.height / 2,
          Math.min(node.width, node.height) / 2,
          0,
          Math.PI * 2
        )
        ctx.fillStyle = node.backgroundColor || '#e8f4ff'
        ctx.fill()
        ctx.strokeStyle = node.borderColor || '#1890ff'
        ctx.lineWidth = node.borderWidth || 2
        ctx.stroke()
        break
      }

      case 'rect':
      case 'double': {
        ctx.beginPath()
        const radius = node.borderRadius || 8
        const x = node.x
        const y = node.y
        const w = node.width
        const h = node.height
          
        ctx.moveTo(x + radius, y)
        ctx.lineTo(x + w - radius, y)
        ctx.quadraticCurveTo(x + w, y, x + w, y + radius)
        ctx.lineTo(x + w, y + h - radius)
        ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h)
        ctx.lineTo(x + radius, y + h)
        ctx.quadraticCurveTo(x, y + h, x, y + h - radius)
        ctx.lineTo(x, y + radius)
        ctx.quadraticCurveTo(x, y, x + radius, y)
        ctx.closePath()
          
        ctx.fillStyle = node.backgroundColor || '#ffffff'
        ctx.fill()
        ctx.strokeStyle = '#d9d9d9'
        ctx.lineWidth = 1
        ctx.stroke()
        break
      }
      }

      if (node.label) {
        ctx.fillStyle = node.labelColor || '#262626'
        ctx.font = `${node.labelFontSize || 14}px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(
          node.label,
          node.x + node.width / 2,
          node.y + (node.height || 0) / 2
        )
      }

      ctx.restore()
    })
  }

  private renderEdgesToCanvas(ctx: CanvasRenderingContext2D, edges: DAGEdge[]): void {
    edges.forEach(edge => {
      ctx.save()
      ctx.strokeStyle = edge.strokeColor || '#1890ff'
      ctx.lineWidth = edge.strokeWidth || 2
      ctx.beginPath()
      ctx.moveTo(edge.sourceX, edge.sourceY)

      if (edge.controlPoints && edge.controlPoints.length > 0) {
        edge.controlPoints.forEach(point => {
          ctx.lineTo(point.x, point.y)
        })
      }

      ctx.lineTo(edge.targetX, edge.targetY)
      ctx.stroke()

      if (edge.arrowType === 'block') {
        const angle = Math.atan2(edge.targetY - edge.sourceY, edge.targetX - edge.sourceX)
        const arrowLength = 10
        const arrowAngle = Math.PI / 6

        ctx.beginPath()
        ctx.moveTo(edge.targetX, edge.targetY)
        ctx.lineTo(
          edge.targetX - arrowLength * Math.cos(angle - arrowAngle),
          edge.targetY - arrowLength * Math.sin(angle - arrowAngle)
        )
        ctx.moveTo(edge.targetX, edge.targetY)
        ctx.lineTo(
          edge.targetX - arrowLength * Math.cos(angle + arrowAngle),
          edge.targetY - arrowLength * Math.sin(angle + arrowAngle)
        )
        ctx.stroke()
      }

      ctx.restore()
    })
  }

  log(action: string, data: any): void {
    const logEntry = {
      timestamp: Date.now(),
      action,
      data,
    }
    this.exportLogs.push(logEntry)
    console.log(`[ImageExporter] ${action}:`, data)
  }

  getLogs(): Array<{ timestamp: number; action: string; data: any }> {
    return [...this.exportLogs]
  }

  clearLogs(): void {
    this.exportLogs = []
  }
}

export default ImageExporter
