import { createMockFlow } from './mock'
import flowToString from './flowToString'
import computeFlowLayout from './computeFlowLayout'

import computeEdgeLayout from './computeEdgeLayout'
import renderEdgeCanvas from './renderEdgeCanvas'
import renderNodeCanvas from './renderNodeCanvas'

function main() {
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

  const htmlStr = '' // renderHtmlStr(flowLayout)
  const edgeHtmlStr = '' // renderEdgeHtmlStr(edgeLayout, { width: flowLayout.width, height: flowLayout.height })

  document.getElementById('root')!.innerHTML =
    `<div style="position:relative;">${htmlStr} ${edgeHtmlStr} <div style="position:absolute;top:0;left:0;width:${flowLayout.width}px;height:${flowLayout.height}px;pointer-events:none;" class="canvas"></div></div>`

  const canvasWrapper = document.querySelector('.canvas')!
  const canvas = document.createElement('canvas')
  canvas.width = flowLayout.width
  canvas.height = flowLayout.height
  const context = canvas.getContext('2d')!
  canvasWrapper.appendChild(canvas)

  renderEdgeCanvas(context, edgeLayout)
  renderNodeCanvas(context, flowLayout)
}

main()
