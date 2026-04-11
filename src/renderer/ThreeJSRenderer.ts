import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { DAGNode, DAGEdge, DAGNodeCube, DAGNodeCylinder, DAGNodeSphere, DAGNodePolyhedron } from '../core/types'

export interface ThreeJSRendererConfig {
  width: number
  height: number
  background?: string
  antialias?: boolean
  enableOrbitControls?: boolean
}

export interface ThreeJSInteractionCallbacks {
  onNodeClick?: (_node: DAGNode, _event: MouseEvent) => void
  onNodeDoubleClick?: (_node: DAGNode, _event: MouseEvent) => void
  onNodeDelete?: (_node: DAGNode) => void
  onSelectionChange?: (_selectedNode: DAGNode | null) => void
}

export class ThreeJSRenderer {
  private config: ThreeJSRendererConfig
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private renderer: THREE.WebGLRenderer
  private controls: OrbitControls | null = null

  private nodes: DAGNode[] = []
  private edges: DAGEdge[] = []
  private nodeMeshes: Map<string, THREE.Object3D> = new Map()
  private nodeLabels: Map<string, THREE.Sprite> = new Map()
  private edgeLabels: THREE.Sprite[] = []
  private selectedNode: DAGNode | null = null
  private hoveredNode: DAGNode | null = null
  private highlightedEdges: THREE.Line[] = []

  private raycaster = new THREE.Raycaster()
  private mouse = new THREE.Vector2()
  private callbacks: ThreeJSInteractionCallbacks = {}

  private animationId: number | null = null
  private isDragging = false
  private dragStartPosition = { x: 0, y: 0 }
  private dragNodeStartPosition = { x: 0, y: 0, z: 0 }

  constructor(container: HTMLElement, config: ThreeJSRendererConfig) {
    this.config = config

    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(config.background || '#ffffff')

    this.camera = new THREE.PerspectiveCamera(
      75,
      config.width / config.height,
      0.1,
      1000
    )
    this.camera.position.z = 30

    this.renderer = new THREE.WebGLRenderer({
      antialias: config.antialias ?? true
    })
    this.renderer.setSize(config.width, config.height)
    this.renderer.setPixelRatio(window.devicePixelRatio)
    container.appendChild(this.renderer.domElement)

    if (config.enableOrbitControls !== false) {
      this.controls = new OrbitControls(this.camera, this.renderer.domElement)
      this.controls.enableDamping = true
      this.controls.dampingFactor = 0.05
    }

    this.setupLighting()
    this.setupEventListeners()
    this.startAnimation()
  }

  private setupLighting(): void {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
    this.scene.add(ambientLight)

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
    directionalLight.position.set(10, 10, 10)
    this.scene.add(directionalLight)

    const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.4)
    directionalLight2.position.set(-10, -10, -10)
    this.scene.add(directionalLight2)
  }

  private setupEventListeners(): void {
    this.renderer.domElement.addEventListener('mousedown', this.handleMouseDown.bind(this))
    this.renderer.domElement.addEventListener('mousemove', this.handleMouseMove.bind(this))
    this.renderer.domElement.addEventListener('mouseup', this.handleMouseUp.bind(this))
    this.renderer.domElement.addEventListener('dblclick', this.handleDoubleClick.bind(this))
    this.renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault())
    this.renderer.domElement.addEventListener('keydown', this.handleKeyDown.bind(this))
  }

  private handleMouseDown(e: MouseEvent): void {
    const clickedNode = this.hitTest3D(e)

    if (clickedNode) {
      if (this.controls) {
        this.controls.enabled = false
      }

      this.selectedNode = clickedNode
      this.isDragging = true
      this.dragStartPosition = { x: e.clientX, y: e.clientY }

      const mesh = this.nodeMeshes.get(clickedNode.id)
      if (mesh) {
        this.dragNodeStartPosition = { x: mesh.position.x, y: mesh.position.y, z: mesh.position.z }
      }

      this.callbacks.onNodeClick?.(clickedNode, e)
      this.callbacks.onSelectionChange?.(clickedNode)
      this.render(this.nodes, this.edges)
    } else {
      if (this.selectedNode !== null) {
        this.selectedNode = null
        this.callbacks.onSelectionChange?.(null)
        this.render(this.nodes, this.edges)
      }
    }
  }

  private handleMouseMove(e: MouseEvent): void {
    const hoveredNode = this.hitTest3D(e)

    if (this.isDragging && this.selectedNode) {
      const dx = (e.clientX - this.dragStartPosition.x) * 0.05
      const dy = (this.dragStartPosition.y - e.clientY) * 0.05

      const mesh = this.nodeMeshes.get(this.selectedNode.id)
      if (mesh) {
        mesh.position.x = this.dragNodeStartPosition.x + dx
        mesh.position.y = this.dragNodeStartPosition.y + dy
      }

      this.selectedNode.x = this.dragNodeStartPosition.x + dx
      this.selectedNode.y = this.dragNodeStartPosition.y + dy

      this.render(this.nodes, this.edges)
    } else {
      if (hoveredNode !== this.hoveredNode) {
        this.hoveredNode = hoveredNode
        this.renderer.domElement.style.cursor = hoveredNode ? 'pointer' : 'default'
        this.render(this.nodes, this.edges)
      }
    }
  }

  private handleMouseUp(): void {
    if (this.isDragging) {
      this.isDragging = false
      if (this.controls) {
        this.controls.enabled = true
      }
    }
  }

  private handleDoubleClick(e: MouseEvent): void {
    const clickedNode = this.hitTest3D(e)
    if (clickedNode) {
      this.callbacks.onNodeDoubleClick?.(clickedNode, e)
    }
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if ((e.key === 'Delete' || e.key === 'Backspace') && this.selectedNode) {
      e.preventDefault()
      const nodeToDelete = this.selectedNode
      this.callbacks.onNodeDelete?.(nodeToDelete)
    }
  }

  private hitTest3D(e: MouseEvent): DAGNode | null {
    const rect = this.renderer.domElement.getBoundingClientRect()
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
    this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1

    this.raycaster.setFromCamera(this.mouse, this.camera)
    const intersects = this.raycaster.intersectObjects(Array.from(this.nodeMeshes.values()))

    if (intersects.length > 0) {
      const clickedMesh = intersects[0].object
      for (const [nodeId, mesh] of this.nodeMeshes.entries()) {
        if (mesh === clickedMesh) {
          return this.nodes.find(n => n.id === nodeId) || null
        }
      }
    }
    return null
  }

  private startAnimation(): void {
    const animate = () => {
      this.animationId = requestAnimationFrame(animate)

      if (this.controls) {
        this.controls.update()
      }

      this.nodeMeshes.forEach((mesh, nodeId) => {
        const node = this.nodes.find(n => n.id === nodeId)
        if (node && ('rotationX' in node || 'rotationY' in node || 'rotationZ' in node)) {
          if (node.rotationX) mesh.rotation.x = node.rotationX
          if (node.rotationY) mesh.rotation.y = node.rotationY
          if (node.rotationZ) mesh.rotation.z = node.rotationZ
        }
      })

      this.renderer.render(this.scene, this.camera)
    }
    animate()
  }

  private createMaterial(node: DAGNode): THREE.Material {
    const materialType = (node as any).materialType || 'solid'
    const color = new THREE.Color((node as any).backgroundColor || '#e8f4ff')

    switch (materialType) {
    case 'wireframe':
      return new THREE.MeshBasicMaterial({
        color,
        wireframe: true
      })
    case 'glass':
      return new THREE.MeshPhysicalMaterial({
        color,
        transparent: true,
        opacity: 0.7,
        roughness: 0,
        metalness: 0,
        transmission: 0.5
      })
    case 'solid':
    default:
      return new THREE.MeshStandardMaterial({
        color,
        roughness: 0.5,
        metalness: 0.1
      })
    }
  }

  private createCube(node: DAGNodeCube): THREE.Mesh {
    const width = node.width || 4
    const height = node.height || 4
    const depth = node.depth || 4

    const geometry = new THREE.BoxGeometry(width, height, depth)
    const material = this.createMaterial(node)
    const mesh = new THREE.Mesh(geometry, material)

    mesh.position.set(node.x, node.y, 0)
    this.applyNodeTransformations(mesh, node)

    return mesh
  }

  private createCylinder(node: DAGNodeCylinder): THREE.Mesh {
    const radiusTop = node.radiusTop ?? Math.min(node.width, node.height) / 4
    const radiusBottom = node.radiusBottom ?? Math.min(node.width, node.height) / 4
    const height = node.depth || node.height || 4

    const geometry = new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 32)
    const material = this.createMaterial(node)
    const mesh = new THREE.Mesh(geometry, material)

    mesh.position.set(node.x, node.y, 0)
    this.applyNodeTransformations(mesh, node)

    return mesh
  }

  private createSphere(node: DAGNodeSphere): THREE.Mesh {
    const radius = node.radius ?? Math.min(node.width, node.height) / 2
    const segments = node.segments ?? 32

    const geometry = new THREE.SphereGeometry(radius, segments, segments)
    const material = this.createMaterial(node)
    const mesh = new THREE.Mesh(geometry, material)

    mesh.position.set(node.x, node.y, 0)
    this.applyNodeTransformations(mesh, node)

    return mesh
  }

  private createPolyhedron(node: DAGNodePolyhedron): THREE.Mesh {
    const radius = node.radius ?? Math.min(node.width, node.height) / 2
    const polyhedronType = node.polyhedronType

    let geometry: THREE.TetrahedronGeometry | THREE.OctahedronGeometry | THREE.IcosahedronGeometry | THREE.DodecahedronGeometry

    switch (polyhedronType) {
    case 'tetrahedron':
      geometry = new THREE.TetrahedronGeometry(radius)
      break
    case 'octahedron':
      geometry = new THREE.OctahedronGeometry(radius)
      break
    case 'icosahedron':
      geometry = new THREE.IcosahedronGeometry(radius)
      break
    case 'dodecahedron':
      geometry = new THREE.DodecahedronGeometry(radius)
      break
    default:
      geometry = new THREE.OctahedronGeometry(radius)
    }

    const material = this.createMaterial(node)
    const mesh = new THREE.Mesh(geometry, material)

    mesh.position.set(node.x, node.y, 0)
    this.applyNodeTransformations(mesh, node)

    return mesh
  }

  private applyNodeTransformations(mesh: THREE.Mesh, node: any): void {
    if (node.rotationX) mesh.rotation.x = node.rotationX
    if (node.rotationY) mesh.rotation.y = node.rotationY
    if (node.rotationZ) mesh.rotation.z = node.rotationZ
  }

  private createLabel(node: DAGNode): THREE.Sprite | null {
    if (!node.label) return null

    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) return null

    canvas.width = 256
    canvas.height = 64

    const fontSize = (node as any).labelFontSize || 24
    ctx.font = `${fontSize}px system-ui, sans-serif`
    ctx.fillStyle = (node as any).labelColor || '#262626'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(node.label, 128, 32)

    const texture = new THREE.CanvasTexture(canvas)
    const material = new THREE.SpriteMaterial({ map: texture })
    const sprite = new THREE.Sprite(material)

    sprite.scale.set(4, 1, 1)
    sprite.position.set(node.x, node.y, 2)

    return sprite
  }

  private highlightSelectedNode(mesh: THREE.Object3D, isSelected: boolean, isHovered: boolean): void {
    if (mesh instanceof THREE.Mesh) {
      const material = mesh.material

      if (!material || !('emissive' in material)) {
        return
      }

      const standardMaterial = material as THREE.MeshStandardMaterial
      if (isSelected) {
        standardMaterial.emissive.setHex(0x1890ff)
        standardMaterial.emissiveIntensity = 0.3
      } else if (isHovered) {
        standardMaterial.emissive.setHex(0x1890ff)
        standardMaterial.emissiveIntensity = 0.15
      } else {
        standardMaterial.emissive.setHex(0x000000)
        standardMaterial.emissiveIntensity = 0
      }
    }
  }

  setCallbacks(callbacks: ThreeJSInteractionCallbacks): void {
    this.callbacks = callbacks
  }

  getSelectedNode(): DAGNode | null {
    return this.selectedNode
  }

  setSelectedNode(node: DAGNode | null): void {
    this.selectedNode = node
    this.callbacks.onSelectionChange?.(node)
    this.render(this.nodes, this.edges)
  }

  getNodes(): DAGNode[] {
    return this.nodes
  }

  getEdges(): DAGEdge[] {
    return this.edges
  }

  clearSelection(): void {
    this.selectedNode = null
    this.callbacks.onSelectionChange?.(null)
    this.render(this.nodes, this.edges)
  }

  private disposeMesh(mesh: THREE.Mesh): void {
    mesh.geometry.dispose()
    if (mesh.material instanceof THREE.Material) {
      if ('map' in mesh.material && (mesh.material as any).map) {
        (mesh.material as any).map.dispose()
      }
      mesh.material.dispose()
    }
  }

  private disposeSprite(sprite: THREE.Sprite): void {
    if (sprite.material instanceof THREE.SpriteMaterial) {
      if (sprite.material.map) {
        sprite.material.map.dispose()
      }
      sprite.material.dispose()
    }
  }

  clear(): void {
    this.nodeMeshes.forEach(mesh => {
      this.scene.remove(mesh)
      if (mesh instanceof THREE.Mesh) {
        this.disposeMesh(mesh)
      }
    })
    this.nodeMeshes.clear()

    this.nodeLabels.forEach(sprite => {
      this.scene.remove(sprite)
      this.disposeSprite(sprite)
    })
    this.nodeLabels.clear()

    this.edgeLabels.forEach(sprite => {
      this.scene.remove(sprite)
      this.disposeSprite(sprite)
    })
    this.edgeLabels = []

    this.highlightedEdges.forEach(line => {
      this.scene.remove(line)
      line.geometry.dispose()
      ;(line.material as THREE.Material).dispose()
    })
    this.highlightedEdges = []
  }

  renderNodes(nodes: DAGNode[]): void {
    this.clear()
    this.nodes = nodes

    nodes.forEach(node => {
      let mesh: THREE.Object3D | null = null

      switch (node.type) {
      case 'cube':
        mesh = this.createCube(node as DAGNodeCube)
        break
      case 'cylinder':
        mesh = this.createCylinder(node as DAGNodeCylinder)
        break
      case 'sphere':
        mesh = this.createSphere(node as DAGNodeSphere)
        break
      case 'polyhedron':
        mesh = this.createPolyhedron(node as DAGNodePolyhedron)
        break
      }

      if (mesh) {
        this.nodeMeshes.set(node.id, mesh)
        this.scene.add(mesh)

        const label = this.createLabel(node)
        if (label) {
          this.nodeLabels.set(node.id, label)
          this.scene.add(label)
        }
      }
    })
  }

  render(nodes: DAGNode[], edges: DAGEdge[]): void {
    const selectedNodeId = this.selectedNode?.id
    const hoveredNodeId = this.hoveredNode?.id

    this.nodes = nodes
    this.edges = edges

    if (selectedNodeId) {
      this.selectedNode = nodes.find(n => n.id === selectedNodeId) || null
    }
    if (hoveredNodeId) {
      this.hoveredNode = nodes.find(n => n.id === hoveredNodeId) || null
    }

    this.clear()
    this.renderNodes(nodes)
    this.renderEdges(edges, nodes)
  }

  private renderEdges(edges: DAGEdge[], nodes: DAGNode[]): void {
    this.highlightedEdges.forEach(line => {
      this.scene.remove(line)
      line.geometry.dispose()
      ;(line.material as THREE.Material).dispose()
    })
    this.highlightedEdges = []

    const nodeMap = new Map(nodes.map(n => [n.id, n]))

    edges.forEach(edge => {
      const sourceNode = nodeMap.get(edge.source)
      const targetNode = nodeMap.get(edge.target)

      if (sourceNode && targetNode) {
        const sourceMesh = this.nodeMeshes.get(edge.source)
        const targetMesh = this.nodeMeshes.get(edge.target)

        if (sourceMesh && targetMesh) {
          const points = [
            sourceMesh.position.clone(),
            targetMesh.position.clone()
          ]

          const geometry = new THREE.BufferGeometry().setFromPoints(points)
          const material = new THREE.LineBasicMaterial({
            color: edge.strokeColor ? parseInt(edge.strokeColor.replace('#', ''), 16) : 0x1890ff,
            linewidth: edge.strokeWidth || 2
          })

          const line = new THREE.Line(geometry, material)
          this.scene.add(line)
          this.highlightedEdges.push(line)

          if (edge.label) {
            const midPoint = new THREE.Vector3().addVectors(sourceMesh.position, targetMesh.position).multiplyScalar(0.5)
            const canvas = document.createElement('canvas')
            const ctx = canvas.getContext('2d')
            if (ctx) {
              canvas.width = 256
              canvas.height = 64
              ctx.font = '20px system-ui, sans-serif'
              ctx.fillStyle = '#666666'
              ctx.textAlign = 'center'
              ctx.textBaseline = 'middle'
              ctx.fillText(edge.label, 128, 32)

              const texture = new THREE.CanvasTexture(canvas)
              const spriteMaterial = new THREE.SpriteMaterial({ map: texture })
              const sprite = new THREE.Sprite(spriteMaterial)
              sprite.position.copy(midPoint)
              sprite.position.z = 1
              sprite.scale.set(4, 1, 1)
              this.scene.add(sprite)
              this.edgeLabels.push(sprite)
            }
          }
        }
      }
    })

    this.nodeMeshes.forEach((mesh, nodeId) => {
      const node = nodes.find(n => n.id === nodeId)
      if (node) {
        const isSelected = this.selectedNode?.id === nodeId
        const isHovered = this.hoveredNode?.id === nodeId
        this.highlightSelectedNode(mesh, isSelected || false, isHovered || false)
      }
    })
  }

  getCanvas(): HTMLCanvasElement {
    return this.renderer.domElement
  }

  resize(width: number, height: number): void {
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(width, height)
    this.config.width = width
    this.config.height = height
  }

  addNode(node: DAGNode): void {
    this.nodes.push(node)
    this.renderNodes(this.nodes)
  }

  removeNode(nodeId: string): void {
    const mesh = this.nodeMeshes.get(nodeId)
    if (mesh) {
      this.scene.remove(mesh)
      if (mesh instanceof THREE.Mesh) {
        mesh.geometry.dispose()
        if (mesh.material instanceof THREE.Material) {
          mesh.material.dispose()
        }
      }
      this.nodeMeshes.delete(nodeId)
    }

    this.nodes = this.nodes.filter(n => n.id !== nodeId)
    this.edges = this.edges.filter(e => e.source !== nodeId && e.target !== nodeId)

    if (this.selectedNode?.id === nodeId) {
      this.selectedNode = null
    }
  }

  updateNodePosition(nodeId: string, x: number, y: number): void {
    const node = this.nodes.find(n => n.id === nodeId)
    const mesh = this.nodeMeshes.get(nodeId)

    if (node && mesh) {
      node.x = x
      node.y = y
      mesh.position.x = x
      mesh.position.y = y
    }
  }

  destroy(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId)
    }

    this.renderer.domElement.removeEventListener('mousedown', this.handleMouseDown)
    this.renderer.domElement.removeEventListener('mousemove', this.handleMouseMove)
    this.renderer.domElement.removeEventListener('mouseup', this.handleMouseUp)
    this.renderer.domElement.removeEventListener('dblclick', this.handleDoubleClick)
    this.renderer.domElement.removeEventListener('keydown', this.handleKeyDown)

    this.clear()
    this.renderer.dispose()

    if (this.controls) {
      this.controls.dispose()
    }

    this.renderer.domElement.remove()
  }
}
