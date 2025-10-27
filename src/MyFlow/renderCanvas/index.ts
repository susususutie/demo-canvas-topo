import { Diagram } from '../type'
import renderNode from './renderNode.ts'
import renderEdge from './renderEdge.ts'

export default async function renderCanvas(context: CanvasRenderingContext2D, diagram: Diagram) {
  await renderNode(context, diagram)
  if (diagram.edges && diagram.edges.length > 0) {
    renderEdge(context, diagram.edges)
  }
}
