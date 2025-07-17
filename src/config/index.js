// 应用配置
export const APP_CONFIG = {
  // 应用名称
  name: '麦进数据中台',
  // 版本号
  version: '1.0.0',
  // API基础路径
  apiBaseUrl: process.env.VUE_APP_API_BASE_URL || '/api',
  // 默认页面
  defaultPage: 'welcome',
  // 菜单配置
  menu: {
    // 缓存时间（毫秒）
    cacheTime: 5 * 60 * 1000,
    // 自动刷新间隔（毫秒）
    refreshInterval: 0
  }
}

// 路由配置
export const ROUTE_CONFIG = {
  // 登录页路径
  login: '/login',
  // 主页路径
  home: '/',
  // 404页面路径
  notFound: '/404'
}

// 主题配置
export const THEME_CONFIG = {
  // 主色调
  primaryColor: '#409EFF',
  // 侧边栏背景色
  sidebarBg: '#304156',
  // 侧边栏文字颜色
  sidebarTextColor: '#fff',
  // 侧边栏激活文字颜色
  sidebarActiveTextColor: '#409EFF'
}

// 表格配置
export const TABLE_CONFIG = {
  // 默认每页条数
  pageSize: 10,
  // 每页条数选项
  pageSizes: [10, 20, 50, 100],
  // 是否显示序号
  showIndex: true,
  // 是否显示选择框
  showSelection: false
} 