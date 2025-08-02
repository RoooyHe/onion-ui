// src/utils/storage.ts
/**
 * 本地存储工具类
 * 提供对localStorage和sessionStorage的封装，支持过期时间、命名空间和加密存储
 */


// ==================== 常量定义 ====================
import type {StorageItem, StorageOptions} from "@/types/global";

/** 默认命名空间 */
const DEFAULT_NAMESPACE = 'app';

// ==================== 工具函数 ====================
/**
 * 生成带命名空间的键名
 * @param key 原始键名
 * @param namespace 命名空间
 * @returns 带命名空间的键名
 */
function getNamespacedKey(key: string, namespace: string = DEFAULT_NAMESPACE): string {
    return `${namespace}:${key}`;
}

/**
 * 简单加密（仅用于基本混淆，不适用于敏感数据）
 * @param data 要加密的数据
 * @returns 加密后的字符串
 */
function encrypt(data: string): string {
    return window.btoa(encodeURIComponent(data));
}

/**
 * 简单解密
 * @param data 要解密的数据
 * @returns 解密后的字符串
 */
function decrypt(data: string): string {
    try {
        return decodeURIComponent(window.atob(data));
    } catch (e) {
        console.error('解密数据失败:', e);
        return '';
    }
}

/**
 * 检查值是否过期
 * @param expires 过期时间戳
 * @returns 是否过期
 */
function isExpired(expires?: number): boolean {
    if (!expires) return false;
    return Date.now() > expires;
}

// ==================== 存储类 ====================
/**
 * 存储基类
 */
class BaseStorage {
    private storage: Storage;
    private defaultNamespace: string;

    /**
     * 构造函数
     * @param storage 存储对象（localStorage或sessionStorage）
     * @param namespace 默认命名空间
     */
    constructor(storage: Storage, namespace: string = DEFAULT_NAMESPACE) {
        this.storage = storage;
        this.defaultNamespace = namespace;
    }

    /**
     * 设置存储项
     * @param key 键名
     * @param value 值
     * @param options 选项
     */
    set<T>(key: string, value: T, options: StorageOptions = {}): void {
        const {expires, encrypt: shouldEncrypt, namespace = this.defaultNamespace} = options;

        const namespacedKey = getNamespacedKey(key, namespace);
        const now = Date.now();

        const storageItem: StorageItem<T> = {
            value,
            timestamp: now,
        };

        // 设置过期时间
        if (expires) {
            storageItem.expires = now + expires;
        }

        let storageValue = JSON.stringify(storageItem);

        // 加密
        if (shouldEncrypt) {
            storageValue = encrypt(storageValue);
        }

        try {
            this.storage.setItem(namespacedKey, storageValue);
        } catch (e) {
            console.error('存储数据失败:', e);
            // 存储失败时尝试清理过期数据后重试
            this.clearExpired();
            try {
                this.storage.setItem(namespacedKey, storageValue);
            } catch (retryError) {
                console.error('重试存储数据失败:', retryError);
            }
        }
    }

    /**
     * 获取存储项
     * @param key 键名
     * @param options 选项
     * @returns 存储的值，如果不存在或已过期则返回null
     */
    get<T>(key: string, options: StorageOptions = {}): T | null {
        const {encrypt: shouldEncrypt, namespace = this.defaultNamespace} = options;

        const namespacedKey = getNamespacedKey(key, namespace);
        const storageValue = this.storage.getItem(namespacedKey);

        if (!storageValue) {
            return null;
        }

        try {
            // 解密
            const valueStr = shouldEncrypt ? decrypt(storageValue) : storageValue;
            const storageItem: StorageItem<T> = JSON.parse(valueStr);

            // 检查是否过期
            if (isExpired(storageItem.expires)) {
                this.remove(key, {namespace});
                return null;
            }

            return storageItem.value;
        } catch (e) {
            console.error('解析存储数据失败:', e);
            return null;
        }
    }

    /**
     * 移除存储项
     * @param key 键名
     * @param options 选项
     */
    remove(key: string, options: StorageOptions = {}): void {
        const {namespace = this.defaultNamespace} = options;
        const namespacedKey = getNamespacedKey(key, namespace);
        this.storage.removeItem(namespacedKey);
    }

    /**
     * 检查存储项是否存在
     * @param key 键名
     * @param options 选项
     * @returns 是否存在且未过期
     */
    has(key: string, options: StorageOptions = {}): boolean {
        return this.get(key, options) !== null;
    }

    /**
     * 获取存储项的过期时间
     * @param key 键名
     * @param options 选项
     * @returns 过期时间戳，如果不存在或没有设置过期时间则返回null
     */
    getExpiration(key: string, options: StorageOptions = {}): number | null {
        const {encrypt: shouldEncrypt, namespace = this.defaultNamespace} = options;

        const namespacedKey = getNamespacedKey(key, namespace);
        const storageValue = this.storage.getItem(namespacedKey);

        if (!storageValue) {
            return null;
        }

        try {
            // 解密
            const valueStr = shouldEncrypt ? decrypt(storageValue) : storageValue;
            const storageItem: StorageItem = JSON.parse(valueStr);

            return storageItem.expires || null;
        } catch (e) {
            console.error('解析存储数据失败:', e);
            return null;
        }
    }

    /**
     * 设置过期时间
     * @param key 键名
     * @param expires 过期时间（毫秒）
     * @param options 选项
     * @returns 是否设置成功
     */
    setExpiration(key: string, expires: number, options: StorageOptions = {}): boolean {
        const value = this.get(key, options);
        if (value === null) {
            return false;
        }

        this.set(key, value, {...options, expires});
        return true;
    }

    /**
     * 清除所有存储项
     * @param namespace 命名空间，如果提供则只清除该命名空间下的项
     */
    clear(namespace?: string): void {
        if (namespace) {
            // 清除指定命名空间下的所有项
            const prefix = `${namespace}:`;
            const keys = Object.keys(this.storage);

            keys.forEach(key => {
                if (key.startsWith(prefix)) {
                    this.storage.removeItem(key);
                }
            });
        } else {
            // 清除所有项
            this.storage.clear();
        }
    }

    /**
     * 清除所有过期的存储项
     * @returns 清除的项数量
     */
    clearExpired(): number {
        let count = 0;
        const keys = Object.keys(this.storage);

        keys.forEach(key => {
            const value = this.storage.getItem(key);
            if (!value) return;

            try {
                // 尝试解析，不解密
                const storageItem: StorageItem = JSON.parse(value);

                // 检查是否过期
                if (storageItem.expires && isExpired(storageItem.expires)) {
                    this.storage.removeItem(key);
                    count++;
                }
            } catch (e) {
                // 忽略非JSON格式的项
            }
        });

        return count;
    }

    /**
     * 获取存储使用情况
     * @returns 存储使用情况对象
     */
    getUsage(): { itemCount: number, totalSize: number, quota: number | undefined } {
        const keys = Object.keys(this.storage);
        let totalSize = 0;

        keys.forEach(key => {
            const value = this.storage.getItem(key);
            if (value) {
                totalSize += key.length + value.length;
            }
        });

        // 转换为字节
        totalSize = totalSize * 2; // 每个字符占用2字节

        return {
            itemCount: keys.length,
            totalSize,
            quota: undefined // 浏览器可能不支持获取配额
        };
    }

    /**
     * 遍历所有存储项
     * @param callback 回调函数
     * @param namespace 命名空间，如果提供则只遍历该命名空间下的项
     */
    forEach(callback: (key: string, value: any, fullKey: string) => void, namespace?: string): void {
        const keys = Object.keys(this.storage);
        const prefix = namespace ? `${namespace}:` : '';

        keys.forEach(fullKey => {
            if (!namespace || fullKey.startsWith(prefix)) {
                const value = this.storage.getItem(fullKey);
                if (!value) return;

                try {
                    // 尝试解析，不解密
                    const storageItem: StorageItem = JSON.parse(value);

                    // 检查是否过期
                    if (!storageItem.expires || !isExpired(storageItem.expires)) {
                        // 提取不带命名空间的键名
                        const key = namespace ? fullKey.substring(prefix.length) : fullKey;
                        callback(key, storageItem.value, fullKey);
                    }
                } catch (e) {
                    // 忽略非JSON格式的项
                }
            }
        });
    }
}

// ==================== 导出实例 ====================
/**
 * localStorage工具类实例
 */
export const localStore = new BaseStorage(localStorage);

/**
 * sessionStorage工具类实例
 */
export const sessionStore = new BaseStorage(sessionStorage);

/**
 * 创建自定义命名空间的localStorage实例
 * @param namespace 命名空间
 * @returns 存储实例
 */
export function createLocalStore(namespace: string): BaseStorage {
    return new BaseStorage(localStorage, namespace);
}

/**
 * 创建自定义命名空间的sessionStorage实例
 * @param namespace 命名空间
 * @returns 存储实例
 */
export function createSessionStore(namespace: string): BaseStorage {
    return new BaseStorage(sessionStorage, namespace);
}

// ==================== 默认导出 ====================
export default {
    local: localStore,
    session: sessionStore,
    createLocalStore,
    createSessionStore
};
