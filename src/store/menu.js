import {defineStore} from 'pinia'
import {ref, computed} from 'vue'
import request from '@/api/request'
import {useUserStore} from '@/store/user'
import {APP_CONFIG} from '@/config'

export const useMenuStore = defineStore('menu', () => {
    const menuTree = ref([])
    const loading = ref(false)
    const lastFetchTime = ref(0)
    const cacheExpireTime = APP_CONFIG.menu.cacheTime

    const hasMenu = computed(() => menuTree.value.length > 0)
    const flatMenus = computed(() => {
        const flatten = (menus, result = []) => {
            menus.forEach(menu => {
                result.push(menu)
                if (menu.children && menu.children.length > 0) {
                    flatten(menu.children, result)
                }
            })
            return result
        }
        return flatten(menuTree.value)
    })

    const fetchMenuTree = async (force = false) => {
        const now = Date.now()
        if (!force && hasMenu.value && (now - lastFetchTime.value) < cacheExpireTime) {
            return menuTree.value
        }
        loading.value = true
        try {

            const response = await request.get('/api/v1/sys/perm/list')
            if (response.data.code === 200) {
                const userStore = useUserStore()
                console.log(userStore.permissions)
                // 只保留 type=1/2
                const menus = response.data.data.filter(item => item.type === 1 || item.type === 2)
                // 按权限过滤
                const filtered = filterMenuByPerm(menus, userStore.permissions)
                console.log(filtered)
                menuTree.value = buildTree(filtered)
                console.log(menuTree.value)
                lastFetchTime.value = now
                return menuTree.value
            } else {
                throw new Error(response.data.message || '获取菜单失败')
            }
        } catch (error) {
            console.error('获取菜单失败:', error)
            menuTree.value = []
            throw error
        } finally {
            loading.value = false
        }
    }

    const clearMenuCache = () => {
        menuTree.value = []
        lastFetchTime.value = 0
    }

    const findMenuByPath = (path) => {
        return flatMenus.value.find(menu => menu.path === path)
    }

    function filterMenuByPerm(menus, permissions) {
        return menus.filter(menu => {
            return !!(!menu.permKey || permissions.includes(menu.permKey) || permissions.includes('*'));
        })
    }

    // 组装树形结构，type=1为目录，type=2为菜单
    function buildTree(list) {
      // 先对原始 list 按 sort 排序
      list = list.slice().sort((a, b) => (a.sort || 0) - (b.sort || 0))
      const map = {}
      list.forEach(item => {
          map[item.id] = {...item, children: []}
      })
      const tree = []
      list.forEach(item => {
          if (item.parentId && map[item.parentId]) {
              map[item.parentId].children.push(map[item.id])
          } else {
              tree.push(map[item.id])
          }
      })
      // 对每个 children 也排序
      function sortChildren(node) {
          if (node.children && node.children.length > 0) {
              node.children.sort((a, b) => (a.sort || 0) - (b.sort || 0))
              node.children.forEach(sortChildren)
          }
      }
      tree.forEach(sortChildren)
      // 只保留有子节点的目录和所有菜单
      return tree.map(node => {
          if (node.type === 1) {
              node.children = node.children.filter(child => child.type === 2)
              return node.children.length > 0 ? node : null
          } else if (node.type === 2) {
              return node
          }
          return null
      }).filter(Boolean)
  }

    return {
        menuTree, loading, hasMenu, flatMenus, fetchMenuTree, clearMenuCache, findMenuByPath
    }
})