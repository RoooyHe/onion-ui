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
    // 如果使用 TypeScript
    // ['@babel/preset-typescript'],

    // 如果使用 JSX
    // ['@babel/preset-react']
  ],
  plugins: [
    // Vue 3 JSX 支持
    // '@vue/babel-plugin-jsx',

    // 其他必要的插件
    '@babel/plugin-proposal-optional-chaining',
    '@babel/plugin-proposal-nullish-coalescing-operator',
    '@babel/plugin-proposal-class-properties'
  ]
}
