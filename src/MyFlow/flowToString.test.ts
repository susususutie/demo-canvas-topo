import { describe, it, expect } from 'vitest'
import flowToString from './flowToString'
import { createMockFlow } from './mock'

describe('flowToString', () => {
  describe('基础功能测试', () => {
    it('应该正确处理简单流程图', () => {
      const simpleFlow = createMockFlow(['a', 'b', 'c'])
      const result = flowToString(simpleFlow)
      expect(result).toBe('a - b - c')
    })

    it('应该正确处理空流程图', () => {
      const emptyFlow: any[] = []
      const result = flowToString(emptyFlow)
      expect(result).toBe('')
    })

    it('应该正确处理单个节点', () => {
      const singleNode = createMockFlow(['single'])
      const result = flowToString(singleNode)
      expect(result).toBe('single')
    })

    it('应该正确处理两个节点的简单流程', () => {
      const twoNodes = createMockFlow(['first', 'second'])
      const result = flowToString(twoNodes)
      expect(result).toBe('first - second')
    })
  })

  describe('对齐方式测试', () => {
    it('应该正确处理左对齐复杂流程图', () => {
      const leftFlow = createMockFlow(['a', [['b0'], ['b10', 'b11'], ['b20', 'b21', 'b22']], 'c'], 'left')
      const result = flowToString(leftFlow)

      expect(result).toContain(`
    b0
a - b10 - b11       - c
    b20 - b21 - b22
`)
    })

    it('应该正确处理右对齐复杂流程图', () => {
      const rightFlow = createMockFlow(['a', [['b0'], ['b10', 'b11'], ['b20', 'b21', 'b22']], 'c'], 'right')
      const result = flowToString(rightFlow)

      expect(result).toContain(`
                 b0
a -       b10 - b11 - c
    b20 - b21 - b22
`)
    })

    it('应该正确处理两端对齐复杂流程图', () => {
      const justifyFlow = createMockFlow(['a', [['b0'], ['b10', 'b11'], ['b20', 'b21', 'b22']], 'c'], 'justify')

      const result = flowToString(justifyFlow)

      expect(result).toContain(`
    b0
a - b10    -    b11 - c
    b20 - b21 - b22
`)
    })
  })

  describe('复杂结构测试', () => {
    it('应该正确处理只有 CFlow 的流程图', () => {
      const onlyCFlow = createMockFlow([[['a1', 'a2'], ['b1'], ['c1', 'c2', 'c3']]], 'left')
      const result = flowToString(onlyCFlow)
      expect(result).toContain(`
a1 - a2
b1
c1 - c2 - c3
`)
    })

    it('应该正确处理多个 CFlow 的流程图', () => {
      const multiCFlow = createMockFlow(['start', [['a1'], ['a2']], 'middle', [['b1', 'b2'], ['b3']], 'end'], 'left')
      const result = flowToString(multiCFlow)
      expect(result).toContain(`
        a1            b1 - b2
start -    - middle -         - end
        a2            b3
`)
    })
  })

  it('应该正确处理多个行数不同 CFlow 的流程图', () => {
    const multiCFlow = createMockFlow(
      ['start', [['a1'], ['a2', 'a3'], ['a4']], 'middle', [['b1', 'b2'], ['b3']], 'end'],
      'left'
    )
    const result = flowToString(multiCFlow)
    expect(result).toContain(`
        a1                 b1 - b2          
start - a2 - a3 - middle -         - end
        a4                 b3
`)
  })

  describe('特殊场景测试', () => {
    it('应该正确处理复杂的两端对齐', () => {
      const complexJustify = createMockFlow(['start', [['a'], ['b', 'c', 'd'], ['e']], 'end'], 'justify')
      const result = flowToString(complexJustify)

      expect(result).toContain(`
        a
start - b - c - d - end
        e
`)
    })

    it('应该正确处理单个节点的两端对齐', () => {
      const singleNodeJustify = createMockFlow(['start', [['a'], ['b'], ['c']], 'end'], 'justify')
      const result = flowToString(singleNodeJustify)

      expect(result).toContain(`
        a
start - b  - end
        c
`)
    })

    it('应该正确处理宽度不同的节点', () => {
      const longNames = createMockFlow(
        ['verylongname1', [['short'], ['verylongname2', 'medium']], 'verylongname3'],
        'left'
      )
      const result = flowToString(longNames)

      expect(result).toContain(`
                short
verylongname1 -                        - verylongname3
                verylongname2 - medium 
`)
    })

    it('应该正确处理两端对齐的边界情况', () => {
      const edgeJustify = createMockFlow(['start', [['a', 'b'], ['c']], 'end'], 'justify')
      const result = flowToString(edgeJustify)

      expect(result).toContain(`
        a - b
start -       - end
        c
`)
    })
  })
})
