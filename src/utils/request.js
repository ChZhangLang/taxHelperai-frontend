import service from '../api/index'

// 通用请求工具函数
export const request = {
  get: (url, params) => {
    return service.get(url, { params })
  },
  
  post: (url, data) => {
    return service.post(url, data)
  },
  
  put: (url, data) => {
    return service.put(url, data)
  },
  
  delete: (url) => {
    return service.delete(url)
  }
}