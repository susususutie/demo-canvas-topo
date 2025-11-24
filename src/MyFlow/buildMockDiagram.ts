import buildDiagram from './buildDiagram.ts'
import { Diagram, Flow } from './type'

/**
 * 通过形如 ['a', 'b', 'c'] 或 ['a', [['b', 'c'], 'd'], 'e'] 这样的数组，创建一个 Diagram 对象
 */
export default function buildMockDiagram(flow: Flow, align: 'left' | 'right' | 'justify' = 'left'): Diagram {
  const mockData = createMockData(flow)
  const diagram = buildDiagram(flow, mockData, align)

  return diagram
}

function createMockData(flow: Flow): any {
  const nodesData = []

  for (let index = 0; index < flow.length; index++) {
    const item = flow[index]

    if (index === 0 && typeof item === 'string' && item === 'start') {
      nodesData.push({
        nodeid: item,
        type: 'v_start',
        name: '开始',
      })
      continue
    }
    if (index === flow.length - 1 && typeof item === 'string' && item === 'end') {
      nodesData.push({
        nodeid: item,
        type: 'v_end',
        name: '结束',
      })
      continue
    }

    const types = ['r_vcenter', 'r_p_paused', 'r_p_waitting', 'r_p_net_check', 'r_db_dm', 'r_general']
    if (typeof item === 'string') {
      const type = types[Math.floor(Math.random() * types.length)]
      nodesData.push({
        nodeid: item,
        type,
        name: item,
        node_status: 0,
        image: 'https://dummyimage.com/200x200/ffffff/cf50cf.png&text=' + item,
      })
    } else if (Array.isArray(item)) {
      item.forEach(row =>
        row.forEach(node => {
          const type = types[Math.floor(Math.random() * types.length)]
          nodesData.push({
            nodeid: node,
            type,
            name: node,
            node_status: 0,
            image: 'https://dummyimage.com/200x200/ffffff/cf50cf.png&text=' + node,
          })
        })
      )
    }
  }

  return { nodes: nodesData }
}
