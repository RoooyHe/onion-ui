// src/types/router.d.ts
export interface MenuItem {
    id?: number
    name?: string
    path?: string
    component?: string
    permName?: string
    permKey?: string
    icon?: string
    type?: number
    children?: MenuItem[]
    meta?: RouteMeta
}

export interface RouteMeta {
    title?: string
    icon?: string
    requiresAuth?: boolean
    affix?: boolean
    permKey?: string
    [key: string]: any
}

export interface DynamicRouteConfig {
    path: string
    name?: string
    component: () => Promise<any>
    meta?: RouteMeta
    children?: DynamicRouteConfig[]
}
