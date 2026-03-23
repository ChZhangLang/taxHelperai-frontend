// 通用工具函数

// 政策类型转换
export const policyTypeMap = {
  1: '基础政策',
  2: '扣除标准',
  3: '申报流程'
}

// 计算类型转换
export const calcTypeMap = {
  1: '综合所得',
  2: '经营所得',
  3: '其他所得'
}

// 格式化时间
export const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hour = String(d.getHours()).padStart(2, '0')
  const minute = String(d.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hour}:${minute}`
}

// 下载文件
export const downloadFile = (blob, fileName) => {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}