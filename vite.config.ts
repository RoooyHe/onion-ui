// vite.config.ts
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import { resolve } from 'path'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import Icons from 'unplugin-icons/vite'
import IconsResolver from 'unplugin-icons/resolver'
import UnoCSS from 'unocss/vite'
import mkcert from 'vite-plugin-mkcert'
import vueSetupExtend from 'vite-plugin-vue-setup-extend'
import compression from 'vite-plugin-compression'
import { visualizer } from 'rollup-plugin-visualizer'
import Inspect from 'vite-plugin-inspect'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // 加载环境变量
  const env = loadEnv(mode, process.cwd(), '')

  const VITE_API_BASE_URL = env.VITE_API_BASE_URL || 'http://47.110.66.25:17777'
  const VITE_DJANGO_BASE_URL = env.VITE_DJANGO_BASE_URL || 'http://47.110.66.25:17777'
  const VITE_DROP_CONSOLE = env.VITE_DROP_CONSOLE === 'true'
  const VITE_DROP_DEBUGGER = env.VITE_DROP_DEBUGGER === 'true'
  const VITE_HTTPS = env.VITE_HTTPS === 'true'
  
  const plugins = [
    vue(),
    vueJsx(),
    vueSetupExtend(),

    // 自动导入
    AutoImport({
      imports: [
        'vue',
        'vue-router',
        'pinia',
        '@vueuse/core',
      ],
      resolvers: [
        ElementPlusResolver(),
        IconsResolver({
          prefix: 'Icon',
        }),
      ],
      dts: './src/types/auto-imports.d.ts',
      dirs: [
        './src/composable',
        './src/utils',
        './src/store',
        './src/hooks',
      ],
      eslintrc: {
        enabled: true,
        filepath: './.eslintrc-auto-import.json',
        globalsPropValue: true,
      },
    }),

    // 组件自动导入
    Components({
      resolvers: [
        ElementPlusResolver({
          importStyle: 'sass',
        }),
        IconsResolver({
          enabledCollections: ['ep', 'mdi'],
        }),
      ],
      dts: './src/types/components.d.ts',
      dirs: [
        './src/components',
      ],
    }),

    Icons({
      autoInstall: true,
      compiler: 'vue3',
    }),

    UnoCSS(),
    
    // 开发环境插件
    Inspect(),
  ]

  // 根据环境变量决定是否启用 HTTPS
  if (VITE_HTTPS) {
    plugins.push(mkcert())
  }

  // 生产环境插件
  if (mode === 'production') {
    plugins.push(
      compression({
        algorithm: 'gzip',
        ext: '.gz',
        threshold: 10240, // 10kb以上的文件才会被压缩
        deleteOriginFile: false,
      }),
      compression({
        algorithm: 'brotliCompress',
        ext: '.br',
        threshold: 10240,
        deleteOriginFile: false,
      })
    )
  }

  // 分析构建产物
  if (mode === 'analyze') {
    plugins.push(
      visualizer({
        filename: 'dist/stats.html',
        open: true,
        gzipSize: true,
        brotliSize: true,
      })
    )
  }

  return {
    base: env.VITE_PUBLIC_PATH || './',
    define: {
      'process.env': {},
      __APP_VERSION__: JSON.stringify(env.VITE_APP_VERSION),
    },

    plugins,

    resolve: {
      alias: {
        '@': resolve(__dirname, 'src'),
        '@api': resolve(__dirname, 'src/api'),
        '@assets': resolve(__dirname, 'src/assets'),
        '@components': resolve(__dirname, 'src/components'),
        '@composable': resolve(__dirname, 'src/composable'),
        '@hooks': resolve(__dirname, 'src/hooks'),
        '@layout': resolve(__dirname, 'src/layout'),
        '@router': resolve(__dirname, 'src/router'),
        '@store': resolve(__dirname, 'src/store'),
        '@styles': resolve(__dirname, 'src/styles'),
        '@utils': resolve(__dirname, 'src/utils'),
        '@views': resolve(__dirname, 'src/views'),
        '@config': resolve(__dirname, 'src/config'),
        '@types': resolve(__dirname, 'src/types'),
      },
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue'],
    },

    css: {
      preprocessorOptions: {
        scss: {
          additionalData: `@use "@/styles/variables.scss" as *;`,
        },
      },
      devSourcemap: true,
    },

    server: {
      host: '0.0.0.0',
      port: parseInt(env.VITE_PORT) || 7777,
      open: true,
      https: VITE_HTTPS,
      cors: true,
      proxy: {
        '/api': {
          target: VITE_API_BASE_URL,
          changeOrigin: true,
          secure: false,
          //rewrite: (path) => path.replace(/^\/api/, ''),
        },
        '/auth': {
          target: VITE_API_BASE_URL,
          changeOrigin: true,
          secure: false,
        },
        '/django-api': {
          target: VITE_DJANGO_BASE_URL,
          changeOrigin: true,
          secure: false,
          //rewrite: (path) => path.replace(/^\/django-api/, ''),
        }
      },
    },

    build: {
      outDir: 'dist',
      assetsDir: 'static',
      sourcemap: mode === 'analyze',
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: VITE_DROP_CONSOLE,
          drop_debugger: VITE_DROP_DEBUGGER,
        },
      },
      rollupOptions: {
        output: {
          chunkFileNames: 'static/js/[name]-[hash].js',
          entryFileNames: 'static/js/[name]-[hash].js',
          assetFileNames: 'static/[ext]/[name]-[hash].[ext]',
          manualChunks: {
            vue: ['vue', 'vue-router', 'pinia'],
            elementPlus: ['element-plus'],
            echarts: ['echarts'],
            utils: ['axios', 'nprogress', 'screenfull'],
          },
        },
      },
      chunkSizeWarningLimit: 2000,
      // 启用CSS代码分割
      cssCodeSplit: true,
      // 启用CSS最小化
      cssMinify: true,
      // 启用gzip压缩
      reportCompressedSize: true,
      // 启用构建时间报告
      emptyOutDir: true,
    },

    optimizeDeps: {
      include: [
        'vue',
        'vue-router',
        'pinia',
        'axios',
        'element-plus',
        'echarts',
        '@vueuse/core',
        'nprogress',
        'screenfull',
      ],
      exclude: [],
    },

    // 预构建缓存控制
    cacheDir: 'node_modules/.vite',
  }
})