import { createMockFlow } from './mock'
import flowToString from './flowToString'
import computeFlowLayout from './computeFlowLayout'
import renderHtmlStr from './renderHtmlStr'
import computeEdgeLayout from './computeEdgeLayout'
import renderEdgeHtmlStr from './renderEdgeHtmlStr'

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

  const htmlStr = renderHtmlStr(flowLayout)
  const edgeHtmlStr = renderEdgeHtmlStr(edgeLayout, { width: flowLayout.width, height: flowLayout.height })
  document.getElementById('root')!.innerHTML = `<div style="position:relative;">${htmlStr} ${edgeHtmlStr}</div>`
}

main()
