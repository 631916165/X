import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../store/auth'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/',
    component: () => import('../layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: () => import('../views/Dashboard.vue'),
        meta: { title: '仪表盘' }
      },
      {
        path: '/prop-firms',
        name: 'PropFirms',
        component: () => import('../views/PropFirms.vue'),
        meta: { title: 'Prop Firm 介绍' }
      },
      {
        path: '/prop-accounts',
        name: 'PropAccounts',
        component: () => import('../views/PropAccounts.vue'),
        meta: { title: 'Prop Firm 账号管理' }
      },
      {
        path: '/user-management',
        name: 'UserManagement',
        component: () => import('../views/UserManagement.vue'),
        meta: { title: '用户管理', requiresAdmin: true }
      },
      {
        path: '/mt5-monitor',
        name: 'MT5Monitor',
        component: () => import('../views/MT5Monitor.vue'),
        meta: { title: 'MT5跟单监控' }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../views/NotFound.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  
  // 检查是否需要认证
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login')
    return
  }
  
  // 检查是否需要游客状态（已登录用户不能访问登录页）
  if (to.meta.requiresGuest && authStore.isAuthenticated) {
    next('/')
    return
  }
  
  // 检查管理员权限
  if (to.meta.requiresAdmin && authStore.user?.role !== 'admin') {
    ElMessage.error('需要管理员权限')
    next('/')
    return
  }
  
  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - Prop Firm 管理系统`
  }
  
  next()
})

export default router
