// src/utils/request.ts
import type {AxiosError, AxiosInstance, AxiosRequestConfig, AxiosResponse, CancelTokenSource, Method} from 'axios'
import axios from 'axios'
import {ElMessage} from 'element-plus'
import router from '@/router'
import type {ApiResponse} from '@/types/global'
import {getToken, removeToken} from '@/utils/auth'

// ==================== 类型定义 ====================
interface PendingRequest {
    url: string
    method: Method
    params: any
    data: any
    cancel: CancelTokenSource
}

interface HttpRequestConfig extends AxiosRequestConfig {
    noLoading?: boolean
    retryCount?: number
    originalRequest?: HttpRequestConfig
    autoDownload?: boolean
}

interface HttpResponse<T = any> extends AxiosResponse<ApiResponse<T>> {
    autoDownloaded?: boolean
}

interface DownloadOptions {
    filename?: string
    fileType?: string
}

// ==================== 常量定义 ====================
const RETRY_MAX_COUNT = 3
const RETRY_DELAY_BASE = 1000
const DEFAULT_TIMEOUT = 10 * 60 * 1000 // 10分钟
const ERROR_MESSAGES: Record<number, string> = {
    400: '请求参数错误',
    401: '未授权，请重新登录',
    403: '权限不足',
    404: '请求的资源不存在',
    405: '请求方法不允许',
    408: '请求超时',
    409: '资源冲突',
    415: '不支持的媒体类型',
    429: '请求过于频繁',
    500: '服务器内部错误',
    501: '功能未实现',
    502: '网关错误',
    503: '服务不可用',
    504: '网关超时'
}

// ==================== 工具函数 ====================
/**
 * 生成请求唯一标识
 */
function generateRequestKey(config: HttpRequestConfig): string {
    const {method = 'GET', url = '', params, data} = config
    return [
        method.toUpperCase(),
        url,
        JSON.stringify(params || {}),
        JSON.stringify(data || {})
    ].join('_')
}

/**
 * 获取时间戳格式化文件名
 */
function generateTimestampFilename(extension: string = 'xlsx'): string {
    const now = new Date()
    const pad = (n: number) => n.toString().padStart(2, '0')
    const dateStr = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`
    const timeStr = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
    return `导出数据_${dateStr}_${timeStr}.${extension}`
}

/**
 * 解析Content-Disposition头获取文件名
 */
function parseFileNameFromHeaders(headers: any): string {
    const disposition = headers['content-disposition']
    if (disposition) {
        const match = disposition.match(/filename\*=UTF-8''(.+)|filename="?([^;"]+)"?/)
        if (match) {
            return decodeURIComponent(match[1] || match[2])
        }
    }
    return generateTimestampFilename()
}

/**
 * 创建下载链接并触发下载
 */
function triggerDownload(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', filename)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
}

// ==================== 请求管理 ====================
class RequestManager {
    private pendingRequests: Map<string, PendingRequest> = new Map()
    private loadingInstance: any = null
    private requestCount: number = 0
    private readonly instance: AxiosInstance

    constructor(config?: AxiosRequestConfig) {
        this.instance = axios.create({
            timeout: DEFAULT_TIMEOUT,
            ...config
        })
        this.setupInterceptors()
    }

    // 添加请求到pending列表
    private addPendingRequest(config: HttpRequestConfig): void {
        const requestKey = generateRequestKey(config)

        // 取消之前的重复请求
        this.removePendingRequest(config)

        const cancelToken = axios.CancelToken.source()
        config.cancelToken = cancelToken.token

        this.pendingRequests.set(requestKey, {
            url: config.url || '',
            method: config.method || 'GET',
            params: config.params,
            data: config.data,
            cancel: cancelToken
        })
    }

    // 移除请求
    private removePendingRequest(config: HttpRequestConfig): void {
        const requestKey = generateRequestKey(config)
        if (this.pendingRequests.has(requestKey)) {
            const pendingRequest = this.pendingRequests.get(requestKey)!
            pendingRequest.cancel.cancel('请求被取消')
            this.pendingRequests.delete(requestKey)
        }
    }

    // 清除所有pending请求
    public clearPendingRequests(): void {
        this.pendingRequests.forEach(pendingRequest => {
            pendingRequest.cancel.cancel('路由跳转取消请求')
        })
        this.pendingRequests.clear()
    }

    // ==================== Loading状态管理 ====================
    private showLoading(): void {
        if (this.requestCount === 0) {
            // 可以在这里启用全局loading
            // this.loadingInstance = ElLoading.service({ fullscreen: true, text: '加载中...' })
        }
        this.requestCount++
    }

    private hideLoading(): void {
        this.requestCount--
        if (this.requestCount <= 0) {
            this.requestCount = 0
            if (this.loadingInstance) {
                this.loadingInstance.close()
                this.loadingInstance = null
            }
        }
    }

    // ==================== 下载处理 ====================
    private async handleDownloadResponse(response: AxiosResponse): Promise<any> {
        // blob下载时后端返回json错误的特殊处理
        if (response.data instanceof Blob && response.data.type === 'application/json') {
            return new Promise((_, reject) => {
                const reader = new FileReader()
                reader.onload = () => {
                    try {
                        const jsonData = JSON.parse(reader.result as string)
                        ElMessage.error(jsonData.message || '导出失败')
                        reject(new Error(jsonData.message || '导出失败'))
                    } catch (e) {
                        reject(e)
                    }
                }
                reader.onerror = reject
                reader.readAsText(response.data)
            })
        }

        // 处理正常的blob下载
        const filename = parseFileNameFromHeaders(response.headers)

        // 创建下载链接
        triggerDownload(new Blob([response.data]), filename)

        return {autoDownloaded: true}
    }

    // ==================== 错误处理 ====================
    private getErrorMessageByStatus(status: number): string {
        return ERROR_MESSAGES[status] || '请求失败'
    }

    private handleErrorResponse(error: AxiosError): Promise<never> {
        if (error.response) {
            const {status, data} = error.response
            const errorMessage = (data as any)?.message || this.getErrorMessageByStatus(status)

            switch (status) {
                case 401:
                    removeToken()
                    ElMessage.error('登录已过期，请重新登录')
                    router.replace('/login')
                    break
                case 403:
                    ElMessage.error('权限不足')
                    break
                case 404:
                    ElMessage.error('请求的资源不存在')
                    break
                case 500:
                    ElMessage.error('服务器内部错误')
                    break
                default:
                    ElMessage.error(errorMessage)
            }
        } else if (error.request) {
            ElMessage.error('网络连接失败，请检查网络设置')
        } else {
            ElMessage.error(error.message || '请求失败')
        }

        return Promise.reject(error)
    }

    // ==================== 请求重试机制 ====================
    private async retryRequest(error: AxiosError): Promise<any> {
        const config = error.config as HttpRequestConfig

        if (!config || (config.retryCount || 0) >= RETRY_MAX_COUNT) {
            return Promise.reject(error)
        }

        config.retryCount = (config.retryCount || 0) + 1

        // 延迟重试，延迟时间递增
        const delay = RETRY_DELAY_BASE * config.retryCount
        await new Promise(resolve => setTimeout(resolve, delay))

        return this.instance(config)
    }

    // ==================== 拦截器设置 ====================
    private setupInterceptors(): void {
        // 请求拦截器
        this.instance.interceptors.request.use(
            (config: HttpRequestConfig) => {
                console.log('🚀 发送请求:', {
                    url: config.url,
                    method: config.method,
                    data: config.data,
                    headers: config.headers
                });

                // 管理重复请求
                this.addPendingRequest(config)

                // 处理loading状态
                if (!config.noLoading) {
                    this.showLoading()
                }

                // 添加认证token
                const token = getToken()
                if (token) {
                    config.headers = config.headers || {}
                    config.headers['Authorization'] = `Bearer ${token}`
                }

                return config
            },
            (error: AxiosError) => {
                console.error('❌ 请求拦截器错误:', error);
                this.hideLoading();
                return Promise.reject(error);
            }
        )

        // 响应拦截器
        this.instance.interceptors.response.use(
            async (response: HttpResponse) => {
                // 移除完成的请求
                this.removePendingRequest(response.config as HttpRequestConfig)

                // 处理loading状态
                if (!(response.config as HttpRequestConfig).noLoading) {
                    this.hideLoading()
                }

                // 处理下载响应
                if ((response.config as HttpRequestConfig).responseType === 'blob') {
                    return await this.handleDownloadResponse(response)
                }

                // 处理业务错误
                if (response.data) {
                    console.log('🚀 接收响应:', response.data);
                    // 使用success字段判断请求是否成功
                    if (response.data.code !== 200) {
                        const errorMsg = response.data.msg || '操作失败';
                        ElMessage.error(errorMsg)

                        if (response.data.code === 401 || response.data.code === 1001) {
                            removeToken()
                            router.replace('/login')
                        }

                        return Promise.reject(new Error(errorMsg))
                    }
                }

                return response.data
            },
            async (error: AxiosError) => {
                // 移除失败的请求
                if (error.config) {
                    this.removePendingRequest(error.config as HttpRequestConfig)
                }

                // 处理loading状态
                const config = error.config as HttpRequestConfig
                if (config && !config.noLoading) {
                    this.hideLoading()
                }

                // 处理重试
                if (
                    error.code === 'ECONNABORTED' ||
                    error.message?.includes('timeout') ||
                    !error.response ||
                    (error.response?.status >= 500 && error.response?.status < 600)
                ) {
                    return this.retryRequest(error)
                }

                return this.handleErrorResponse(error)
            }
        )
    }

    // ==================== 公共方法 ====================
    public get<T = any>(url: string, config?: HttpRequestConfig): Promise<AxiosResponse<T>> {
        return this.instance.get<T>(url, config)
    }

    public post<T = any>(url: string, data?: any, config?: HttpRequestConfig): Promise<AxiosResponse<T>> {
        return this.instance.post<T>(url, data, config)
    }

    public put<T = any>(url: string, data?: any, config?: HttpRequestConfig): Promise<AxiosResponse<T>> {
        return this.instance.put<T>(url, data, config)
    }

    public delete<T = any>(url: string, config?: HttpRequestConfig): Promise<AxiosResponse<T>> {
        return this.instance.delete<T>(url, config)
    }

    public patch<T = any>(url: string, data?: any, config?: HttpRequestConfig): Promise<AxiosResponse<T>> {
        return this.instance.patch<T>(url, data, config)
    }

    // ==================== 兼容原有调用方式 ====================
    /**
     * 兼容原有的axios调用方式
     */
    public request<T = any>(config: AxiosRequestConfig): Promise<AxiosResponse<T>> {
        return this.instance.request<T>(config)
    }

    /**
     * 文件下载方法
     */
    public async download(
        url: string,
        data?: any,
        options?: DownloadOptions
    ): Promise<void> {
        try {
            const response = await this.post<Blob>(url, data, {
                responseType: 'blob',
                noLoading: false
            })

            const filename = options?.filename || generateTimestampFilename(options?.fileType)
            triggerDownload(new Blob([response.data]), filename)
        } catch (error) {
            console.error('下载失败:', error)
            throw error
        }
    }
}

// ==================== 创建实例 ====================
// 主请求实例（Vue后端）
const mainRequest = new RequestManager({
    // 使用相对路径，让请求通过 Vite 代理
    baseURL: import.meta.env.MODE === 'development' ? '' : (import.meta.env.VITE_API_BASE_URL || '/api')
})
const pyRequest = new RequestManager({
    // 使用相对路径，让请求通过 Vite 代理
    baseURL: import.meta.env.MODE === 'development' ? '' : (import.meta.env.VITE_API_DJANGO_URL || '/django-api')
})

// ==================== 创建兼容函数 ====================
/**
 * 创建可调用的请求函数，兼容原有的axios调用方式
 */
function createCallableRequest(manager: RequestManager): any {
    // 使manager实例可以像函数一样调用
    const requestFunction = function (config: AxiosRequestConfig) {
        return manager.request(config)
    }

    // 将manager的方法绑定到函数上
    Object.setPrototypeOf(requestFunction, manager)

    // 返回可调用的函数
    return requestFunction
}

// 创建可调用的请求实例
const callableMainRequest = createCallableRequest(mainRequest)
const callablePyRequest = createCallableRequest(pyRequest)

// ==================== 导出 ====================
export {
    RequestManager,
    mainRequest,
    callableMainRequest,
    pyRequest,
    callablePyRequest
}

// 默认导出可调用的实例，以兼容原有代码
export default callableMainRequest
