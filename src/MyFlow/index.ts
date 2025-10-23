import { createMockFlow } from './mock'
import flowToString from './flowToString'

function main() {
  const emptyFlow = createMockFlow(
    [
      'start',
      [['aa1'], ['a2'], ['a3']],
      'middle',
      [
        ['b1', 'b2', 'b3'],
        ['b4', 'b5'],
      ],
      'end',
    ],
    'left'
  )
  console.log(flowToString(emptyFlow))
}

main()
