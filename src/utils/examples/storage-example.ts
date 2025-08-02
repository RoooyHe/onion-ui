// src/utils/examples/storage-example.ts
/**
 * 存储工具类使用示例
 * 本文件仅作为示例，展示如何使用storage工具类
 */

import { localStore, sessionStore, createLocalStore } from '../storage';

// ==================== 基本用法 ====================

// 存储数据（默认不过期）
localStore.set('user', { id: 1, name: 'Admin' });

// 获取数据
const user = localStore.get<{ id: number, name: string }>('user');
console.log('用户信息:', user);

// 检查是否存在
const hasUser = localStore.has('user');
console.log('是否存在用户信息:', hasUser);

// 移除数据
localStore.remove('user');

// ==================== 设置过期时间 ====================

// 存储带过期时间的数据（1小时后过期）
localStore.set('token', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...', {
  expires: 60 * 60 * 1000 // 1小时（毫秒）
});

// 获取过期时间
const tokenExpiration = localStore.getExpiration('token');
console.log('Token过期时间:', tokenExpiration ? new Date(tokenExpiration) : '无过期时间');

// 更新过期时间
localStore.setExpiration('token', 2 * 60 * 60 * 1000); // 延长到2小时

// ==================== 使用命名空间 ====================

// 使用默认命名空间
localStore.set('settings', { theme: 'dark', fontSize: 14 });

// 使用自定义命名空间
localStore.set('settings', { language: 'zh-CN' }, { namespace: 'preferences' });

// 获取不同命名空间的数据
const appSettings = localStore.get('settings'); // 默认命名空间
const prefSettings = localStore.get('settings', { namespace: 'preferences' });

console.log('应用设置:', appSettings);
console.log('偏好设置:', prefSettings);

// 创建特定命名空间的存储实例
const userStore = createLocalStore('user');
userStore.set('profile', { name: 'Admin', role: 'admin' });
const profile = userStore.get('profile');
console.log('用户配置文件:', profile);

// ==================== 加密存储 ====================

// 存储加密数据
localStore.set('secret', { apiKey: '12345', password: 'secure' }, {
  encrypt: true
});

// 获取加密数据（需要指定加密选项）
const secret = localStore.get('secret', { encrypt: true });
console.log('解密后的秘密:', secret);

// ==================== 批量操作 ====================

// 清除所有数据
// localStore.clear(); // 谨慎使用

// 清除特定命名空间的数据
localStore.clear('preferences');

// 清除过期数据
const clearedCount = localStore.clearExpired();
console.log('清除的过期项数量:', clearedCount);

// 获取存储使用情况
const usage = localStore.getUsage();
console.log('存储使用情况:', usage);

// 遍历所有项
localStore.forEach((key, value, fullKey) => {
  console.log(`键: ${key}, 值:`, value, `完整键: ${fullKey}`);
});

// ==================== 会话存储 ====================

// 使用sessionStorage（页面关闭后自动清除）
sessionStore.set('currentPage', 'dashboard');
const currentPage = sessionStore.get<string>('currentPage');
console.log('当前页面:', currentPage);

// ==================== 实际应用场景 ====================

// 存储用户登录状态
function saveUserSession(userData: any, rememberMe: boolean) {
  const storage = rememberMe ? localStore : sessionStore;
  const expires = rememberMe ? 7 * 24 * 60 * 60 * 1000 : undefined; // 记住我则7天过期

  storage.set('userSession', userData, { expires });
}

// 获取用户会话
function getUserSession() {
  // 先尝试从sessionStorage获取
  let session = sessionStore.get('userSession');

  // 如果不存在，再尝试从localStorage获取
  if (!session) {
    session = localStore.get('userSession');
  }

  return session;
}

// 清除用户会话
// 示例使用
saveUserSession({ id: 1, username: 'admin' }, true);
const session = getUserSession();
console.log('用户会话:', session);
