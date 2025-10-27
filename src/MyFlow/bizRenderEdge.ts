import { EdgeArrowType, EdgeLinkStyle, RenderEdge } from './type'

/**
 * @description 根据业务数据构建 RenderEdge 对象样式，不变动 RenderEdge 的定位
 */
export default function bizRenderEdge(edge: RenderEdge, data: any): RenderEdge {
  const dataLinks = data?.links || []

  const defaultLinkStyle: EdgeLinkStyle = {
    color: '#8f8f8f',
    lineWidth: 2,
    showButton: true,
    buttonSize: [10, 10] as [number, number],
    showArrow: true,
    arrowType: EdgeArrowType.BLOCK,
    arrowSize: [10, 10] as [number, number],
    arrowColor: '#8f8f8f',
  }

  const colorMap: Record<string, string> = {
    // '0': '#8f8f8f',
    // '1': '#49b9ad',
  }

  const links = edge.links.map(link => {
    const dataLink = dataLinks.find((item: any) => item.source === link.source && item.target === link.target)
    if (!dataLink) {
      return { ...link, ...defaultLinkStyle }
    }

    return { ...link, ...defaultLinkStyle, color: colorMap[dataLink.link_status] }
  })
  return { ...edge, links }
}
