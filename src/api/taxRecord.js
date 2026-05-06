import service from './index'

export const taxRecordApi = {
  getTaxRecordList: (params) => {
    return service.post('/tax/record/my/page', {
      current: params.pageNum || 1,
      pageSize: params.pageSize || 10,
      calcType: params.type ? parseInt(params.type) : null,
      year: params.year || null,
      month: params.month || null
    })
  },

  getAdminTaxRecordList: (params) => {
    return service.post('/tax/record/admin/page', {
      current: params.pageNum || 1,
      pageSize: params.pageSize || 10,
      userId: params.userId || null,
      calcType: params.type ? parseInt(params.type) : null,
      year: params.year || null,
      month: params.month || null
    })
  },

  getTaxStats: () => {
    return service.get('/tax/record/stats')
  },

  addTaxRecord: (data) => {
    return service.post('/tax/calculate', {
      income: data.income,
      insurance: data.insurance || 0,
      deduct: data.deduct || 0,
      calcType: parseInt(data.calcType)
    })
  },

  calculateMonthly: (data) => {
    return service.post('/tax/calculate/monthly', {
      year: data.year,
      month: data.month,
      income: data.income,
      insurance: data.insurance || 0,
      deduct: data.deduct || 0,
      calcType: 1
    })
  },

  getAnnualSettlement: (year) => {
    return service.get(`/tax/settlement/${year}`)
  },

  getCumulativeData: (year) => {
    return service.get('/tax/cumulative', { params: { year } })
  },

  deleteTaxRecord: (id) => {
    return service.delete(`/tax/record/${id}`)
  },

  exportTaxRecord: (params) => {
    return service.post('/tax/record/export', params || {}, {
      responseType: 'blob'
    })
  }
}