import request from './index'

/**
 * 消息中心API
 */
export const messageApi = {
  /**
   * 获取消息列表
   * @param {Object} params - 查询参数
   * @param {number} params.pageNum - 页码
   * @param {number} params.pageSize - 每页大小
   * @param {string} params.messageType - 消息类型筛选
   * @param {number} params.isRead - 是否已读筛选
   * @returns {Promise}
   */
  getMessageList(params) {
    return request({
      url: '/message/list',
      method: 'get',
      params
    })
  },

  /**
   * 获取未读消息数量
   * @returns {Promise}
   */
  getUnreadCount() {
    return request({
      url: '/message/unread/count',
      method: 'get'
    })
  },

  /**
   * 标记消息已读
   * @param {number} messageId - 消息ID
   * @returns {Promise}
   */
  markAsRead(messageId) {
    return request({
      url: `/message/read/${messageId}`,
      method: 'post'
    })
  },

  /**
   * 标记所有消息已读
   * @returns {Promise}
   */
  markAllAsRead() {
    return request({
      url: '/message/read/all',
      method: 'post'
    })
  },

  /**
   * 删除消息
   * @param {number} messageId - 消息ID
   * @returns {Promise}
   */
  deleteMessage(messageId) {
    return request({
      url: `/message/${messageId}`,
      method: 'delete'
    })
  },

  /**
   * 获取消息详情
   * @param {number} messageId - 消息ID
   * @returns {Promise}
   */
  getMessageDetail(messageId) {
    return request({
      url: `/message/${messageId}`,
      method: 'get'
    })
  },

  /**
   * 触发年度税务消息生成
   * @param {Object} data - 年度税务数据
   * @param {number} data.totalIncome - 年度总收入
   * @param {number} data.totalTax - 年度已缴税
   * @param {number} data.taxPayable - 应补/退税额
   * @returns {Promise}
   */
  triggerAnnualMessages(data) {
    return request({
      url: '/message/generator/annual',
      method: 'post',
      params: data
    })
  },

  /**
   * 触发月度分析消息生成
   * @param {Object} data - 月度税务数据
   * @param {number} data.income - 本月收入
   * @param {number} data.lastMonthIncome - 上月收入
   * @param {number} data.tax - 本月税额
   * @param {number} data.lastMonthTax - 上月税额
   * @returns {Promise}
   */
  triggerMonthlyMessages(data) {
    return request({
      url: '/message/generator/monthly',
      method: 'post',
      params: data
    })
  },

  /**
   * 触发专项附加扣除分析消息
   * @param {number} taxYear - 税务年度
   * @returns {Promise}
   */
  triggerDeductMessages(taxYear) {
    return request({
      url: '/message/generator/deduct',
      method: 'post',
      params: { taxYear }
    })
  },

  /**
   * 触发风险预警消息
   * @param {number} taxYear - 税务年度
   * @returns {Promise}
   */
  triggerRiskMessages(taxYear) {
    return request({
      url: '/message/generator/risk',
      method: 'post',
      params: { taxYear }
    })
  }
}

export default messageApi