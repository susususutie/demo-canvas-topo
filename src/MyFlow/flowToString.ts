import { Flow } from './type'

/**
 * 
  示例：
  针对 ['start', [['a1'], ['a2']], 'middle', [['b1', 'b2'], ['b3']], 'end'] 左对齐的链路
  1. 分析结构，找出所有CFlow并计算最大行数 maxSFlowRows = 2, displayRows = 3, middleRowIndex = 1
  2. 构建二维数组 rows = [[], [], []]，每行数据为 string 或 number, string 为要打印的节点名称，number 表示需要渲染多少个空格， '-' 表示连接符
  3. 依次遍历流程图节点
    3.1 ’start‘, 填充中间行，并给其余行增加相同宽度的空格，rows:
      [
        [5],
        ['start'],
        [5],
      ]
    再添加连接符，rows:
      [
        [8],
        ['start', 1, '-', 1],
        [8],
      ]
    3.2 [['a1'], ['a2']], 填充对应行，并给中间行增加相同宽度的空格，rows:
      [
        [8, 'a1'],
        ['start', 1, '-', 3],
        [8, 'a2'],
      ]
      添加连接符和空行
      [
        [8, 'a1', 3],
        ['start', 1, '-', 4， '-', 1],
        [8, 'a2', 3],
      ]
    3.3 依次类推，最终得到 
      [
        [8, 'a1', 12, 'b1', 1,'-', 1, 'b2'],
        ['start', 1,'-', 4, '-', 'middle', 1,'-', 9, '-', 1, 'end'],
        [8, 'a1', 12, 'b3'],
      ]
  4. 渲染每一行（直接使用已计算好的内容）
          a1            b1 - b2
  start -    - middle -         - end
          a2            b3
 */
export default function flowToString(
  flow: Flow,
  config?: {
    align?: 'left' | 'right' | 'justify'
    debug?: boolean
    // 是否显示连线上的按钮
    showButton?: boolean
  }
): string {
  const { align = 'left', debug = false, showButton = false } = config ?? {}

  // 节点连接符，showButton为true时，显示按钮，否则显示连线
  const joinSymbol = showButton ? ' -+-> ' : ' -> '

  if (!flow || flow.length === 0) return ''

  // 1. 分析结构，找出所有RenderGroup并计算最大行数
  const cFlowElements = flow.filter(node => Array.isArray(node))
  if (cFlowElements.length === 0) {
    return flow.join(joinSymbol)
  }

  // 计算最大SFlow行数
  const maxSFlowRows = Math.max(...cFlowElements.map(c => c.length))

  // 2. 计算显示行数（确保为奇数以便垂直居中）
  const displayRows = maxSFlowRows % 2 === 1 ? maxSFlowRows : maxSFlowRows + 1
  const middleRowIndex = Math.floor(displayRows / 2)

  // 3. 构建二维数组，每行记录该行的元素信息
  const rows: Array<Array<string | number>> = []
  for (let i = 0; i < displayRows; i++) {
    rows.push([])
  }

  // 4. 先计算每个元素的最大宽度
  const elementWidths: number[] = []
  for (let i = 0; i < flow.length; i++) {
    const element = flow[i]
    let maxWidth = 0

    if (typeof element === 'string') {
      maxWidth = element.length
    } else if (Array.isArray(element)) {
      // 计算CFlow中所有SFlow的最大宽度
      element.forEach(row => {
        const lineContent = row.join(joinSymbol)
        maxWidth = Math.max(maxWidth, lineContent.length)
      })
    }

    elementWidths.push(maxWidth)
  }

  // 5. 依次遍历流程图节点，填充二维数组
  for (let i = 0; i < flow.length; i++) {
    const element = flow[i]
    const elementWidth = elementWidths[i]
    const isLast = i === flow.length - 1

    if (typeof element === 'string') {
      // 单节点：填充中间行，并给其余行增加相同宽度的空格
      for (let row = 0; row < displayRows; row++) {
        if (row === middleRowIndex) {
          rows[row].push(element)
        } else {
          rows[row].push(elementWidth)
        }
      }

      // 添加连接符（如果不是最后一个元素）
      if (!isLast) {
        for (let row = 0; row < displayRows; row++) {
          if (row === middleRowIndex) {
            rows[row].push(joinSymbol)
          } else {
            rows[row].push(joinSymbol.length)
          }
        }
      }

      continue
    }
    if (Array.isArray(element)) {
      // CFlow：填充对应行，并给其他行增加相同宽度的空格
      const sFlowRows = element.length
      const startRow = middleRowIndex - Math.floor(sFlowRows / 2)
      const sFlowIndexList = element.map((_, sFlowIndex) => {
        let targetRow = startRow + sFlowIndex
        if (sFlowRows % 2 === 0 && targetRow >= middleRowIndex) {
          targetRow += 1
        }
        return targetRow
      })

      // 遍历所有行，有些需要填充空格，有些需要填充CFlow内容
      let sFlowIndex = 0
      for (let rowIndex = 0; rowIndex < displayRows; rowIndex++) {
        // 判断该行是否有CFlow内容
        if (!sFlowIndexList.includes(rowIndex)) {
          rows[rowIndex].push(elementWidth)
          continue
        }
        const sFlow = element[sFlowIndex]
        sFlowIndex += 1
        const lineContent = sFlow.join(joinSymbol)

        // 根据对齐方式计算最终内容
        let finalContent = lineContent
        if (align === 'right') {
          finalContent = lineContent.padStart(elementWidth)
        } else if (align === 'justify' && lineContent.includes(joinSymbol)) {
          finalContent = justifyLine(lineContent, elementWidth, joinSymbol)
        } else {
          // 左对齐，默认
          finalContent = lineContent.padEnd(elementWidth)
        }

        rows[rowIndex].push(finalContent)
      }

      // 添加连接符（如果不是最后一个元素）
      if (!isLast) {
        for (let row = 0; row < displayRows; row++) {
          if (row === middleRowIndex) {
            rows[row].push(joinSymbol)
          } else {
            rows[row].push(joinSymbol.length)
          }
        }
      }
    }
  }

  // 6. 渲染每一行
  const resultLines: string[] = []
  for (let row = 0; row < displayRows; row++) {
    let lineContent = ''
    for (const item of rows[row]) {
      if (typeof item === 'string') {
        lineContent += item
      } else if (typeof item === 'number') {
        lineContent += ' '.repeat(item)
      }
    }
    resultLines.push(lineContent)
  }

  return resultLines.join('\n')
}

function justifyLine(line: string, targetWidth: number, joinSymbol: string): string {
  const parts = line.split(joinSymbol)
  if (parts.length <= 1) return line

  // 计算总字符长度（不包括连接符）
  const totalChars = parts.reduce((sum, part) => sum + part.length, 0)

  // 计算需要分配的总空格数
  const totalSpaces = targetWidth - totalChars - (parts.length - 1) * joinSymbol.length

  if (totalSpaces <= 0) {
    return line
  }

  const gaps = parts.length - 1
  const baseSpaces = Math.floor(totalSpaces / gaps)
  const extraSpaces = totalSpaces % gaps

  let result = parts[0]
  for (let i = 1; i < parts.length; i++) {
    const extraSpace = i <= extraSpaces ? 1 : 0
    const totalGapSpaces = baseSpaces + extraSpace

    // 在 joinSymbol 前后分配额外空格
    const spacesBefore = Math.floor(totalGapSpaces / 2)
    const spacesAfter = totalGapSpaces - spacesBefore

    result += ' '.repeat(spacesBefore) + joinSymbol + ' '.repeat(spacesAfter) + parts[i]
  }

  return result
}
