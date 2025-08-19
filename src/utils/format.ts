// src/utils/format.ts
/**
 * 格式化工具类
 * 提供各种数据格式化功能，如日期、数字、文本、文件大小等
 */

// ==================== 日期时间格式化 ====================
import dayjs from 'dayjs';
// 导入UTC插件以处理时区

/**
 * 格式化日期
 * @param date 日期对象或日期字符串或时间戳
 * @param format 格式化模板
 * @returns 格式化后的日期字符串
 *
 * 支持的格式：
 * - YYYY: 四位年份
 * - MM: 两位月份
 * - DD: 两位日期
 * - HH: 两位小时（24小时制）
 * - hh: 两位小时（12小时制）
 * - mm: 两位分钟
 * - ss: 两位秒钟
 * - SSS: 三位毫秒
 * - A/a: AM/PM 或 am/pm
 * - d: 星期几（数字）
 * - dd: 星期几（英文简写）
 * - ddd: 星期几（英文全称）
 */
export function formatDate(date: Date | string | number | null | undefined, format: string = 'YYYY-MM-DD'): string {
    if (date === null || date === undefined) return '';

    const d = new Date(date);

    // 检查是否为有效日期
    if (isNaN(d.getTime())) return '';

    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const day = d.getDate();
    const hours24 = d.getHours();
    const hours12 = hours24 % 12 || 12;
    const minutes = d.getMinutes();
    const seconds = d.getSeconds();
    const milliseconds = d.getMilliseconds();
    const ampm = hours24 >= 12 ? 'PM' : 'AM';
    const ampmLower = hours24 >= 12 ? 'pm' : 'am';
    const dayOfWeek = d.getDay();

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayNamesShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return format
        .replace('YYYY', year.toString())
        .replace('MM', month.toString().padStart(2, '0'))
        .replace('DD', day.toString().padStart(2, '0'))
        .replace('HH', hours24.toString().padStart(2, '0'))
        .replace('hh', hours12.toString().padStart(2, '0'))
        .replace('mm', minutes.toString().padStart(2, '0'))
        .replace('ss', seconds.toString().padStart(2, '0'))
        .replace('SSS', milliseconds.toString().padStart(3, '0'))
        .replace('A', ampm)
        .replace('a', ampmLower)
        .replace('ddd', dayNames[dayOfWeek])
        .replace('dd', dayNamesShort[dayOfWeek])
        .replace('d', dayOfWeek.toString());
}

/**
 * 格式化为相对时间
 * @param date 日期对象或日期字符串或时间戳
 * @param now 当前时间，默认为当前时间
 * @returns 相对时间字符串，如"刚刚"、"5分钟前"、"2小时前"等
 */
export function formatRelativeTime(date: Date | string | number, now: Date | string | number = new Date()): string {
    const d1 = new Date(date);
    const d2 = new Date(now);

    // 检查是否为有效日期
    if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return '';

    const diff = d2.getTime() - d1.getTime(); // 毫秒差
    const diffAbs = Math.abs(diff);
    const isFuture = diff < 0;

    const seconds = Math.floor(diffAbs / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const months = Math.floor(days / 30);
    const years = Math.floor(months / 12);

    const prefix = isFuture ? '还有' : '';
    const suffix = isFuture ? '' : '前';

    if (seconds < 30) return '刚刚';
    if (seconds < 60) return `${prefix}${seconds}秒${suffix}`;
    if (minutes < 60) return `${prefix}${minutes}分钟${suffix}`;
    if (hours < 24) return `${prefix}${hours}小时${suffix}`;
    if (days < 30) return `${prefix}${days}天${suffix}`;
    if (months < 12) return `${prefix}${months}个月${suffix}`;
    return `${prefix}${years}年${suffix}`;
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
 * 格式化为友好日期
 * @param date 日期对象或日期字符串或时间戳
 * @returns 友好的日期字符串，如"今天"、"昨天"、"明天"等
 */
export function formatFriendlyDate(date: Date | string | number): string {
    const d = new Date(date);

    // 检查是否为有效日期
    if (isNaN(d.getTime())) return '';

    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // 重置时间部分，只比较日期
    const dateWithoutTime = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const todayWithoutTime = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const yesterdayWithoutTime = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());
    const tomorrowWithoutTime = new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate());

    if (dateWithoutTime.getTime() === todayWithoutTime.getTime()) {
        return `今天 ${formatDate(d, 'HH:mm')}`;
    }

    if (dateWithoutTime.getTime() === yesterdayWithoutTime.getTime()) {
        return `昨天 ${formatDate(d, 'HH:mm')}`;
    }

    if (dateWithoutTime.getTime() === tomorrowWithoutTime.getTime()) {
        return `明天 ${formatDate(d, 'HH:mm')}`;
    }

    // 当年的日期不显示年份
    if (d.getFullYear() === today.getFullYear()) {
        return formatDate(d, 'MM-DD HH:mm');
    }

    return formatDate(d, 'YYYY-MM-DD HH:mm');
}

// 日期格式化工具
export function  formatDateToISO  (date: Date | string | null): string  {
    if (!date) return '';
    if (typeof date === 'string') return date;
     // 使用dayjs格式化为不带毫秒的ISO格式
    return dayjs(date).format('YYYY-MM-DDTHH:mm:ss[Z]');
}

// ==================== 数字格式化 ====================

/**
 * 格式化数字
 * @param num 数字
 * @param options 选项
 * @returns 格式化后的数字字符串
 */
export function formatNumber(
    num: number | string,
    options: {
        minimumFractionDigits?: number;
        maximumFractionDigits?: number;
        useGrouping?: boolean;
        locale?: string;
    } = {}
): string {
    if (num === null || num === undefined || num === '') return '';

    const n = Number(num);
    if (isNaN(n)) return '';

    const {
        minimumFractionDigits = 0,
        maximumFractionDigits = 2,
        useGrouping = true,
        locale = 'zh-CN'
    } = options;

    return n.toLocaleString(locale, {
        minimumFractionDigits,
        maximumFractionDigits,
        useGrouping
    });
}

/**
 * 格式化货币
 * @param amount 金额
 * @param options 选项
 * @returns 格式化后的货币字符串
 */
export function formatCurrency(
    amount: number | string,
    options: {
        currency?: string;
        locale?: string;
        minimumFractionDigits?: number;
        maximumFractionDigits?: number;
        showSymbol?: boolean;
    } = {}
): string {
    if (amount === null || amount === undefined || amount === '') return '';

    const n = Number(amount);
    if (isNaN(n)) return '';

    const {
        currency = 'CNY',
        locale = 'zh-CN',
        minimumFractionDigits = 2,
        maximumFractionDigits = 2,
        showSymbol = true
    } = options;

    if (showSymbol) {
        return n.toLocaleString(locale, {
            style: 'currency',
            currency,
            minimumFractionDigits,
            maximumFractionDigits
        });
    } else {
        return n.toLocaleString(locale, {
            minimumFractionDigits,
            maximumFractionDigits,
            useGrouping: true
        });
    }
}

/**
 * 格式化百分比
 * @param value 值（0-1之间的小数）
 * @param options 选项
 * @returns 格式化后的百分比字符串
 */
export function formatPercent(
    value: number | string,
    options: {
        minimumFractionDigits?: number;
        maximumFractionDigits?: number;
        locale?: string;
    } = {}
): string {
    if (value === null || value === undefined || value === '') return '';

    const n = Number(value);
    if (isNaN(n)) return '';

    const {
        minimumFractionDigits = 0,
        maximumFractionDigits = 2,
        locale = 'zh-CN'
    } = options;

    return n.toLocaleString(locale, {
        style: 'percent',
        minimumFractionDigits,
        maximumFractionDigits
    });
}

export function formatPresentColor(val: number | null | undefined): 'danger' | 'warning' | 'success' | '' {
    // 处理无效值：null, undefined
    if (val == null) return ''

    // 处理非数字类型和NaN
    if (isNaN(val)) return ''

    // 根据百分比值返回对应的颜色类型
    // danger: < 2%
    if (val < 0.02) return 'danger'

    // warning: 2% - 5%
    if (val < 0.05) return 'warning'

    // success: >= 5%
    return 'success'
}


// ==================== 文本格式化 ====================

/**
 * 截断文本
 * @param text 文本
 * @param maxLength 最大长度
 * @param ellipsis 省略符号
 * @returns 截断后的文本
 */
export function truncateText(text: string, maxLength: number, ellipsis: string = '...'): string {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + ellipsis;
}

/**
 * 首字母大写
 * @param text 文本
 * @returns 首字母大写的文本
 */
export function capitalizeFirstLetter(text: string): string {
    if (!text) return '';
    return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * 转换为驼峰命名
 * @param text 文本（下划线或连字符分隔）
 * @returns 驼峰命名的文本
 */
export function toCamelCase(text: string): string {
    if (!text) return '';
    return text
        .replace(/[-_](.)/g, (_, char) => char.toUpperCase())
        .replace(/^(.)/, (_, char) => char.toLowerCase());
}

/**
 * 转换为帕斯卡命名（首字母大写的驼峰命名）
 * @param text 文本（下划线或连字符分隔）
 * @returns 帕斯卡命名的文本
 */
export function toPascalCase(text: string): string {
    if (!text) return '';
    const camelCase = toCamelCase(text);
    return capitalizeFirstLetter(camelCase);
}

/**
 * 转换为下划线命名
 * @param text 文本（驼峰命名）
 * @returns 下划线命名的文本
 */
export function toSnakeCase(text: string): string {
    if (!text) return '';
    return text
        .replace(/([A-Z])/g, '_$1')
        .toLowerCase()
        .replace(/^_/, '');
}

/**
 * 转换为连字符命名（kebab-case）
 * @param text 文本（驼峰命名）
 * @returns 连字符命名的文本
 */
export function toKebabCase(text: string): string {
    if (!text) return '';
    return text
        .replace(/([A-Z])/g, '-$1')
        .toLowerCase()
        .replace(/^-/, '');
}

// ==================== 文件大小格式化 ====================

/**
 * 格式化文件大小
 * @param bytes 字节数
 * @param options 选项
 * @returns 格式化后的文件大小字符串
 */
export function formatFileSize(
    bytes: number,
    options: {
        precision?: number;
        locale?: string;
        base?: 1000 | 1024;
    } = {}
): string {
    if (bytes === 0) return '0 B';
    if (isNaN(bytes) || bytes < 0) return '';

    const {
        precision = 2,
        locale = 'zh-CN',
        base = 1024
    } = options;

    const units = base === 1000
        ? ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']
        : ['B', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB', 'EiB', 'ZiB', 'YiB'];

    const exponent = Math.floor(Math.log(bytes) / Math.log(base));
    const value = bytes / Math.pow(base, exponent);

    return `${value.toLocaleString(locale, {
        minimumFractionDigits: 0,
        maximumFractionDigits: precision
    })} ${units[exponent]}`;
}

// ==================== 地址格式化 ====================

/**
 * 格式化中国地址
 * @param province 省份
 * @param city 城市
 * @param district 区县
 * @param address 详细地址
 * @returns 格式化后的地址字符串
 */
export function formatChineseAddress(
    province?: string,
    city?: string,
    district?: string,
    address?: string
): string {
    const parts = [province, city, district, address].filter(Boolean);
    return parts.join(' ');
}

/**
 * 格式化邮政编码
 * @param code 邮政编码
 * @returns 格式化后的邮政编码
 */
export function formatPostalCode(code: string): string {
    if (!code) return '';

    // 中国邮政编码为6位数字
    const match = code.match(/^\d{6}$/);
    return match ? code : '';
}

// ==================== 电话号码格式化 ====================

/**
 * 格式化手机号码
 * @param phone 手机号码
 * @param mask 是否掩码处理中间4位
 * @returns 格式化后的手机号码
 */
export function formatPhoneNumber(phone: string, mask: boolean = false): string {
    if (!phone) return '';

    // 清除非数字字符
    const cleaned = phone.replace(/\D/g, '');

    // 中国手机号格式：1xx xxxx xxxx
    if (cleaned.length !== 11 || !cleaned.startsWith('1')) {
        return phone; // 不是有效的中国手机号，返回原值
    }

    if (mask) {
        // 掩码处理：135 **** 8888
        return `${cleaned.substring(0, 3)} **** ${cleaned.substring(7)}`;
    } else {
        // 正常格式化：135 1234 5678
        return `${cleaned.substring(0, 3)} ${cleaned.substring(3, 7)} ${cleaned.substring(7)}`;
    }
}

/**
 * 格式化固定电话
 * @param phone 固定电话
 * @returns 格式化后的固定电话
 */
export function formatLandlineNumber(phone: string): string {
    if (!phone) return '';

    // 清除非数字字符
    const cleaned = phone.replace(/\D/g, '');

    // 处理区号
    if (cleaned.length >= 10) {
        // 假设前3-4位是区号
        const areaCode = cleaned.length === 10 ? cleaned.substring(0, 3) : cleaned.substring(0, 4);
        const restNumber = cleaned.length === 10 ? cleaned.substring(3) : cleaned.substring(4);
        return `(${areaCode}) ${restNumber}`;
    }

    return phone; // 不是有效的固定电话，返回原值
}

// ==================== 身份证号码格式化 ====================

/**
 * 格式化身份证号码
 * @param idCard 身份证号码
 * @param mask 是否掩码处理
 * @returns 格式化后的身份证号码
 */
export function formatIdCard(idCard: string, mask: boolean = false): string {
    if (!idCard) return '';

    // 清除空格
    const cleaned = idCard.replace(/\s/g, '');

    // 检查是否是有效的身份证号（18位或15位）
    if (!/^\d{15}$|^\d{17}[\dXx]$/.test(cleaned)) {
        return idCard; // 不是有效的身份证号，返回原值
    }

    if (mask) {
        // 掩码处理：前6位和后4位可见，中间用*替代
        const prefix = cleaned.substring(0, 6);
        const suffix = cleaned.substring(cleaned.length - 4);
        const maskLength = cleaned.length - 10;
        const maskedPart = '*'.repeat(maskLength);
        return `${prefix}${maskedPart}${suffix}`;
    } else {
        // 正常格式化：分组显示
        if (cleaned.length === 18) {
            return `${cleaned.substring(0, 6)} ${cleaned.substring(6, 14)} ${cleaned.substring(14)}`;
        } else {
            return `${cleaned.substring(0, 6)} ${cleaned.substring(6)}`;
        }
    }
}

// ==================== 银行卡号格式化 ====================

/**
 * 格式化银行卡号
 * @param cardNumber 银行卡号
 * @param mask 是否掩码处理
 * @returns 格式化后的银行卡号
 */
export function formatBankCard(cardNumber: string, mask: boolean = false): string {
    if (!cardNumber) return '';

    // 清除非数字字符
    const cleaned = cardNumber.replace(/\D/g, '');

    if (cleaned.length < 12) {
        return cardNumber; // 不是有效的银行卡号，返回原值
    }

    if (mask) {
        // 掩码处理：只显示前4位和后4位
        const prefix = cleaned.substring(0, 4);
        const suffix = cleaned.substring(cleaned.length - 4);
        const maskLength = cleaned.length - 8;
        const maskedPart = '*'.repeat(maskLength);
        return `${prefix} ${maskedPart} ${suffix}`;
    } else {
        // 正常格式化：每4位分组
        const groups = [];
        for (let i = 0; i < cleaned.length; i += 4) {
            groups.push(cleaned.substring(i, i + 4));
        }
        return groups.join(' ');
    }
}

// ==================== 其他格式化 ====================

/**
 * 格式化性别
 * @param gender 性别代码（0: 未知, 1: 男, 2: 女）
 * @returns 格式化后的性别文本
 */
export function formatGender(gender: number | string): string {
    const genderMap: Record<string, string> = {
        '0': '未知',
        '1': '男',
        '2': '女'
    };

    return genderMap[String(gender)] || '未知';
}

/**
 * 格式化布尔值
 * @param value 布尔值
 * @param trueText 为true时显示的文本
 * @param falseText 为false时显示的文本
 * @returns 格式化后的文本
 */
export function formatBoolean(value: boolean | number | string, trueText: string = '是', falseText: string = '否'): string {
    if (value === true || value === 1 || value === '1' || value === 'true' || value === 'yes' || value === 'Y') {
        return trueText;
    }
    return falseText;
}

/**
 * 格式化列表为逗号分隔的字符串
 * @param list 列表
 * @param separator 分隔符
 * @returns 格式化后的字符串
 */
export function formatList(list: any[], separator: string = ', '): string {
    if (!list || !Array.isArray(list)) return '';
    return list.filter(Boolean).join(separator);
}

/**
 * 格式化数字范围
 * @param min 最小值
 * @param max 最大值
 * @param options 选项
 * @returns 格式化后的范围字符串
 */
export function formatRange(
    min: number | string,
    max: number | string,
    options: {
        separator?: string;
        prefix?: string;
        suffix?: string;
        formatFunc?: (value: number) => string;
    } = {}
): string {
    const minNum = Number(min);
    const maxNum = Number(max);

    if (isNaN(minNum) || isNaN(maxNum)) return '';

    const {
        separator = '~',
        prefix = '',
        suffix = '',
        formatFunc = (value) => value.toString()
    } = options;

    return `${prefix}${formatFunc(minNum)}${separator}${formatFunc(maxNum)}${suffix}`;
}


// ==================== 导出 ====================
export default {
    // 日期时间格式化
    formatDate,
    formatRelativeTime,
    formatFriendlyDate,
    formatDateToISO,

    // 数字格式化
    formatNumber,
    formatCurrency,
    formatPercent,
    formatPresentColor,

    // 文本格式化
    truncateText,
    capitalizeFirstLetter,
    toCamelCase,
    toPascalCase,
    toSnakeCase,
    toKebabCase,

    // 文件大小格式化
    formatFileSize,

    // 地址格式化
    formatChineseAddress,
    formatPostalCode,

    // 电话号码格式化
    formatPhoneNumber,
    formatLandlineNumber,

    // 身份证号码格式化
    formatIdCard,

    // 银行卡号格式化
    formatBankCard,

    // 其他格式化
    formatGender,
    formatBoolean,
    formatList,
    formatRange
};