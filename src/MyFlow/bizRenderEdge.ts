import { EdgeLinkStyle, RenderEdge } from './type'

/**
 * @description 根据业务数据构建 RenderEdge 对象样式，不变动 RenderEdge 的定位
 */
export default function bizRenderEdge(edge: RenderEdge, data: any): RenderEdge {
  const dataLinks = data?.links || []

  const defaultLinkStyle: EdgeLinkStyle = {
    color: '#8f8f8f',
    lineWidth: 2,
    showButton: true,
    showArrow: true,
  }

  const colorMap: Record<string, string> = {
    '0': '#49b9ad',
    '1': '#8f8f8f',
  }

  const links = edge.links.map(link => {
    const dataLink = dataLinks.find((item: any) => item.source === link.source && item.target === link.target) ?? {
      link_status: [0, 1][Math.floor(Math.random() * 2)],
    }
    if (!dataLink) {
      return { ...link, ...defaultLinkStyle }
    }

    const color = colorMap[dataLink.link_status]
    return { ...link, ...defaultLinkStyle, color }
  })
  return { ...edge, links }
}
