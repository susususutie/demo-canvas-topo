import { createMockFlow } from './mock'
import flowToString from './flowToString'

function main() {
  console.log('=== 测试简单流程图 ===')
  const simpleFlow = createMockFlow(['a', 'b', 'c'])
  console.log(flowToString(simpleFlow))
  console.log('a - b - c\n')

  console.log('=== 测试左对齐 ===')
  const leftFlow = createMockFlow(['a', [['b0'], ['b10', 'b11'], ['b20', 'b21', 'b22']], 'c'], 'left')
  console.log(flowToString(leftFlow))
  console.log('    b0')
  console.log('a - b10 - b11       - c')
  console.log('    b20 - b21 - b22\n')

  console.log('=== 测试右对齐 ===')
  const rightFlow = createMockFlow(['a', [['b0'], ['b10', 'b11'], ['b20', 'b21', 'b22']], 'c'], 'right')
  console.log(flowToString(rightFlow))
  console.log('                 b0')
  console.log('a -       b10 - b11 - c')
  console.log('    b20 - b21 - b22\n')

  console.log('=== 测试两端对齐 ===')
  const justifyFlow = createMockFlow(['a', [['b0'], ['b10', 'b11'], ['b20', 'b21', 'b22']], 'c'], 'justify')
  console.log(flowToString(justifyFlow))
  console.log('    b0')
  console.log('a - b10    -    b11 - c')
  console.log('    b20 - b21 - b22\n')

  console.log('=== 测试复杂链路 ===')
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
    'right'
  )
  console.log(flowToString(emptyFlow))
  console.log('        aa1            b1 - b2 - b3')
  console.log('start -  a2 - middle -              - end')
  console.log('         a3                 b4 - b5\n')
}

main()
