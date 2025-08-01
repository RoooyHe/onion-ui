// src/env.d.ts
/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_API_BASE_URL: string
    readonly VITE_DJANGO_BASE_URL: string
    // 可以添加更多环境变量类型定义
    readonly VITE_APP_TITLE: string
    // ...
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}
