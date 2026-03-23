import service from './index'

// 申报指引接口封装
export const guideApi = {
  // 新增申报指引
  addGuide: (data) => {
    return service.post('/policy/guide/add', {
      policyId: parseInt(data.policyId),
      steps: data.steps,
      materials: data.materials,
      tips: data.tips
    })
  }
}