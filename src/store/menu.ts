// @/store/modules/menu.ts
import {defineStore} from 'pinia'
import {treePermissions} from '@/api/system/premission'
import {convertPermissionsToMenuItems, generateRoutes} from '@/router/router-utils'
import type {PermissionItem} from '@/types/system/permission'

interface MenuState {
    menuTree: PermissionItem[]
    hasMenu: boolean
    routes: any[]
    isMenuLoading: boolean      // 新增：防止重复加载
    isMenuLoaded: boolean       // 新增：标记是否已加载完成
    flatMenus: PermissionItem[] // 新增：扁平化菜单，便于查找
}

export const useMenuStore = defineStore('menu', {
    state: (): MenuState => ({
        menuTree: [],
        hasMenu: false,
        routes: [],
        isMenuLoading: false,
        isMenuLoaded: false,
        flatMenus: []
    }),

    persist: {
        enabled: true,
        strategies: [
            {
                key: 'menu_store',
                storage: localStorage,
                paths: ['menuTree', 'hasMenu', 'isMenuLoaded', 'flatMenus']
            }
        ]
    },

    getters: {
        getMenuTree: (state): PermissionItem[] => state.menuTree,
        getRoutes: (state): any[] => state.routes,
        // 新增：获取扁平化菜单
        getFlatMenus: (state): PermissionItem[] => state.flatMenus
    },

    actions: {
        /**
         * 获取菜单树 - 优化版本
         */
        async fetchMenuTree(): Promise<PermissionItem[]> {
            // 防止重复加载：如果正在加载中，等待完成
            if (this.isMenuLoading) {
                console.log('菜单正在加载中，等待完成...')
                return new Promise((resolve) => {
                    const checkLoaded = () => {
                        if (!this.isMenuLoading) {
                            resolve(this.menuTree)
                        } else {
                            setTimeout(checkLoaded, 50)
                        }
                    }
                    checkLoaded()
                })
            }

            // 如果已经加载完成，直接返回缓存数据
            if (this.isMenuLoaded && this.menuTree.length > 0) {
                console.log('菜单已加载，返回缓存数据')
                return this.menuTree
            }

            try {
                console.group('获取菜单树')
                console.log('开始请求菜单数据...')

                // 设置加载状态
                this.isMenuLoading = true
                this.isMenuLoaded = false

                // 获取权限列表
                const response = await treePermissions()
                console.log('API响应:', response)
                console.log('菜单数据详情:', JSON.stringify(response.data, null, 2))

                // 检查响应结构
                if (response.code === 200) {
                    // 过滤掉 type=3 的菜单项，并只保留前两层结构
                    const filterAndLimitLevels = (menus, level = 1) => {
                        return menus
                            .map(item => {
                                // 只保留前两层，第三层及以下的 children 设为空数组
                                if (level < 2 && item.children && item.children.length > 0) {
                                    return {
                                        ...item,
                                        children: filterAndLimitLevels(item.children, level + 1)
                                    }
                                } else {
                                    // 第二层及以下的节点，移除 children 或设为空数组
                                    return {
                                        ...item,
                                        children: []
                                    }
                                }
                            })
                    }
                    this.menuTree = filterAndLimitLevels(response.data) || []
                    this.hasMenu = true
                    this.isMenuLoaded = true

                    // 生成扁平化菜单
                    this.flatMenus = this.flattenMenus(this.menuTree)

                    console.log('菜单树获取成功，共', this.menuTree.length, '个顶级菜单')
                    console.log('扁平化菜单数量:', this.flatMenus.length)
                    console.groupEnd()

                    return this.menuTree
                } else {
                    throw new Error(response.message || '获取菜单失败')
                }
            } catch (error) {
                console.error('获取菜单树失败:', error)
                this.menuTree = []
                this.hasMenu = false
                this.flatMenus = []
                this.isMenuLoaded = false // 失败时重置加载状态
                throw error
            } finally {
                // 重置加载状态
                this.isMenuLoading = false
            }
        },

        /**
         * 生成路由 - 优化版本
         */
        generateRoutes(): any[] {
            try {
                console.group('开始生成路由')

                // 如果菜单未加载，先加载菜单
                if (!this.isMenuLoaded || !this.menuTree || this.menuTree.length === 0) {
                    console.warn('菜单未加载，先执行加载...')
                    return []
                }

                console.log('当前菜单树:', JSON.parse(JSON.stringify(this.menuTree)))

                const menuItems = convertPermissionsToMenuItems(this.menuTree)
                console.log('转换后的菜单项:', JSON.parse(JSON.stringify(menuItems)))

                this.routes = generateRoutes(menuItems)
                console.log('最终路由列表数量:', this.routes.length)
                console.groupEnd()

                return this.routes
            } catch (error) {
                console.error('生成路由失败:', error)
                this.routes = []
                return []
            }
        },

        /**
         * 扁平化菜单树 - 新增方法
         */
        flattenMenus(menus: PermissionItem[]): PermissionItem[] {
            const result: PermissionItem[] = []

            const traverse = (items: PermissionItem[]) => {
                items.forEach(item => {
                    result.push(item)
                    if (item.children && item.children.length > 0) {
                        traverse(item.children)
                    }
                })
            }

            traverse(menus)
            return result
        },

        /**
         * 查找菜单项 - 新增实用方法
         */
        findMenuByPath(path: string): PermissionItem | undefined {
            return this.flatMenus.find(menu => menu.path === path)
        },

        /**
         * 查找菜单项 - 通过权限key
         */
        findMenuByPermKey(permKey: string): PermissionItem | undefined {
            return this.flatMenus.find(menu => menu.key === permKey)
        },

        /**
         * 清除菜单缓存 - 重要！登出时调用
         */
        clearMenuCache(): void {
            console.log('清除菜单缓存')
            this.menuTree = []
            this.hasMenu = false
            this.routes = []
            this.isMenuLoading = false
            this.isMenuLoaded = false
            this.flatMenus = []
        },

        /**
         * 手动设置已加载状态 - 特殊场景使用
         */
        setMenuLoaded(loaded: boolean = true): void {
            this.isMenuLoaded = loaded
            if (!loaded) {
                this.isMenuLoading = false
            }
        }
    }
})