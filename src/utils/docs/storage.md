# 存储工具类使用文档

`storage.ts` 提供了对浏览器本地存储（localStorage 和 sessionStorage）的增强封装，支持过期时间、命名空间和简单加密等功能。

## 主要功能

- 基本的存储操作（获取、设置、删除、清空）
- 支持数据过期时间设置
- 支持命名空间，避免键名冲突
- 支持简单的数据加密（非敏感数据）
- 自动序列化和反序列化 JSON 数据
- 类型安全的 API
- 存储使用情况统计
- 过期数据自动清理

## 导入方式

```typescript
// 导入默认实例
import { localStore, sessionStore } from '@/utils/storage';

// 或从工具集中导入
import { localStore, sessionStore } from '@/utils';

// 创建自定义命名空间的存储实例
import { createLocalStore, createSessionStore } from '@/utils/storage';
```

## 基本用法

### 存储和获取数据

```typescript
// 存储数据
localStore.set('user', { id: 1, name: 'Admin' });

// 获取数据（支持泛型类型）
const user = localStore.get<{ id: number, name: string }>('user');

// 检查数据是否存在
if (localStore.has('user')) {
  console.log('用户数据存在');
}

// 删除数据
localStore.remove('user');
```

### 设置过期时间

```typescript
// 存储带过期时间的数据（1小时后过期）
localStore.set('token', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...', {
  expires: 60 * 60 * 1000 // 1小时（毫秒）
});

// 获取过期时间
const tokenExpiration = localStore.getExpiration('token');

// 更新过期时间
localStore.setExpiration('token', 2 * 60 * 60 * 1000); // 延长到2小时
```

### 使用命名空间

命名空间可以避免不同模块之间的键名冲突。

```typescript
// 使用默认命名空间
localStore.set('settings', { theme: 'dark' });

// 使用自定义命名空间
localStore.set('settings', { language: 'zh-CN' }, { namespace: 'preferences' });

// 获取不同命名空间的数据
const appSettings = localStore.get('settings'); // 默认命名空间
const prefSettings = localStore.get('settings', { namespace: 'preferences' });

// 创建特定命名空间的存储实例
const userStore = createLocalStore('user');
userStore.set('profile', { name: 'Admin', role: 'admin' });
```

### 加密存储

注意：此加密方法仅用于基本混淆，不适用于敏感数据。

```typescript
// 存储加密数据
localStore.set('secret', { apiKey: '12345' }, {
  encrypt: true
});

// 获取加密数据（需要指定加密选项）
const secret = localStore.get('secret', { encrypt: true });
```

### 批量操作

```typescript
// 清除所有数据
localStore.clear();

// 清除特定命名空间的数据
localStore.clear('preferences');

// 清除过期数据
const clearedCount = localStore.clearExpired();

// 获取存储使用情况
const usage = localStore.getUsage();
console.log(`项目数量: ${usage.itemCount}, 总大小: ${usage.totalSize} 字节`);

// 遍历所有项
localStore.forEach((key, value, fullKey) => {
  console.log(`键: ${key}, 值:`, value);
});
```

### 会话存储

sessionStorage 在页面会话结束时自动清除（关闭页面或标签页）。

```typescript
// 使用会话存储
sessionStore.set('currentPage', 'dashboard');
const currentPage = sessionStore.get<string>('currentPage');
```

## 实际应用场景

### 用户会话管理

```typescript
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
function clearUserSession() {
  sessionStore.remove('userSession');
  localStore.remove('userSession');
}
```

### 主题设置

```typescript
// 保存主题设置
function saveTheme(theme: 'light' | 'dark') {
  localStore.set('theme', theme);
}

// 获取主题设置
function getTheme(): 'light' | 'dark' {
  return localStore.get<'light' | 'dark'>('theme') || 'light';
}
```

### 表单数据自动保存

```typescript
// 保存表单数据（防止用户刷新页面丢失）
function saveFormData(formId: string, data: any) {
  sessionStore.set(`form:${formId}`, data);
}

// 获取保存的表单数据
function getFormData(formId: string): any {
  return sessionStore.get(`form:${formId}`);
}

// 清除表单数据
function clearFormData(formId: string) {
  sessionStore.remove(`form:${formId}`);
}
```

## 注意事项

1. 浏览器存储有容量限制（通常为 5-10MB）
2. 不要存储敏感信息（如密码、信用卡号等）
3. 存储的数据会被序列化为 JSON，因此不支持存储函数、Symbol 等非 JSON 数据
4. 提供的加密功能仅为基本混淆，不适用于敏感数据的保护
5. 定期清理过期数据可以避免存储空间不足
