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
  }
}