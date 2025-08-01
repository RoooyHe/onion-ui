// vite.config.ts
import {defineConfig} from 'vite'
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
export default defineConfig({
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
                './src/composables',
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
            '@composables': resolve(__dirname, 'src/composables'),
            '@layout': resolve(__dirname, 'src/layout'),
            '@router': resolve(__dirname, 'src/router'),
            '@store': resolve(__dirname, 'src/store'),
            '@styles': resolve(__dirname, 'src/styles'),
            '@utils': resolve(__dirname, 'src/utils'),
            '@views': resolve(__dirname, 'src/views'),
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
        port: 3000,
        open: true,
        //https: false,
        proxy: {
            '/api': {
                target: 'http://localhost:9199',
                changeOrigin: true,
                secure: false,
                rewrite: (path) => path.replace(/^\/api/, ''),
            },
            '/auth': {
                target: 'http://localhost:9199',
                changeOrigin: true,
                secure: false,
            },
            '/logout': {
                target: 'http://localhost:9199',
                changeOrigin: true,
                secure: false,
            },
            '/register': {
                target: 'http://localhost:9199',
                changeOrigin: true,
                secure: false,
            },
            '/system': {
                target: 'http://localhost:9199',
                changeOrigin: true,
                secure: false,
            },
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
})
