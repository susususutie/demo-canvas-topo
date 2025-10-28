import Konva from 'konva'
import { Diagram } from '../type'
// import renderEdge from './renderEdge'
import renderNode from './renderNode'

export default function renderKonva(app: HTMLDivElement, diagram: Diagram) {
  const stage = new Konva.Stage({
    container: app,
    width: diagram.width,
    height: diagram.height,
  })
  const layer = new Konva.Layer()
  stage.add(layer)
  renderNode(layer, diagram)
  // renderEdge(layer, diagram)
}
