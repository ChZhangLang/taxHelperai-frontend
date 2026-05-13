<template>
  <div class="message-center">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>消息中心</h1>
      <p class="subtitle">查看您的税务提醒、风险预警和智能建议</p>
    </div>

    <!-- 筛选栏 -->
    <div class="filter-bar">
      <el-button-group>
        <el-button
          v-for="filter in filterOptions"
          :key="filter.value"
          :class="{ active: activeFilter === filter.value }"
          @click="activeFilter = filter.value"
        >
          {{ filter.label }}
          <span v-if="filter.value === 'unread' && unreadCount > 0" class="badge">{{ unreadCount }}</span>
        </el-button>
      </el-button-group>

      <div class="filter-actions">
        <el-button type="primary" size="small" @click="handleMarkAllRead" v-if="messageList.length > 0">
          <el-icon><PieChart /></el-icon>
          全部已读
        </el-button>
      </div>
    </div>

    <!-- 消息列表 -->
    <div class="message-list" v-if="messageList.length > 0">
      <div
        v-for="message in messageList"
        :key="message.id"
        class="message-card"
        :class="{ unread: !message.isRead }"
        @click="handleViewDetail(message)"
      >
        <div class="message-icon" :class="getMessageIconClass(message.messageType)">
          <component :is="getMessageIcon(message.messageType)" />
        </div>

        <div class="message-content">
          <div class="message-header">
            <span class="title">{{ message.title }}</span>
            <span :class="['level-tag', (message.messageLevel || '').toLowerCase()]">
              {{ message.messageLevelDesc }}
            </span>
          </div>

          <p class="content" v-html="renderMarkdown(message.content)"></p>

          <div class="message-footer">
            <span class="type-tag">{{ message.messageTypeDesc }}</span>
            <span class="time">{{ formatTime(message.createTime) }}</span>
          </div>
        </div>

        <div class="message-actions">
          <el-button size="small" @click.stop="handleMarkRead(message.id)">
            {{ message.isRead ? '已读' : '标为已读' }}
          </el-button>
          <el-button size="small" type="danger" @click.stop="handleDelete(message.id)">
            删除
          </el-button>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div class="empty-state" v-else>
      <el-empty description="暂无消息" />
    </div>

    <!-- 分页 -->
    <div class="pagination" v-if="total > 0">
      <el-pagination
        :current-page="pagination.pageNum"
        :page-size="pagination.pageSize"
        :total="total"
        @current-change="handlePageChange"
        layout="total, prev, pager, next, jumper"
      />
    </div>

    <!-- 消息详情弹窗 -->
    <el-dialog
      v-model="showDetail"
      title="消息详情"
      width="700px"
    >
      <div class="detail-content" v-if="currentMessage">
        <div class="detail-header">
          <span :class="['level-tag', currentMessage.messageLevel.toLowerCase()]">
            {{ currentMessage.messageLevelDesc }}
          </span>
          <span class="type-tag">{{ currentMessage.messageTypeDesc }}</span>
        </div>

        <h3 class="detail-title">{{ currentMessage.title }}</h3>
        <div class="detail-body" v-html="renderMarkdown(currentMessage.content)"></div>

        <div class="detail-footer">
          <span>发送时间：{{ formatTime(currentMessage.createTime) }}</span>
          <span :class="['read-status', currentMessage.isRead ? 'read' : 'unread']">
            {{ currentMessage.isRead ? '已读' : '未读' }}
          </span>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  PieChart, Warning, SuccessFilled, DataAnalysis, Bell, Document
} from '@element-plus/icons-vue'
import { messageApi } from '../../api/message'
import { ElMessage } from 'element-plus'
import { marked } from 'marked'

const router = useRouter()

// 筛选选项
const filterOptions = [
  { label: '全部消息', value: 'all' },
  { label: '未读消息', value: 'unread' },
  { label: '风险提醒', value: 'RISK' },
  { label: '智能建议', value: 'AI_ADVICE' }
]

// 状态
const activeFilter = ref('all')
const messageList = ref([])
const unreadCount = ref(0)
const showDetail = ref(false)
const currentMessage = ref(null)
const pagination = ref({
  pageNum: 1,
  pageSize: 10
})
const total = ref(0)

// 消息类型图标映射
const messageIcons = {
  TAX_PAY: Warning,
  TAX_REFUND: SuccessFilled,
  RISK: Warning,
  AI_ADVICE: DataAnalysis,
  SYSTEM: Bell
}

// 获取消息图标
const getMessageIcon = (type) => {
  return messageIcons[type] || Document
}

// 获取图标样式类
const getMessageIconClass = (type) => {
  const classMap = {
    TAX_PAY: 'icon-danger',
    TAX_REFUND: 'icon-success',
    RISK: 'icon-warning',
    AI_ADVICE: 'icon-info',
    SYSTEM: 'icon-default'
  }
  return classMap[type] || 'icon-default'
}

// 渲染 Markdown
const renderMarkdown = (content) => {
  if (!content) return ''
  try {
    // 尝试解析JSON格式
    const parsed = JSON.parse(content)
    // 如果是JSON，格式化显示
    if (parsed.rules && parsed.summary) {
      let html = '<div class="json-content"><strong>专项附加扣除规则：</strong><ul>'
      parsed.rules.forEach(rule => {
        html += `<li>${rule.name}：每月${rule.amount}元</li>`
      })
      html += `</ul><p><strong>说明：</strong>${parsed.summary}</p></div>`
      return html
    }
    return content
  } catch (e) {
    // 不是JSON，尝试Markdown渲染
    try {
      return marked(content)
    } catch (e2) {
      return content
    }
  }
}

// 格式化时间
const formatTime = (timeStr) => {
  if (!timeStr) return ''
  const date = new Date(timeStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 获取查询参数
const getQueryParams = () => {
  const params = {
    pageNum: pagination.value.pageNum,
    pageSize: pagination.value.pageSize
  }

  if (activeFilter.value === 'unread') {
    params.isRead = 0
  } else if (activeFilter.value === 'RISK' || activeFilter.value === 'AI_ADVICE') {
    params.messageType = activeFilter.value
  }

  return params
}

// 加载消息列表
const loadMessages = async () => {
  try {
    const response = await messageApi.getMessageList(getQueryParams())
    messageList.value = response.records || []
    total.value = response.total || 0
  } catch (error) {
    console.error('加载消息列表失败:', error)
    ElMessage.error('加载消息失败')
  }
}

// 加载未读数量
const loadUnreadCount = async () => {
  try {
    const response = await messageApi.getUnreadCount()
    unreadCount.value = response.unreadCount || 0
  } catch (error) {
    console.error('获取未读数量失败:', error)
  }
}

// 同步刷新侧边栏未读计数
const syncSidebarCount = async () => {
  if (window.refreshUnreadCount) {
    await window.refreshUnreadCount()
  }
}

// 查看详情
const handleViewDetail = async (message) => {
  try {
    const response = await messageApi.getMessageDetail(message.id)
    currentMessage.value = response
    showDetail.value = true
    loadUnreadCount()
    await syncSidebarCount()
  } catch (error) {
    console.error('获取消息详情失败:', error)
  }
}

// 标记单条已读
const handleMarkRead = async (messageId) => {
  try {
    await messageApi.markAsRead(messageId)
    const message = messageList.value.find(m => m.id === messageId)
    if (message) {
      message.isRead = true
    }
    loadUnreadCount()
    await syncSidebarCount()
    ElMessage.success('已标记为已读')
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

// 标记全部已读
const handleMarkAllRead = async () => {
  try {
    await messageApi.markAllAsRead()
    messageList.value.forEach(m => m.isRead = true)
    unreadCount.value = 0
    await syncSidebarCount()
    ElMessage.success('已全部标记为已读')
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

// 删除消息
const handleDelete = async (messageId) => {
  try {
    await messageApi.deleteMessage(messageId)
    messageList.value = messageList.value.filter(m => m.id !== messageId)
    total.value--
    ElMessage.success('删除成功')
  } catch (error) {
    ElMessage.error('删除失败')
  }
}

// 分页切换
const handlePageChange = (pageNum) => {
  pagination.value.pageNum = pageNum
  loadMessages()
}

// 监听筛选变化
const handleFilterChange = () => {
  pagination.value.pageNum = 1
  loadMessages()
}

// 监听筛选变化
watch(activeFilter, handleFilterChange)

// 初始化
onMounted(() => {
  loadMessages()
  loadUnreadCount()
})
</script>

<style scoped>
.message-center {
  max-width: 1000px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h1 {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.page-header .subtitle {
  color: #666;
  font-size: 14px;
}

.filter-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 16px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.filter-bar .el-button {
  margin-right: 8px;
}

.filter-bar .badge {
  background: #f56c6c;
  color: #fff;
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 10px;
  margin-left: 4px;
}

.message-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.message-card {
  display: flex;
  align-items: flex-start;
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: all 0.3s ease;
  border-left: 4px solid transparent;
}

.message-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.message-card.unread {
  background: #fafafa;
  border-left-color: #3498db;
}

.message-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  font-size: 20px;
  flex-shrink: 0;
}

.icon-danger {
  background: #fee2e2;
  color: #dc3545;
}

.icon-success {
  background: #d1fae5;
  color: #10b981;
}

.icon-warning {
  background: #fef3c7;
  color: #f59e0b;
}

.icon-info {
  background: #dbeafe;
  color: #3b82f6;
}

.icon-default {
  background: #f3f4f6;
  color: #6b7280;
}

.message-content {
  flex: 1;
  min-width: 0;
}

.message-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.message-header .title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.level-tag {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;
}

.level-tag.high {
  background: #fee2e2;
  color: #dc3545;
}

.level-tag.medium {
  background: #fef3c7;
  color: #f59e0b;
}

.level-tag.low {
  background: #e0e7ff;
  color: #4338ca;
}

.message-content .content {
  color: #666;
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 12px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.message-footer {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 12px;
  color: #999;
}

.type-tag {
  background: #f3f4f6;
  padding: 2px 8px;
  border-radius: 4px;
}

.message-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-left: 16px;
}

.message-actions .el-button {
  padding: 4px 12px;
}

.empty-state {
  padding: 60px 0;
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}

/* 弹窗样式 */
.detail-content {
  padding: 16px 0;
}

.detail-header {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.detail-title {
  font-size: 20px;
  font-weight: bold;
  color: #333;
  margin-bottom: 16px;
}

.detail-body {
  color: #666;
  line-height: 1.8;
  font-size: 14px;
  margin-bottom: 20px;
}

.detail-footer {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #999;
  padding-top: 16px;
  border-top: 1px solid #eee;
}

.read-status {
  padding: 2px 8px;
  border-radius: 4px;
}

.read-status.read {
  background: #d1fae5;
  color: #10b981;
}

.read-status.unread {
  background: #fee2e2;
  color: #dc3545;
}

/* 响应式 */
@media (max-width: 768px) {
  .message-card {
    flex-direction: column;
  }

  .message-icon {
    margin-bottom: 12px;
  }

  .message-actions {
    flex-direction: row;
    margin-left: 0;
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid #eee;
  }
}
</style>
