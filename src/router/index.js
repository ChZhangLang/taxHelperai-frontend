import { createRouter, createWebHistory } from 'vue-router'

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
        name: 'TaxModuleHome',
        component: () => import('../views/tax/TaxModule.vue'),
        meta: { title: '办税模块' }
      },
      {
        path: 'monthly',
        name: 'MonthlyTax',
        component: () => import('../views/tax/MonthlyTax.vue'),
        meta: { title: '月度预扣预缴' }
      },
      {
        path: 'annual',
        name: 'AnnualTax',
        component: () => import('../views/tax/AnnualTax.vue'),
        meta: { title: '年度汇算清缴' }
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
    name: 'TaxRecord',
    component: () => import('../components/Layout.vue'),
    meta: { title: '税收记录' },
    children: [
      {
        path: '',
        name: 'TaxRecordList',
        component: () => import('../views/taxRecord/TaxRecordList.vue'),
        meta: { title: '我的税收记录' }
      },
      {
        path: 'admin',
        name: 'TaxRecordAdmin',
        component: () => import('../views/taxRecord/TaxRecordAdmin.vue'),
        meta: { title: '税收管理', requiresAdmin: true }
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
  },
  {
    path: '/analysis',
    name: 'AnalysisCenter',
    component: () => import('../components/Layout.vue'),
    meta: { title: '税务数据分析中心' },
    children: [
      {
        path: '',
        name: 'AnalysisDashboard',
        component: () => import('../views/analysis/AnalysisDashboard.vue'),
        meta: { title: '数据分析中心' }
      },
      {
        path: 'report',
        name: 'TaxReport',
        component: () => import('../views/analysis/TaxReport.vue'),
        meta: { title: '税负分析报告' }
      }
    ]
  },
  {
    path: '/admin/dashboard',
    name: 'AdminDashboard',
    component: () => import('../components/Layout.vue'),
    meta: { title: '平台数据大屏', requiresAdmin: true },
    children: [
      {
        path: '',
        component: () => import('../views/admin/AdminDashboard.vue')
      }
    ]
  },
  {
    path: '/admin/income-analysis',
    name: 'IncomeAnalysis',
    component: () => import('../components/Layout.vue'),
    meta: { title: '收入分布分析', requiresAdmin: true },
    children: [
      {
        path: '',
        component: () => import('../views/admin/IncomeAnalysis.vue')
      }
    ]
  },
  {
    path: '/admin/behavior-analysis',
    name: 'BehaviorAnalysis',
    component: () => import('../components/Layout.vue'),
    meta: { title: '用户行为分析', requiresAdmin: true },
    children: [
      {
        path: '',
        component: () => import('../views/admin/BehaviorAnalysis.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  if (to.meta.title) {
    document.title = to.meta.title + ' - 税收管理系统'
  }

  const userInfo = localStorage.getItem('userInfo') || sessionStorage.getItem('userInfo')
  if (to.path !== '/login' && !userInfo) {
    next('/login')
    return
  }

  if (to.meta.requiresAdmin) {
    try {
      const parsedUserInfo = JSON.parse(userInfo)
      if (parsedUserInfo.userRole !== 'admin') {
        next('/taxRecord')
        return
      }
    } catch (e) {
      next('/login')
      return
    }
  }

  next()
})

export default router
