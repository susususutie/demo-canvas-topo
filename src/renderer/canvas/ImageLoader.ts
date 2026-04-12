/**
 * 图片加载器
 * 负责图片的异步加载和缓存管理
 */

/**
 * 图片加载器类
 * 提供图片预加载、缓存和绘制功能
 */
export class ImageLoader {
  /** 图片缓存 Map */
  private imageCache: Map<string, HTMLImageElement> = new Map()

  /** 图片加载中的回调队列 */
  private imageLoadCallbacks: Map<string, Array<() => void>> = new Map()

  /**
   * 绘制图片
   * 如果图片已缓存则直接绘制，否则启动异步加载
   * @param ctx Canvas 2D 上下文
   * @param src 图片源地址
   * @param x 绘制 X 坐标
   * @param y 绘制 Y 坐标
   * @param w 绘制宽度
   * @param h 绘制高度
   * @param onLoad 加载完成回调（可选）
   */
  drawImage(
    ctx: CanvasRenderingContext2D,
    src: string,
    x: number,
    y: number,
    w: number,
    h: number,
    onLoad?: () => void
  ): void {
    // 检查图片是否已缓存
    if (this.imageCache.has(src)) {
      const img = this.imageCache.get(src)!
      if (img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, x, y, w, h)
        onLoad?.()
      }
      return
    }

    // 检查图片是否正在加载中
    if (this.imageLoadCallbacks.has(src)) {
      // 添加回调到队列，等待加载完成后执行
      this.imageLoadCallbacks.get(src)!.push(() => {
        const img = this.imageCache.get(src)!
        ctx.drawImage(img, x, y, w, h)
        onLoad?.()
      })
      return
    }

    // 开始加载图片
    const img = new Image()
    this.imageLoadCallbacks.set(src, [])

    img.onload = () => {
      this.imageCache.set(src, img)
      ctx.drawImage(img, x, y, w, h)
      onLoad?.()

      // 执行所有等待中的回调
      const callbacks = this.imageLoadCallbacks.get(src) || []
      callbacks.forEach(cb => cb())
      this.imageLoadCallbacks.delete(src)
    }

    img.onerror = () => {
      // 加载失败时清理回调队列，避免内存泄漏
      this.imageLoadCallbacks.delete(src)
      console.warn(`ImageLoader: Failed to load image: ${src}`)
    }

    img.src = src
  }

  /**
   * 预加载图片
   * @param src 图片源地址
   * @returns Promise，加载成功时 resolve
   */
  preload(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      // 已缓存则直接返回
      if (this.imageCache.has(src)) {
        const img = this.imageCache.get(src)!
        if (img.complete && img.naturalWidth > 0) {
          resolve(img)
          return
        }
      }

      const img = new Image()
      img.onload = () => {
        this.imageCache.set(src, img)
        resolve(img)
      }
      img.onerror = () => {
        reject(new Error(`Failed to load image: ${src}`))
      }
      img.src = src
    })
  }

  /**
   * 批量预加载图片
   * @param sources 图片源地址数组
   * @returns Promise，所有图片加载完成时 resolve
   */
  preloadAll(sources: string[]): Promise<HTMLImageElement[]> {
    return Promise.all(sources.map(src => this.preload(src)))
  }

  /**
   * 检查图片是否已缓存
   * @param src 图片源地址
   */
  has(src: string): boolean {
    return this.imageCache.has(src)
  }

  /**
   * 获取缓存的图片
   * @param src 图片源地址
   */
  get(src: string): HTMLImageElement | undefined {
    return this.imageCache.get(src)
  }

  /**
   * 清除指定图片缓存
   * @param src 图片源地址
   */
  delete(src: string): boolean {
    this.imageLoadCallbacks.delete(src)
    return this.imageCache.delete(src)
  }

  /**
   * 清除所有缓存
   */
  clear(): void {
    this.imageCache.clear()
    this.imageLoadCallbacks.clear()
  }

  /**
   * 获取缓存大小
   */
  get size(): number {
    return this.imageCache.size
  }
}
