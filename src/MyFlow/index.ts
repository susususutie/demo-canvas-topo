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
        width: 80,
        height: 80,
        marginTop: 60,
        marginRight: 60,
        marginBottom: 60,
        marginLeft: 60,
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
        width: 80,
        height: 80,
        marginTop: 60,
        marginRight: 60,
        marginBottom: 60,
        marginLeft: 60,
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
