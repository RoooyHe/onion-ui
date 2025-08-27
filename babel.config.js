// babel.config.js (Vite 项目)
module.exports = {
  presets: [
    [
      '@babel/preset-env',
      {
        // 设置目标浏览器
        targets: {
          browsers: [
            '> 1%',
            'last 2 versions',
            'not dead'
          ]
        },
        // 按需引入 polyfill
        useBuiltIns: 'usage',
        corejs: 3,
        // 不转换模块系统，让 ES modules 保持原样给 Vite 处理
        modules: false
      }
    ],
    // TypeScript 支持
    '@babel/preset-typescript'
  ],
  plugins: [
    // Vue 3 JSX 支持
    '@vitejs/plugin-vue-jsx',

    // 现代 JavaScript 特性支持
    '@babel/plugin-proposal-optional-chaining',
    '@babel/plugin-proposal-nullish-coalescing-operator',
    '@babel/plugin-proposal-class-properties',
    
    // 装饰器支持 (如果需要)
    ['@babel/plugin-proposal-decorators', { legacy: true }]
  ]
}
