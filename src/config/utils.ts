/**
 * 配置工具函数
 */

/**
 * 深度冻结对象，使其不可变
 * @param obj 要冻结的对象
 * @returns 冻结后的对象
 */
export function deepFreeze<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') {
    return obj
  }

  // 先冻结所有子属性
  Object.keys(obj).forEach(key => {
    const value = (obj as Record<string, unknown>)[key]
    if (value && typeof value === 'object') {
      deepFreeze(value)
    }
  })

  // 然后冻结对象本身
  return Object.freeze(obj)
}

/**
 * 深度合并对象
 * @param target 目标对象
 * @param source 源对象
 * @returns 合并后的新对象
 */
export function deepMerge<T extends Record<string, unknown>>(
  target: T,
  source: Partial<T>
): T {
  const result = { ...target }

  Object.keys(source).forEach(key => {
    const sourceValue = source[key]
    const targetValue = target[key]

    if (
      sourceValue !== undefined &&
      sourceValue !== null &&
      typeof sourceValue === 'object' &&
      !Array.isArray(sourceValue) &&
      targetValue !== null &&
      typeof targetValue === 'object' &&
      !Array.isArray(targetValue)
    ) {
      // 递归合并嵌套对象
      (result as Record<string, unknown>)[key] = deepMerge(
        targetValue as Record<string, unknown>,
        sourceValue as Record<string, unknown>
      )
    } else if (sourceValue !== undefined) {
      (result as Record<string, unknown>)[key] = sourceValue
    }
  })

  return result
}
