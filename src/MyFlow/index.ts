import { createMockFlow } from './mock'
import flowToString from './flowToString'
import computeFlowLayout from './computeFlowLayout'

import computeEdgeLayout from './computeEdgeLayout'
import renderEdgeCanvas from './renderEdgeCanvas'
import renderNodeCanvas from './renderNodeCanvas'
import { EdgeLayout, FlowLayout } from './type'
import renderHtmlStr from './renderHtmlStr'
import renderEdgeHtmlStr from './renderEdgeHtmlStr'

function main(renderType: string) {
  const mockFlow = createMockFlow(
    [
      {
        id: 'start',
        shape: 'type1',
        width: 48,
        height: 48,
        marginTop: 48,
        marginRight: 200,
        marginBottom: 48,
        marginLeft: 200,
      },
      'second',
      'third',
      [['a1'], ['a2'], ['a3']],
      'middle',
      [
        ['b1', 'b2', 'b3'],
        ['b4', 'b5'],
      ],
      'last',
      {
        id: 'end',
        shape: 'type1',
        width: 48,
        height: 48,
        marginTop: 48,
        marginRight: 200,
        marginBottom: 48,
        marginLeft: 200,
      },
    ],
    'left'
  )
  console.log(flowToString(mockFlow))

  const flowLayout = computeFlowLayout(mockFlow)
  console.log(flowLayout)

  const edgeLayout = computeEdgeLayout(flowLayout)
  console.log(edgeLayout)

  if (renderType === 'html') {
    renderHtml(flowLayout, edgeLayout)
  } else {
    renderCanvas(flowLayout, edgeLayout)
  }
}

function renderCanvas(flowLayout: FlowLayout, edgeLayout: EdgeLayout) {
  const app = document.getElementById('root')!
  const canvas = document.createElement('canvas')
  canvas.width = flowLayout.width
  canvas.height = flowLayout.height
  const context = canvas.getContext('2d')!
  app.appendChild(canvas)

  renderNodeCanvas(context, flowLayout)
  renderEdgeCanvas(context, edgeLayout)
}

function renderHtml(flowLayout: FlowLayout, edgeLayout: EdgeLayout) {
  const app = document.getElementById('root')!

  const htmlStr = renderHtmlStr(flowLayout)
  const edgeHtmlStr = renderEdgeHtmlStr(edgeLayout, { width: flowLayout.width, height: flowLayout.height })
  app.innerHTML = `<div style="position:relative;">${htmlStr} ${edgeHtmlStr}</div>`
}

main('canvas')
