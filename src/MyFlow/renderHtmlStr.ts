import { FlowLayout, isCFlowLayout, isFlowNodeLayout } from './type'

/**
 * 将 FlowLayout 渲染成 html 字符串
 */
export default function renderHtmlStr(flowLayout: FlowLayout): string {
  const htmlStrList: string[] = []

  flowLayout.nodes.forEach(flowNode => {
    if (isFlowNodeLayout(flowNode)) {
      htmlStrList.push(`
        <div style="position:absolute;background-color:#0000000f;width:${flowNode.width}px;height:${flowNode.height}px;left:${flowNode.left}px;top:${flowNode.top}px;">
          ${flowNode.id}<br />
          top:${flowNode.top};left:${flowNode.left};<br />
          ${flowNode.width}x${flowNode.height}<br />
          <div style="position:absolute;border:1px solid #0000001f;top:-${flowNode.marginTop}px;left:-${flowNode.marginLeft}px;bottom:-${flowNode.marginBottom}px;right:-${flowNode.marginRight}px;"></div>
        </div>`)
    }
    if (isCFlowLayout(flowNode)) {
      htmlStrList.push(`
        <div style="position:absolute;background-color:#0000000f;width:${flowNode.width}px;height:${flowNode.height}px;left:${flowNode.left}px;top:${flowNode.top}px;">
          ${
            // sFlows
            flowNode.sFlows
              .map(
                sFlow => `
                  <div style="position:absolute;width:${sFlow.width}px;height:${sFlow.height}px;left:${sFlow.left}px;top:${sFlow.top}px;">

                    <div style="position:absolute;border:1px solid #00000000;top:-${sFlow.marginTop}px;left:-${sFlow.marginLeft}px;bottom:-${sFlow.marginBottom}px;right:-${sFlow.marginRight}px;"></div>

                  ${sFlow.nodes
                    .map(
                      node => `
                      <div style="position:absolute;background-color:#0000000f;width:${node.width}px;height:${node.height}px;left:${node.left}px;top:${node.top}px;">
                        ${node.id}<br />
                        top:${node.top};left:${node.left};<br />
                        ${node.width}x${node.height}<br />

                      </div>
                      `
                    )
                    .join('')}
                  </div>`
              )
              .join('')
          }
                    <div style="position:absolute;border:1px solid #00000000;top:-${flowNode.marginTop}px;left:-${flowNode.marginLeft}px;bottom:-${flowNode.marginBottom}px;right:-${flowNode.marginRight}px;"></div>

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
