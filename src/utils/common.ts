// src/utils/common.ts
/**
 * 格式化日期
 * @param date 日期对象或日期字符串
 * @param format 格式化模板，默认 'YYYY-MM-DD'
 * @returns 格式化后的日期字符串
 */
export function formatDate(date: Date | string | number | null | undefined, format: string = 'YYYY-MM-DD'): string {
  if (!date) return ''

  const d = new Date(date)

  // 检查是否为有效日期
  if (isNaN(d.getTime())) return ''

  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')

  return format
      .replace('YYYY', year.toString())
      .replace('MM', month)
      .replace('DD', day)
}

/**
 * 格式化日期时间
 * @param date 日期对象或日期字符串
 * @returns 格式化后的日期时间字符串
 */
export function formatDateTime(date: Date | string | number | null | undefined): string {
  if (!date) return ''

  const d = new Date(date)

  // 检查是否为有效日期
  if (isNaN(d.getTime())) return ''

  return d.toLocaleString('zh-CN')
}

/**
 * 防抖函数
 * @param func 要防抖的函数
 * @param wait 延迟时间（毫秒）
 * @returns 防抖后的函数
 */
export function debounce<T extends (...args: any[]) => any>(
    func: T,
    wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null

return function executedFunction(...args: Parameters<T>): void {
  const later = () => {
    if (timeout) clearTimeout(timeout)
    func(...args)
  }

  if (timeout) clearTimeout(timeout)
  timeout = setTimeout(later, wait)
}
}

/**
 * 节流函数
 * @param func 要节流的函数
 * @param limit 节流时间间隔（毫秒）
 * @returns 节流后的函数
 */
export function throttle<T extends (...args: any[]) => any>(
    func: T,
    limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean = false

return function(...args: Parameters<T>): void {
  if (!inThrottle) {
    func(...args)
    inThrottle = true
    setTimeout(() => inThrottle = false, limit)
  }
}
}

/**
 * 深拷贝对象
 * @param obj 要拷贝的对象
 * @returns 拷贝后的新对象
 */
export function deepClone<T>(obj: T): T {
  // 处理 null 和非对象类型
  if (obj === null || typeof obj !== 'object') return obj

  // 处理 Date 对象
  if (obj instanceof Date) return new Date(obj.getTime()) as unknown as T

  // 处理 Array 对象
  if (obj instanceof Array) {
    const clonedArr: any[] = []
    obj.forEach((item, index) => {
      clonedArr[index] = deepClone(item)
    })
    return clonedArr as unknown as T
  }

  // 处理普通对象
  if (typeof obj === 'object') {
    const clonedObj: Record<string, any> = {}
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        clonedObj[key] = deepClone((obj as Record<string, any>)[key])
      }
    }
    return clonedObj as T
  }

  return obj
}

/**
 * 生成唯一ID
 * @returns 唯一ID字符串
 */
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2)
}

/**
 * 生成UUID v4
 * @returns UUID字符串
 */
export function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

/**
 * 验证邮箱格式
 * @param email 邮箱地址
 * @returns 是否为有效邮箱
 */
export function isValidEmail(email: string): boolean {
  if (!email) return false

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * 验证手机号格式
 * @param phone 手机号
 * @returns 是否为有效手机号
 */
export function isValidPhone(phone: string): boolean {
  if (!phone) return false

  const phoneRegex = /^1[3-9]\d{9}$/
  return phoneRegex.test(phone)
}

/**
 * 判断是否为空值
 * @param value 要检查的值
 * @returns 是否为空值
 */
export function isEmpty(value: any): boolean {
  if (value === null || value === undefined) return true
  if (typeof value === 'string') return value.trim().length === 0
  if (Array.isArray(value)) return value.length === 0
  if (typeof value === 'object') return Object.keys(value).length === 0
  return false
}

/**
 * 获取URL参数
 * @param name 参数名
 * @returns 参数值
 */
export function getUrlParam(name: string): string | null {
  const urlParams = new URLSearchParams(window.location.search)
  return urlParams.get(name)
}

/**
 * 设置URL参数
 * @param params 参数对象
 * @returns 完整的URL参数字符串
 */
export function setUrlParams(params: Record<string, string | number | boolean>): string {
  const urlParams = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    urlParams.set(key, String(value))
  })
  return urlParams.toString()
}

/**
 * 数组去重
 * @param arr 要去重的数组
 * @returns 去重后的数组
 */
export function uniqueArray<T>(arr: T[]): T[] {
  return [...new Set(arr)]
}

/**
 * 延迟执行
 * @param ms 延迟时间（毫秒）
 * @returns Promise
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

// 导出所有函数
export default {
  formatDate,
  formatDateTime,
  debounce,
  throttle,
  deepClone,
  generateId,
  generateUUID,
  isValidEmail,
  isValidPhone,
  isEmpty,
  getUrlParam,
  setUrlParams,
  uniqueArray,
  sleep
}
