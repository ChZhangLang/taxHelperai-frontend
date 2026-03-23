import service from './index'

// 专项附加扣除接口封装
export const specialDeductionApi = {
  // 添加专项附加扣除
  addSpecialDeduction: (data) => {
    return service.post('/special-deduction/add', data)
  },

  // 编辑专项附加扣除
  editSpecialDeduction: (data) => {
    return service.post('/special-deduction/edit', data)
  },

  // 删除专项附加扣除
  deleteSpecialDeduction: (id) => {
    return service.post('/special-deduction/delete', { id })
  },

  // 获取专项附加扣除详情
  getSpecialDeduction: (id) => {
    return service.get(`/special-deduction/get?id=${id}`)
  },

  // 分页查询专项附加扣除列表
  getSpecialDeductionList: (params) => {
    return service.post('/special-deduction/list/page', {
      current: params.current || 1,
      pageSize: params.pageSize || 10,
      deductionType: params.deductionType || undefined,
      status: params.status || undefined
    })
  },

  // 获取用户当前生效的专项附加扣除总额
  getCurrentDeductionAmount: () => {
    return service.get('/special-deduction/current-amount')
  }
}
