import { FlowLayout, isCFlowLayout, isFlowNodeLayout } from './type'

function drawNode(node: { id: string; width: number; height: number; top: number; left: number }) {
  const position = `width:${node.width}px;height:${node.height}px;left:${node.left}px;top:${node.top}px;`
  return `<div
  onclick="console.log('click node ${node.id}')"
  style="position:absolute;${position}background-color:#0000000f;display:flex;align-items:center;justify-content:center;cursor:pointer;">
    ${node.id}
  </div>`
}

/**
 * 将 FlowLayout 渲染成 html 字符串
 */
export default function renderHtmlStr(flowLayout: FlowLayout): string {
  const htmlStrList: string[] = []

  flowLayout.nodes.forEach(flowNode => {
    if (isFlowNodeLayout(flowNode)) {
      htmlStrList.push(drawNode(flowNode))
    }
    if (isCFlowLayout(flowNode)) {
      htmlStrList.push(`
        <div style="position:absolute;width:${flowNode.width}px;height:${flowNode.height}px;left:${flowNode.left}px;top:${flowNode.top}px;">
          ${
            // sFlows
            flowNode.sFlows
              .map(
                sFlow => `
                  <div style="position:absolute;width:${sFlow.width}px;height:${sFlow.height}px;left:${sFlow.left}px;top:${sFlow.top}px;">
                    ${sFlow.nodes.map(node => drawNode(node)).join('')}
                  </div>`
              )
              .join('')
          }
        </div>`)
    }
  })

  const result = `
  <div style="position:relative;background-color:#f0f8ff52;width:${flowLayout.width}px;height:${flowLayout.height}px;">
  ${htmlStrList.join('')}
  </div>
  `

  return result
}
