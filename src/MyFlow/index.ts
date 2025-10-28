import flowToString from './flowToString.ts'
import buildMockDiagram from './buildMockDiagram.ts'
import renderCanvas from './renderCanvas/index.ts'
import renderHtml from './renderHtml/index.ts'
import renderKonva from './renderKonva/index.ts'
import { Flow } from './type'

function main(renderType: 'html' | 'canvas' | 'konva') {
  const mockFlow: Flow = [
    'start',
    'second',
    'third',
    [['a1', 'a2'], ['a3']],
    'middle',
    [
      ['b1', 'b2', 'b3'],
      ['b4', 'b5'],
    ],
    'last',
    'end',
  ]
  console.log(flowToString(mockFlow))

  const diagram = buildMockDiagram(mockFlow, 'left')
  // const diagram = buildDiagram(mockFlow, {})
  console.log(diagram)

  const app = document.getElementById('root')! as HTMLDivElement
  if (renderType === 'html') {
    const htmlStr = renderHtml(diagram)
    app.innerHTML = htmlStr
  } else if (renderType === 'canvas') {
    const canvas = document.createElement('canvas')
    canvas.width = diagram.width
    canvas.height = diagram.height
    const context = canvas.getContext('2d')!
    app.appendChild(canvas)
    renderCanvas(context, diagram)
  } else if (renderType === 'konva') {
    renderKonva(app, diagram)
  }
}

main('konva')
