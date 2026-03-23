import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'

// 创建Axios实例
const service = axios.create({
  baseURL: '/api',
  timeout: 10000,
  // 允许携带cookie（session需要）
  withCredentials: true
})

// 请求拦截器
service.interceptors.request.use(
  config => {
    // 从localStorage或sessionStorage获取token
    const token = localStorage.getItem('token') || sessionStorage.getItem('token')
    if (token) {
      config.headers['Authorization'] = token
    }
    return config
  },
  error => {
    console.error('请求错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  response => {
    const res = response.data
    // 检查后端返回格式
    if (res.code !== undefined) {
      // 如果有code字段，使用标准格式
      if (res.code !== 0) {
        ElMessage.error(res.message || '请求失败')
        return Promise.reject(new Error(res.message || '请求失败'))
      }
      return res.data
    } else {
      // 如果没有code字段，直接返回数据
      return res
    }
  },
  error => {
    console.error('响应错误:', error)
    if (error.response) {
      switch (error.response.status) {
        case 401:
          ElMessageBox.alert('登录已过期，请重新登录', '提示', {
            confirmButtonText: '确定',
            callback: () => {
              window.location.href = '/login'
            }
          })
          break
        case 500:
          ElMessage.error('服务器内部错误')
          break
        default:
          ElMessage.error('请求失败')
      }
    } else {
      ElMessage.error('网络错误，请检查网络连接')
    }
    return Promise.reject(error)
  }
)

export default service