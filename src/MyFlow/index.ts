import { createMockFlow } from './mock'
import flowToString from './flowToString'
import computeFlowLayout from './computeFlowLayout'
import renderHtmlStr from './renderHtmlStr'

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
      [['aa1'], ['a2'], ['a3']],
      'middle',
      [
        ['b1', 'b2', 'b3'],
        ['b4', 'b5'],
      ],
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

  const htmlStr = renderHtmlStr(flowLayout)
  document.getElementById('root')!.innerHTML = htmlStr
}

main()
