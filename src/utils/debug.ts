// src/utils/debug.ts - 添加调试工具

/**
 * 打印当前所有路由
 */
export function printAllRoutes(): void {
    const router = (window as any).$router
    if (router) {
        console.group('📋 当前所有路由:')
        router.getRoutes().forEach((route: any) => {
            console.log(`路径: ${route.path}, 名称: ${route.name}, 元信息:`, route.meta)
        })
        console.groupEnd()
    }
}

/**
 * 检查路由是否存在
 * @param path 路径
 */
export function checkRouteExists(path: string): boolean {
    const router = (window as any).$router
    if (router) {
        return router.getRoutes().some((route: any) => route.path === path)
    }
    return false
}
