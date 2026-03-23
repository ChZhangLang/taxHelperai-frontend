import service from './index'

// 税收记录接口封装
export const taxRecordApi = {
  // 查询税收记录（当前用户）
  getTaxRecordList: (params) => {
    return service.post('/tax/record/my/page', {
      current: params.pageNum || 1,
      pageSize: params.pageSize || 10,
      calcType: params.type ? parseInt(params.type) : null
    })
  },
  
  // 计算个税并保存记录
  addTaxRecord: (data) => {
    return service.post('/tax/calculate', {
      income: data.income,
      insurance: data.insurance || 0,
      deduct: data.deduct || 0,
      calcType: parseInt(data.calcType)
    })
  },
  
  // 删除税收记录（后端暂无此接口，预留）
  deleteTaxRecord: (id) => {
    return Promise.resolve({ success: true })
  },
  
  // 导出税收记录（后端暂无此接口，预留）
  exportTaxRecord: (params) => {
    return Promise.resolve({ success: true })
  }
}