import { defineStore } from 'pinia'

// 用户状态管理
export const useUserStore = defineStore('user', {
  state: () => ({
    userInfo: {
      id: '',
      userAccount: '',
      realName: '',
      idCard: '',
      taxRegion: '',
      userRole: '',
      createTime: ''
    }
  }),
  
  actions: {
    // 存储用户信息
    setUserInfo(info) {
      this.userInfo = info
    },
    
    // 清除用户信息
    clearUserInfo() {
      this.userInfo = {
        id: '',
        userAccount: '',
        realName: '',
        idCard: '',
        taxRegion: '',
        userRole: '',
        createTime: ''
      }
    }
  }
})