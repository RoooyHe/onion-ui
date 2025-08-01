// src/types/index.ts
/**
 * 项目根类型定义索引文件
 * 统一导出所有模块的类型定义
 */

// ==================== 通用API类型 ====================
export * from './answer.ts'

// ==================== 业务模块类型 ====================
// 按模块组织，避免命名冲突
export * as customer from './customer'

// ==================== 其他模块类型 ====================
// 随着项目扩展，可以在这里添加其他模块
// export * as product from './product'
// export * as order from './order'
// export * as user from './user'
