import { RenderNode } from './type'

/**
 * 将业务数据转换为渲染节点, 根据节点类型和数据计算节点宽度和高度, 定位会在后续的布局算法中计算
 */
export default function bizToRenderNode(id: string, data: any): RenderNode {
  const dataType = data?.nodes?.find((node: any) => node.nodeid === id)?.type
  let shape: RenderNode['shape']
  let width = 72
  let height = 72
  if (dataType === 'v_start' || dataType === 'v_end') {
    shape = 'type3'
    width = 48
    height = 48
  } else {
    shape = 'type1'
  }

  return {
    type: 'node',
    id,
    shape,
    left: 0,
    top: 0,
    width,
    height,
    marginTop: 48,
    marginRight: 200,
    marginBottom: 48,
    marginLeft: 200,
  }
}
