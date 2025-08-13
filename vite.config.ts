// vite.config.ts
import {defineConfig, loadEnv} from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import {resolve} from 'path'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import {ElementPlusResolver} from 'unplugin-vue-components/resolvers'
import Icons from 'unplugin-icons/vite'
import IconsResolver from 'unplugin-icons/resolver'
import UnoCSS from 'unocss/vite'
import mkcert from 'vite-plugin-mkcert'
import vueSetupExtend from 'vite-plugin-vue-setup-extend'
import compression from 'vite-plugin-compression'
import {visualizer} from 'rollup-plugin-visualizer'

// 简化配置，直接导出而不用回调函数
export default defineConfig(({mode}) => {
    // 加载环境变量 - 这是正确的方式
    const env = loadEnv(mode, process.cwd(), '')

    const VITE_API_BASE_URL = env.VITE_API_BASE_URL || 'http://localhost:9199'
    const VITE_DJANGO_BASE_URL = env.VITE_DJANGO_BASE_URL || 'http://localhost:8099'
    return {
        base: './',

        plugins: [
            vue(),
            vueJsx(),
            vueSetupExtend(),

            // 自动导入
            AutoImport({
                imports: ['vue', 'vue-router', 'pinia'],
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
                ],
            }),

            // 组件自动导入
            Components({
                resolvers: [
                    ElementPlusResolver({
                        importStyle: 'sass',
                    }),
                    IconsResolver({
                        enabledCollections: ['ep'],
                    }),
                ],
                dts: './src/types/components.d.ts',
                dirs: [
                    './src/components',
                ],
            }),

            Icons({
                autoInstall: true,
            }),

            UnoCSS(),
            mkcert(),

            // 生产环境插件
            compression({
                algorithm: 'gzip',
                ext: '.gz',
            }),

            visualizer({
                filename: 'dist/stats.html',
                open: true,
                gzipSize: true,
                brotliSize: true,
            }),
        ],

        resolve: {
            alias: {
                '@': resolve(__dirname, 'src'),
                '@api': resolve(__dirname, 'src/api'),
                '@assets': resolve(__dirname, 'src/assets'),
                '@components': resolve(__dirname, 'src/components'),
                '@composable': resolve(__dirname, 'src/composable'),
                '@layout': resolve(__dirname, 'src/layout'),
                '@router': resolve(__dirname, 'src/router'),
                '@store': resolve(__dirname, 'src/store'),
                '@styles': resolve(__dirname, 'src/styles'),
                '@utils': resolve(__dirname, 'src/utils'),
                '@views': resolve(__dirname, 'src/views'),
                '@config': resolve(__dirname, 'src/config'),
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
            //https: false,
            proxy: {
                '/api': {
                    target: VITE_API_BASE_URL || 'http://localhost:9199',
                    changeOrigin: true,
                    secure: false,
                },
                '/auth': {
                    target: VITE_API_BASE_URL || 'http://localhost:9199',
                    changeOrigin: true,
                    secure: false,
                },
                '/django-api': {
                    target: VITE_DJANGO_BASE_URL || 'http://localhost:8099',
                    changeOrigin: true,
                    secure: false,
                }
            },
        },

        build: {
            outDir: 'dist',
            assetsDir: 'static',
            sourcemap: false,
            minify: 'terser',
            terserOptions: {
                compress: {
                    drop_console: true,
                    drop_debugger: true,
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
                        utils: ['axios'],
                    },
                },
            },
            chunkSizeWarningLimit: 2000,
        },

        optimizeDeps: {
            include: [
                'vue',
                'vue-router',
                'pinia',
                'axios',
                'element-plus',
                'echarts',
            ],
        },
    }
})
