import axios from "axios";
import {ElMessage} from 'element-plus'
import router from '@/router'

const request = axios.create({
     timeout: 10 * 60 * 1000 // 10分钟
})

// 请求拦截器：自动加 token
request.interceptors.request.use(config => {
    const token = localStorage.getItem('token')
    if (token) {
        config.headers['Authorization'] = 'Bearer ' + token
    }
    return config
}, error => {
    return Promise.reject(error)
})

// 响应拦截器：处理token失效和错误
request.interceptors.response.use(async response => {
    // blob下载时后端返回json错误的特殊处理
    if (response.config && response.config.responseType === 'blob') {
        // 1. 如果是json，说明是后端报错
        if (response.data instanceof Blob && response.data.type === 'application/json') {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => {
                    try {
                        const json = JSON.parse(reader.result);
                        ElMessage.error(json.message || '导出失败');
                        reject(new Error(json.message || '导出失败'));
                    } catch (e) {
                        reject(e);
                    }
                };
                reader.onerror = reject;
                reader.readAsText(response.data);
            });
        }
        // 2. 否则是正常的blob，自动下载
        // 获取文件名
        const now = new Date();
        const pad = n => n.toString().padStart(2, '0');
        const timeStr = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`;

        // 组装文件名
        let fileName = `导出数据_${timeStr}.xlsx`;
        const disposition = response.headers['content-disposition'];
        if (disposition) {
            const match = disposition.match(/filename\*=UTF-8''(.+)|filename="?([^;"]+)"?/);
            if (match) {
                fileName = decodeURIComponent(match[1] || match[2]);
            }
        }
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', fileName);
        document.body.appendChild(link);
        link.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(link);
        // 返回一个标记对象，业务代码无需再处理
        return { autoDownloaded: true };
    }
    // 检查业务层面的错误码
    const {data} = response
    if (data && data.code !== 200) {
        // 业务错误，显示具体错误信息
        ElMessage.error(data.message || '操作失败')
        // 特殊错误码处理
        if (data.code === 1001) {
            // 未登录
            localStorage.removeItem('token')
            router.replace('/login')
        }
        return Promise.reject(new Error(data.message || '操作失败'))
    }
    return response
}, error => {
    if (error.response) {
        const {status, data} = error.response

        // 优先使用后端返回的错误信息
        const errorMessage = data?.message || getErrorMessageByStatus(status)

        switch (status) {
            case 401:
                // token失效，清除本地token并跳转登录
                localStorage.removeItem('token')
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
        // 网络错误
        ElMessage.error('网络连接失败，请检查网络设置')
    } else {
        // 其他错误
        ElMessage.error(error.message || '请求失败')
    }
    return Promise.reject(error)
})

// 根据HTTP状态码获取错误信息
function getErrorMessageByStatus(status) {
    const errorMessages = {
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
    return errorMessages[status] || '请求失败'
}

// Django后端请求配置
const djangoRequest = axios.create({
    baseURL: 'http://localhost:8000', // Django后端地址
    timeout: 10 * 60 * 1000
})

// Django请求拦截器
djangoRequest.interceptors.request.use(config => {
    const token = localStorage.getItem('token')
    if (token) {
        config.headers['Authorization'] = 'Bearer ' + token
    }
    return config
}, error => {
    return Promise.reject(error)
})

// Django响应拦截器
djangoRequest.interceptors.response.use(response => {
    return response
}, error => {
    if (error.response) {
        const {status} = error.response
        switch (status) {
            case 401:
                localStorage.removeItem('token')
                ElMessage.error('登录已过期，请重新登录')
                router.replace('/login')
                break
            case 403:
                ElMessage.error('权限不足')
                break
            default:
                ElMessage.error('请求失败')
        }
    }
    return Promise.reject(error)
})

export { djangoRequest }
export default request