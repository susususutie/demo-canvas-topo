import {
  Diagram,
  isRenderGroup,
  isRenderNode,
  RenderNode,
  RenderNodeCircle,
  RenderNodeRect,
  RenderNodeDouble,
} from '../type'
import Konva from 'konva'

export default function renderNode(layer: Konva.Layer, diagram: Diagram) {
  diagram.nodes.forEach(node => {
    if (isRenderNode(node)) {
      const nodeGroup = createNodeGroup(node)
      layer.add(nodeGroup)
    }
    if (isRenderGroup(node)) {
      node.rows.forEach(row => {
        row.nodes.forEach(item => {
          const nodeGroup = createNodeGroup({
            ...item,
            left: node.left + row.left + item.left,
            top: node.top + row.top + item.top,
          })
          layer.add(nodeGroup)
        })
      })
    }
  })
}

function createNodeGroup(node: RenderNode) {
  switch (node.type) {
    case 'node-circle': {
      return createNodeCircle(node)
    }
    case 'node-rect': {
      return createNodeRect(node)
    }
    case 'node-double': {
      return createNodeDouble(node)
    }
  }
}

function createNodeCircle(node: RenderNodeCircle) {
  const group = new Konva.Group({ x: node.left, y: node.top })
  const circle = new Konva.Circle({
    x: node.width / 2,
    y: node.height / 2,
    radius: node.width / 2,
    fill: node.backgroundColor ?? '#fff',
    stroke: node.borderColor ?? '#f0f1f5',
    strokeWidth: node.borderWidth ?? 2,
  })
  const labelText = new Konva.Text({
    text: node.label,
    fontSize: node.labelFontSize ?? 14,
    fontFamily: node.labelFontFamily ?? 'PingFang SC',
    fill: node.labelColor ?? '#49b9ad',
    align: 'center',
    verticalAlign: 'middle',
    width: node.width,
    height: node.height,
    x: 0,
    y: 0,
    ellipsis: true,
    lineHeight: 20 / 14,
  })
  group.add(circle)
  group.add(labelText)
  return group
}

function createNodeRect(node: RenderNodeRect) {
  const group = new Konva.Group({ x: node.left, y: node.top })
  const rect = new Konva.Rect({
    width: node.width,
    height: node.height,
    fill: node.backgroundColor ?? '#e5f1ff',
    cornerRadius: node.borderRadius ?? 4,
  })
  // image
  let image: Konva.Image | undefined
  if (node.image) {
    const imageObj = new Image()
    imageObj.src = node.image
    const width = node.imageWidth ?? 56
    const height = node.imageHeight ?? 56
    const x = (node.width - width) / 2
    const y = (node.height - height) / 2
    image = new Konva.Image({
      image: imageObj,
      width,
      height,
      cornerRadius: node.borderRadius ?? 4,
      x,
      y,
    })
  }
  const labelBg = new Konva.Rect({
    x: 0,
    y: node.height - (node.labelHeight ?? 20),
    width: node.width,
    height: node.labelHeight ?? 20,
    fill: node.labelBgColor ?? '#49b9ad',
    cornerRadius: [0, 0, node.borderRadius ?? 4, node.borderRadius ?? 4],
  })
  const labelText = new Konva.Text({
    text: node.label || '',
    fontSize: node.labelFontSize ?? 14,
    fontFamily: node.labelFontFamily ?? 'PingFang SC',
    fill: node.labelColor ?? '#fff',
    align: 'center',
    verticalAlign: 'middle',
    width: node.width,
    height: node.labelHeight ?? 20,
    x: 0,
    y: node.height - (node.labelHeight ?? 20),
    ellipsis: true,
    lineHeight: 20 / 14,
  })
  const labelBottom = new Konva.Text({
    text: node.bottomText || '',
    fontSize: node.bottomTextFontSize ?? 12,
    fontFamily: node.bottomTextFontFamily ?? 'PingFang SC',
    fill: node.bottomTextColor ?? '#38415c',
    align: 'center',
    verticalAlign: 'middle',
    width: node.width * 2,
    height: node.bottomTextHeight ?? 20, // 两行展示时，高度为 40
    x: -node.width / 2,
    y: node.height + (node.bottomTextMarginTop ?? 4),
    ellipsis: true,
    lineHeight: (node.bottomTextHeight ?? 20) / (node.bottomTextFontSize ?? 12),
  })
  const deleteIcon = new Konva.Shape({
    x: node.width,
    y: 0,
    fill: '#afb5c7', // #ff4d4f
    activeFill: '#ff4d4f',
    radius: 8,
    sceneFunc: function (context, shape) {
      const r = shape.getAttr('radius')

      context.beginPath()
      context.arc(0, 0, r, 0, Math.PI * 2)
      context.closePath()
      context.fillStyle = shape.getAttr('fill')
      context.fill()

      context.beginPath()
      context.moveTo(-r / 3, -r / 3)
      context.lineTo(r / 3, r / 3)
      context.moveTo(r / 3, -r / 3)
      context.lineTo(-r / 3, r / 3)
      context.strokeStyle = '#fff'
      context.lineWidth = 2
      context.lineCap = 'round'
      context.stroke()
    },
    hitFunc: function (context, shape) {
      const radius = shape.getAttr('radius')
      context.beginPath()
      context.arc(0, 0, radius, 0, Math.PI * 2)
      context.closePath()
      context.fillStyle = shape.getAttr('fill')
      context.fill()
      context.fillStrokeShape(shape)
    },
  })

  group.add(rect)
  if (image) {
    group.add(image)
  }
  group.add(labelBg)
  group.add(labelText)
  group.add(deleteIcon)
  group.add(labelBottom)

  deleteIcon.on('mouseover', ev => {
    const activeFill = ev.target.getAttr('activeFill') as string
    ev.target.setAttr('_defaultFill', ev.target.getAttr('fill'))
    ev.target.setAttr('fill', activeFill)
    ev.target.getStage()!.container().style.cursor = 'pointer'
  })
  deleteIcon.on('mouseout', ev => {
    const defaultFill = ev.target.getAttr('_defaultFill')
    ev.target.setAttr('fill', defaultFill)
    ev.target.getStage()!.container().style.cursor = 'default'
  })
  labelText.on('mouseover', ev => {
    ev.target.getStage()!.container().style.cursor = 'pointer'
  })
  labelText.on('mouseout', ev => {
    ev.target.getStage()!.container().style.cursor = 'default'
  })
  labelBottom.on('mouseover', ev => {
    ev.target.getStage()!.container().style.cursor = 'pointer'
  })
  labelBottom.on('mouseout', ev => {
    ev.target.getStage()!.container().style.cursor = 'default'
  })

  return group
}

function createNodeDouble(node: RenderNodeDouble) {
  const group = new Konva.Group({ x: node.left, y: node.top })
  const rect = new Konva.Rect({
    width: node.width,
    height: node.height,
    fill: node.backgroundColor ?? '#e5f1ff',
    cornerRadius: node.borderRadius ?? 4,
  })
  // image
  let image: Konva.Image[] | undefined
  if (node.image) {
    const width = node.imageWidth ?? 56
    const height = node.imageHeight ?? 56
    const blankWidth = node.width - width * 2
    const imgGap = blankWidth / 3
    const y = (node.height - height) / 2

    const leftImgObj = new Image()
    leftImgObj.src = node.image[0]
    const rightImgObj = new Image()
    rightImgObj.src = node.image[1]
    image = [
      new Konva.Image({
        image: leftImgObj,
        width,
        height,
        cornerRadius: node.borderRadius ?? 4,
        x: node.width / 2 - width - imgGap / 2,
        y,
      }),
      new Konva.Image({
        image: rightImgObj,
        width,
        height,
        cornerRadius: node.borderRadius ?? 4,
        x: node.width / 2 + imgGap / 2,
        y,
      }),
    ]
  }
  const labelBg = new Konva.Rect({
    x: 0,
    y: node.height - (node.labelHeight ?? 20),
    width: node.width,
    height: node.labelHeight ?? 20,
    fill: node.labelBgColor ?? '#49b9ad',
    cornerRadius: [0, 0, node.borderRadius ?? 4, node.borderRadius ?? 4],
  })
  const labelText = new Konva.Text({
    text: node.label || '',
    fontSize: node.labelFontSize ?? 14,
    fontFamily: node.labelFontFamily ?? 'PingFang SC',
    fill: node.labelColor ?? '#fff',
    align: 'center',
    verticalAlign: 'middle',
    width: node.width,
    height: node.labelHeight ?? 20,
    x: 0,
    y: node.height - (node.labelHeight ?? 20),
    ellipsis: true,
    lineHeight: 20 / 14,
  })
  const labelBottom = new Konva.Text({
    text: node.bottomText[0] || '',
    fontSize: node.bottomTextFontSize ?? 12,
    fontFamily: node.bottomTextFontFamily ?? 'PingFang SC',
    fill: node.bottomTextColor ?? '#38415c',
    align: 'center',
    verticalAlign: 'middle',
    width: node.width * 2,
    height: node.bottomTextHeight ?? 20, // 两行展示时，高度为 40
    x: -node.width / 2,
    y: node.height + (node.bottomTextMarginTop ?? 4),
    ellipsis: true,
    lineHeight: (node.bottomTextHeight ?? 20) / (node.bottomTextFontSize ?? 12),
  })
  const deleteIcon = new Konva.Shape({
    x: node.width,
    y: 0,
    fill: '#afb5c7', // #ff4d4f
    activeFill: '#ff4d4f',
    radius: 8,
    sceneFunc: function (context, shape) {
      const r = shape.getAttr('radius')

      context.beginPath()
      context.arc(0, 0, r, 0, Math.PI * 2)
      context.closePath()
      context.fillStyle = shape.getAttr('fill')
      context.fill()

      context.beginPath()
      context.moveTo(-r / 3, -r / 3)
      context.lineTo(r / 3, r / 3)
      context.moveTo(r / 3, -r / 3)
      context.lineTo(-r / 3, r / 3)
      context.strokeStyle = '#fff'
      context.lineWidth = 2
      context.lineCap = 'round'
      context.stroke()
    },
    hitFunc: function (context, shape) {
      const radius = shape.getAttr('radius')
      context.beginPath()
      context.arc(0, 0, radius, 0, Math.PI * 2)
      context.closePath()
      context.fillStyle = shape.getAttr('fill')
      context.fill()
      context.fillStrokeShape(shape)
    },
  })

  group.add(rect)
  if (image) {
    image.forEach(img => group.add(img))
  }
  group.add(labelBg)
  group.add(labelText)
  group.add(deleteIcon)
  group.add(labelBottom)

  deleteIcon.on('mouseover', ev => {
    const activeFill = ev.target.getAttr('activeFill') as string
    ev.target.setAttr('_defaultFill', ev.target.getAttr('fill'))
    ev.target.setAttr('fill', activeFill)
    ev.target.getStage()!.container().style.cursor = 'pointer'
  })
  deleteIcon.on('mouseout', ev => {
    const defaultFill = ev.target.getAttr('_defaultFill')
    ev.target.setAttr('fill', defaultFill)
    ev.target.getStage()!.container().style.cursor = 'default'
  })
  labelText.on('mouseover', ev => {
    ev.target.getStage()!.container().style.cursor = 'pointer'
  })
  labelText.on('mouseout', ev => {
    ev.target.getStage()!.container().style.cursor = 'default'
  })
  labelBottom.on('mouseover', ev => {
    ev.target.getStage()!.container().style.cursor = 'pointer'
  })
  labelBottom.on('mouseout', ev => {
    ev.target.getStage()!.container().style.cursor = 'default'
  })

  return group
}
