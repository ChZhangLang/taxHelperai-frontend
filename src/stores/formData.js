import { defineStore } from 'pinia'

const STORAGE_KEY = 'tax_form_data'

// 从 localStorage 加载数据
const loadFromStorage = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : {}
  } catch (e) {
    console.error('加载表单数据失败:', e)
    return {}
  }
}

// 保存数据到 localStorage
const saveToStorage = (data) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (e) {
    console.error('保存表单数据失败:', e)
  }
}

export const useFormDataStore = defineStore('formData', {
  state: () => ({
    // 月度预扣预缴表单数据
    monthlyTax: {
      year: new Date().getFullYear(),
      month: new Date().getMonth() + 1,
      income: '',
      insurance: 0
    },
    // 年度汇算清缴表单数据
    annualTax: {
      year: new Date().getFullYear() - 1
    },
    // 专项附加扣除表单数据
    specialDeduct: {
      // 子女教育
      childEducation: [],
      // 继续教育
      continueEducation: [],
      // 大病医疗
      seriousIllness: [],
      // 住房贷款利息
      houseLoan: [],
      // 住房租金
      houseRent: [],
      // 赡养老人
      elderSupport: []
    },
    // 用户中心表单数据
    userCenter: {
      realName: '',
      idCard: '',
      taxRegion: ''
    },
    // 用户管理模块 - 搜索条件和分页
    userManagement: {
      searchForm: {
        userAccount: '',
        userRole: ''
      },
      pagination: {
        currentPage: 1,
        pageSize: 10
      }
    },
    // 税收记录模块 - 筛选条件和分页
    taxRecord: {
      filterForm: {
        type: '',
        year: null,
        month: null
      },
      pagination: {
        currentPage: 1,
        pageSize: 10
      }
    },
    // 政策管理模块 - 搜索条件和分页
    policy: {
      searchForm: {
        type: '',
        keyword: ''
      },
      pagination: {
        currentPage: 1,
        pageSize: 10
      }
    },
    // 申报指引模块 - 表单数据
    guide: {
      policyId: '',
      steps: '',
      tips: '',
      materials: ''
    }
  }),

  actions: {
    // 初始化从 localStorage 加载数据
    init() {
      const savedData = loadFromStorage()
      Object.keys(savedData).forEach(key => {
        if (this[key] !== undefined) {
          this[key] = { ...this[key], ...savedData[key] }
        }
      })
    },

    // 更新月度预扣预缴表单数据
    updateMonthlyTax(data) {
      this.monthlyTax = { ...this.monthlyTax, ...data }
      this.saveAll()
    },

    // 更新年度汇算清缴表单数据
    updateAnnualTax(data) {
      this.annualTax = { ...this.annualTax, ...data }
      this.saveAll()
    },

    // 更新专项附加扣除表单数据
    updateSpecialDeduct(type, data) {
      if (this.specialDeduct[type] !== undefined) {
        this.specialDeduct[type] = data
        this.saveAll()
      }
    },

    // 更新用户中心表单数据
    updateUserCenter(data) {
      this.userCenter = { ...this.userCenter, ...data }
      this.saveAll()
    },

    // 更新用户管理模块数据
    updateUserManagement(data) {
      this.userManagement = { ...this.userManagement, ...data }
      this.saveAll()
    },

    // 更新税收记录模块数据
    updateTaxRecord(data) {
      this.taxRecord = { ...this.taxRecord, ...data }
      this.saveAll()
    },

    // 更新政策管理模块数据
    updatePolicy(data) {
      this.policy = { ...this.policy, ...data }
      this.saveAll()
    },

    // 更新申报指引模块数据
    updateGuide(data) {
      this.guide = { ...this.guide, ...data }
      this.saveAll()
    },

    // 保存所有数据到 localStorage
    saveAll() {
      saveToStorage({
        monthlyTax: this.monthlyTax,
        annualTax: this.annualTax,
        specialDeduct: this.specialDeduct,
        userCenter: this.userCenter,
        userManagement: this.userManagement,
        taxRecord: this.taxRecord,
        policy: this.policy,
        guide: this.guide
      })
    },

    // 清空指定表单数据
    clearForm(formName) {
      if (this[formName] !== undefined) {
        const initialState = this.$state[formName]
        this[formName] = { ...initialState }
        this.saveAll()
      }
    },

    // 清空所有表单数据
    clearAll() {
      localStorage.removeItem(STORAGE_KEY)
      this.monthlyTax = {
        year: new Date().getFullYear(),
        month: new Date().getMonth() + 1,
        income: '',
        insurance: 0
      }
      this.annualTax = {
        year: new Date().getFullYear() - 1
      }
      this.specialDeduct = {
        childEducation: [],
        continueEducation: [],
        seriousIllness: [],
        houseLoan: [],
        houseRent: [],
        elderSupport: []
      }
      this.userCenter = {
        realName: '',
        idCard: '',
        taxRegion: ''
      }
      this.userManagement = {
        searchForm: {
          userAccount: '',
          userRole: ''
        },
        pagination: {
          currentPage: 1,
          pageSize: 10
        }
      }
      this.taxRecord = {
        filterForm: {
          type: '',
          year: null,
          month: null
        },
        pagination: {
          currentPage: 1,
          pageSize: 10
        }
      }
      this.policy = {
        searchForm: {
          type: '',
          keyword: ''
        },
        pagination: {
          currentPage: 1,
          pageSize: 10
        }
      }
      this.guide = {
        policyId: '',
        steps: '',
        tips: '',
        materials: ''
      }
    }
  }
})
