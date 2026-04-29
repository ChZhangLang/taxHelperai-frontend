import service from './index'

// 政策管理接口封装
export const policyApi = {
  // 查询政策列表
  getPolicyList: (params) => {
    return service.post('/policy/list', {
      type: params.type ? parseInt(params.type) : null,
      keyword: params.keyword || null,
      current: params.pageNum || 1,
      pageSize: params.pageSize || 10
    })
  },
  
  // 新增政策
  addPolicy: (data) => {
    return service.post('/policy/add', {
      title: data.title,
      content: data.content,
      type: parseInt(data.type)
    })
  },
  
  // 查看政策详情
  getPolicyDetail: (id) => {
    return service.get(`/policy/${id}`)
  },
  
  // 删除政策
  deletePolicy: (id) => {
    return service.delete(`/policy/${id}`)
  },

  // 同步政策
  syncPolicy: () => {
    return service.post('/policy/sync')
  }
}