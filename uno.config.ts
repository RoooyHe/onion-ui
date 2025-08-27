// uno.config.ts
import { defineConfig, presetAttributify, presetUno, presetIcons, presetTypography, presetWebFonts, transformerDirectives, transformerVariantGroup } from 'unocss'

export default defineConfig({
    presets: [
        presetUno(),
        presetAttributify(),
        presetIcons({
            scale: 1.2,
            warn: true,
            extraProperties: {
                'display': 'inline-block',
                'vertical-align': 'middle',
            },
        }),
        presetTypography(),
        presetWebFonts({
            fonts: {
                sans: 'Inter',
                mono: 'DM Mono',
            },
        }),
    ],
    transformers: [
        transformerDirectives(),
        transformerVariantGroup(),
    ],
    theme: {
        colors: {
            primary: '#409eff',
            success: '#67c23a',
            warning: '#e6a23c',
            danger: '#f56c6c',
            info: '#909399',
            // 扩展颜色变体
            'primary-light': '#a0cfff',
            'primary-dark': '#337ecc',
            'success-light': '#b3e19d',
            'success-dark': '#529b2e',
            'warning-light': '#f3d19e',
            'warning-dark': '#b88230',
            'danger-light': '#fab6b6',
            'danger-dark': '#c45656',
            'info-light': '#c8c9cc',
            'info-dark': '#73767a',
        },
        breakpoints: {
            'sm': '640px',
            'md': '768px',
            'lg': '1024px',
            'xl': '1280px',
            '2xl': '1536px',
        },
    },
    shortcuts: {
        // 布局相关
        'flex-center': 'flex items-center justify-center',
        'flex-between': 'flex items-center justify-between',
        'flex-col-center': 'flex flex-col items-center justify-center',
        'absolute-center': 'absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2',
        'grid-center': 'grid place-items-center',
        
        // 按钮相关
        'btn': 'px-4 py-2 rounded transition-colors duration-200 focus:outline-none',
        'btn-primary': 'btn bg-primary text-white hover:bg-primary-dark',
        'btn-success': 'btn bg-success text-white hover:bg-success-dark',
        'btn-warning': 'btn bg-warning text-white hover:bg-warning-dark',
        'btn-danger': 'btn bg-danger text-white hover:bg-danger-dark',
        'btn-info': 'btn bg-info text-white hover:bg-info-dark',
        'btn-outline': 'btn bg-transparent border border-solid',
        
        // 卡片相关
        'card': 'bg-white rounded-lg shadow-md p-4',
        'card-hover': 'card hover:shadow-lg transition-shadow duration-200',
        
        // 文本相关
        'text-ellipsis': 'whitespace-nowrap overflow-hidden text-ellipsis',
        'text-ellipsis-2': 'overflow-hidden text-ellipsis line-clamp-2',
    },
    rules: [
        // 自定义规则
        ['text-shadow', { 'text-shadow': '1px 1px 2px rgba(0,0,0,0.1)' }],
        [/^text-shadow-(.+)$/, ([, d]) => ({ 'text-shadow': `1px 1px 2px ${d}` })],
        ['transition-base', { 'transition': 'all 0.3s ease-in-out' }],
    ],
    safelist: [
        // 安全列表，确保这些类始终可用
        'hidden', 'block', 'flex', 'grid',
        ...['primary', 'success', 'warning', 'danger', 'info'].flatMap(
            color => [`bg-${color}`, `text-${color}`, `border-${color}`]
        ),
    ],
})
