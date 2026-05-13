import service from './index'

// 用户接口封装
export const userApi = {
  // 登录
  login: (data) => {
    return service.post('/user/login', data)
  },

  // 注册
  register: (data) => {
    return service.post('/user/register', data)
  },

  // 获取当前登录用户信息
  getUserInfo: () => {
    return service.get('/user/get/login')
  },

  // 修改密码（后端暂无此接口，使用更新用户信息接口实现）
  resetPassword: (data) => {
    // 先获取当前登录用户信息，然后更新密码
    return service.get('/user/get/login').then(userRes => {
      return service.post('/user/update', {
        id: userRes.id,
        userPassword: data.newPassword
      })
    })
  },

  // 获取用户列表（管理员）
  getUserList: (params) => {
    return service.post('/user/list/page', {
      current: params.current || 1,
      pageSize: params.pageSize || 10,
      userAccount: params.userAccount || null,
      userRole: params.userRole || null
    })
  },

  // 添加用户（管理员）
  addUser: (data) => {
    return service.post('/user/add', data)
  },

  // 删除用户（管理员）
  deleteUser: (id) => {
    return service.post('/user/delete', { id })
  },

  // ========== 家属信息接口 ==========
  // 获取家属列表
  getFamilyMemberList: () => {
    return service.get('/family-member/list')
  },

  // 添加家属信息
  addFamilyMember: (data) => {
    return service.post('/family-member/add', data)
  },

  // 删除家属信息
  deleteFamilyMember: (id) => {
    return service.post(`/family-member/delete?id=${id}`)
  },

  // ========== 银行卡信息接口 ==========
  // 获取银行卡列表
  getBankCardList: () => {
    return service.get('/bank-card/list')
  },

  // 添加银行卡信息
  addBankCard: (data) => {
    return service.post('/bank-card/add', data)
  },

  // 删除银行卡信息
  deleteBankCard: (id) => {
    return service.post(`/bank-card/delete?id=${id}`)
  }
}