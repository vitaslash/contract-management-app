import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/views/RegisterView.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/contracts',
    name: 'contracts',
    component: () => import('@/views/ContractsView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/contracts/:id',
    name: 'contract-detail',
    component: () => import('@/views/ContractDetailView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/contracts/:id/edit',
    name: 'contract-edit',
    component: () => import('@/views/ContractEditView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/contracts/create',
    name: 'contract-create',
    component: () => import('@/views/ContractCreateView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/documents',
    name: 'documents',
    component: () => import('@/views/DocumentsView.vue'),
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Navigation guards
router.beforeEach(async (to, from, next) => {
  const userStore = useUserStore()

  // Если требуется авторизация, но токена нет - проверяем
  if (to.meta.requiresAuth && !userStore.token) {
    await userStore.checkAuth()

    // Если после проверки токена все равно нет - перенаправляем на вход
    if (!userStore.token) {
      return next('/login')
    }
  }

  // Если страница только для гостей, но токен есть - перенаправляем на дашборд
  if (to.meta.requiresGuest && userStore.token) {
    return next('/dashboard')
  }

  next()
})

export default router
