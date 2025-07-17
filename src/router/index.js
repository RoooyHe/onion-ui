import {createRouter, createWebHistory} from 'vue-router'
import LoginForm from '../components/LoginForm.vue'
import MainLayout from '../components/Layout.vue'
import WelcomePage from '@/views/WelcomePage.vue'
import { useMenuStore } from '@/store/menu'

const routes = [
    {path: '/login', component: LoginForm},
    {
        path: '/',
        name: 'MainLayout', // 添加 name
        component: MainLayout,
        children: [
          {
            path: '',
            name: 'WelcomePage',
            component: WelcomePage,
            meta: { title: '首页' }
          }
        ]
    },
    {
        path: '/:pathMatch(.*)*',
        redirect: '/'
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes,
})

router.beforeEach(async (to, from, next) => {
    const menuStore = useMenuStore()
    if (!menuStore.hasMenu) {
        await menuStore.fetchMenuTree()
        addDynamicRoutes(menuStore.menuTree)
    }
    next()
})

export function addDynamicRoutes(menus) {
    console.log(menus)
    menus.forEach(menu => {
        if (menu.type === 2 && menu.path && menu.component) {
            router.addRoute('MainLayout', {
                path: menu.path.replace(/^\//, ''), // 子路由不能以 / 开头
                name: menu.component,
                component: () => import(`@/views/${menu.component}.vue`),
                meta: {title: menu.permName, permKey: menu.permKey}
            })
        }
        if (menu.children && menu.children.length) {
            addDynamicRoutes(menu.children)
        }
    })
}

export default router