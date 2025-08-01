// @/store/modules/menu.ts
import {defineStore} from 'pinia'
import {listPermissions} from '@/api/system/premission.ts'
import {generateRoutes, resetRouter} from '@/router/index.ts'
import type {PermissionItem} from '@/types/system/permission.ts'

interface MenuState {
    menuTree: PermissionItem[]
    hasMenu: boolean
    routes: any[]
}

export const useMenuStore = defineStore('menu', {
    state: (): MenuState => ({
        menuTree: [],
        hasMenu: false,
        routes: []
    }),

    getters: {
        getMenuTree: (state): PermissionItem[] => state.menuTree,
        getRoutes: (state): any[] => state.routes
    },

    actions: {
        /**
         * 获取菜单树
         */
        async fetchMenuTree(): Promise<void> {
            try {
                const response = await listPermissions()
                if (response.code === 200) {
                    this.menuTree = response.data || []
                    this.hasMenu = true
                } else {
                    throw new Error(response.msg || '获取菜单失败')
                }
            } catch (error) {
                console.error('获取菜单树失败:', error)
                throw error
            }
        },

        /**
         * 生成路由
         */
        generateRoutes(): any[] {
            this.routes = generateRoutes(this.menuTree)
            return this.routes
        },

        /**
         * 重置菜单状态
         */
        resetMenu(): void {
            this.menuTree = []
            this.hasMenu = false
            this.routes = []
            resetRouter()
        }
    }
})
