import { RenderNode, RenderNodeBase, RenderNodeDouble } from './type'
import imgVeeamBlue from '../assets/veeam_blue.png'

/**
 * 将业务数据转换为渲染节点, 根据节点类型和数据计算节点宽度和高度, 定位会在后续的布局算法中计算
 */
export default function bizToRenderNode(id: string, data: any): RenderNode {
  const nodeData = data?.nodes?.find((node: any) => node.nodeid === id)

  const renderNodeBase: RenderNodeBase = {
    id: '',
    width: 0,
    height: 0,
    left: 0,
    top: 0,
    marginTop: 48,
    marginRight: 200,
    marginBottom: 48,
    marginLeft: 200,
  }

  if (nodeData?.type === 'v_start' || nodeData?.type === 'v_end') {
    const label = nodeData?.type === 'v_start' ? '开始' : '结束'
    return {
      ...renderNodeBase,
      id,
      type: 'node-circle',
      width: 48,
      height: 48,
      //
      label,
      labelColor: '#49b9ad',
      labelFontSize: 14,
      labelFontFamily: 'PingFang SC',
      //
      backgroundColor: '#fff',
      borderColor: '#f0f1f5',
      borderWidth: 2,
    }
  }

  if (id.includes('2')) {
    return {
      ...renderNodeBase,
      id,
      type: 'node-double',
      width: 132,
      height: 72,
      //
      backgroundColor: '#e5f1ff',
      borderRadius: 4,
      //
      label: '连接网络',
      labelHeight: 20,
      labelColor: '#fff',
      labelBgColor: '#49b9ad',
      labelFontSize: 14,
      labelFontFamily: 'PingFang SC',
      //
      image: [nodeData?.image || imgVeeamBlue, nodeData?.image || imgVeeamBlue],
      imageWidth: 48,
      imageHeight: 48,
      //
      bottomText: [
        nodeData?.name?.repeat(Math.floor(Math.random() * 10) + 1) || '',
        nodeData?.name?.repeat(Math.floor(Math.random() * 10) + 1) || '',
      ],
      bottomTextMarginTop: 4,
      bottomTextColor: '#38415c',
      bottomTextFontSize: 12,
      bottomTextFontFamily: 'PingFang SC',
      bottomTextHeight: 18,
    } as RenderNodeDouble
  }

  return {
    ...renderNodeBase,
    id,
    type: 'node-rect',
    width: 72,
    height: 72,
    //
    backgroundColor: '#e5f1ff',
    borderRadius: 4,
    //
    label: '连接网络',
    labelHeight: 20,
    labelColor: '#fff',
    labelBgColor: '#49b9ad',
    labelFontSize: 14,
    labelFontFamily: 'PingFang SC',
    //
    image: nodeData?.image || imgVeeamBlue,
    imageWidth: 48,
    imageHeight: 48,
    //
    bottomText: nodeData?.name?.repeat(Math.floor(Math.random() * 10) + 1) || '',
    bottomTextMarginTop: 4,
    bottomTextColor: '#38415c',
    bottomTextFontSize: 12,
    bottomTextFontFamily: 'PingFang SC',
    bottomTextHeight: 18,
  }
}
