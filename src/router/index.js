import { createRouter, createWebHistory } from 'vue-router'

// 路由规则
const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/',
    redirect: '/user'
  },
  {
    path: '/user',
    name: 'UserCenter',
    component: () => import('../components/Layout.vue'),
    meta: { title: '用户中心' },
    children: [
      {
        path: '',
        component: () => import('../views/user/UserCenter.vue')
      }
    ]
  },
  {
    path: '/tax',
    name: 'TaxModule',
    component: () => import('../components/Layout.vue'),
    meta: { title: '办税模块' },
    children: [
      {
        path: '',
        component: () => import('../views/tax/TaxModule.vue')
      },
      {
        path: 'annual',
        name: 'AnnualTax',
        component: () => import('../views/tax/AnnualTax.vue'),
        meta: { title: '综合年度汇算' }
      },
      {
        path: 'monthly',
        name: 'MonthlyTax',
        component: () => import('../views/tax/MonthlyTax.vue'),
        meta: { title: '月度汇算' }
      }
    ]
  },
  {
    path: '/special-deduction',
    name: 'SpecialDeduction',
    component: () => import('../components/Layout.vue'),
    meta: { title: '专项附加扣除' },
    children: [
      {
        path: '',
        component: () => import('../views/specialDeduction/SpecialDeduction.vue')
      }
    ]
  },
  {
    path: '/taxRecord',
    name: 'TaxRecordList',
    component: () => import('../components/Layout.vue'),
    meta: { title: '查税模块' },
    children: [
      {
        path: '',
        component: () => import('../views/taxRecord/TaxRecordList.vue')
      }
    ]
  },
  {
    path: '/policy',
    name: 'PolicyList',
    component: () => import('../components/Layout.vue'),
    meta: { title: '公众服务' },
    children: [
      {
        path: '',
        component: () => import('../views/policy/PolicyList.vue')
      },
      {
        path: 'detail/:id',
        name: 'PolicyDetail',
        component: () => import('../views/policy/PolicyDetail.vue'),
        meta: { title: '政策详情' }
      }
    ]
  },
  {
    path: '/guide',
    name: 'GuideManage',
    component: () => import('../components/Layout.vue'),
    meta: { title: '申报指引' },
    children: [
      {
        path: '',
        component: () => import('../views/guide/GuideManage.vue')
      }
    ]
  },
  {
    path: '/users',
    name: 'UserManagement',
    component: () => import('../components/Layout.vue'),
    meta: { title: '用户管理' },
    children: [
      {
        path: '',
        component: () => import('../views/admin/UserManagement.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  if (to.meta.title) {
    document.title = to.meta.title + ' - 税收管理后台'
  }
  
  // 检查是否需要登录
  const userInfo = localStorage.getItem('userInfo') || sessionStorage.getItem('userInfo')
  if (to.path !== '/login' && !userInfo) {
    next('/login')
  } else {
    next()
  }
})

export default router