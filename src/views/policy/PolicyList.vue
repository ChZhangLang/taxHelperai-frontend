<template>
  <div class="policy-list">
    <!-- 搜索栏 -->
    <div class="search-bar">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="政策类型">
          <el-select v-model="searchForm.type" placeholder="请选择政策类型" clearable style="width: 150px">
            <el-option label="全部" value="" />
            <el-option label="基础政策" value="1" />
            <el-option label="扣除标准" value="2" />
            <el-option label="申报流程" value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="请输入政策标题" style="width: 300px" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
      <div class="button-group">
        <el-button v-if="isAdmin" type="success" @click="handleSyncPolicy" :loading="syncLoading">同步政策</el-button>
        <el-button v-if="isAdmin" type="primary" @click="handleAddPolicy">新增政策</el-button>
      </div>
    </div>
    
    <!-- 政策列表 -->
    <el-table
      v-loading="loading"
      :data="policyList"
      style="width: 100%"
      border
    >
      <el-table-column label="ID" width="80">
        <template #default="scope">
          {{ (pagination.currentPage - 1) * pagination.pageSize + scope.$index + 1 }}
        </template>
      </el-table-column>
      <el-table-column prop="title" label="政策标题" min-width="300" />
      <el-table-column prop="typeDesc" label="政策类型" width="120" />
      <el-table-column prop="createTime" label="创建时间" width="180">
        <template #default="scope">
          {{ formatDate(scope.row.createTime) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200">
        <template #default="scope">
          <el-button type="primary" size="small" @click="handleViewDetail(scope.row.id)">详情</el-button>
          <el-button type="info" size="small" @click="handleAiSummary(scope.row)">智能解读</el-button>
          <el-button v-if="isAdmin" type="danger" size="small" @click="handleDeletePolicy(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <!-- 分页 -->
    <div class="pagination">
      <div class="pagination-info">
        <span>当前第 {{ pagination.currentPage }} 页/共 {{ totalPages }} 页</span>
      </div>
      <div class="pagination-buttons">
        <el-button 
          size="small" 
          :disabled="pagination.currentPage === 1"
          @click="handleCurrentChange(1)"
        >
          首页
        </el-button>
        <el-button 
          size="small" 
          :disabled="pagination.currentPage === 1"
          @click="handleCurrentChange(pagination.currentPage - 1)"
        >
          上一页
        </el-button>
        
        <template v-for="page in displayPages" :key="page">
          <el-button
            v-if="page !== '...'"
            :type="page === pagination.currentPage ? 'primary' : ''"
            size="small"
            @click="handleCurrentChange(page)"
          >
            {{ page }}
          </el-button>
          <el-button v-else disabled size="small">
            {{ page }}
          </el-button>
        </template>

        <el-button 
          size="small" 
          :disabled="pagination.currentPage === totalPages"
          @click="handleCurrentChange(pagination.currentPage + 1)"
        >
          下一页
        </el-button>
        <el-button 
          size="small" 
          :disabled="pagination.currentPage === totalPages"
          @click="handleCurrentChange(totalPages)"
        >
          末页
        </el-button>
      </div>
    </div>
    
    <!-- 新增/编辑政策弹窗 -->
    <el-dialog
      :title="dialogTitle"
      v-model="dialogVisible"
      width="600px"
    >
      <el-form
        ref="policyFormRef"
        :model="policyForm"
        :rules="policyRules"
        label-width="100px"
      >
        <el-form-item label="政策标题" prop="title">
          <el-input v-model="policyForm.title" placeholder="请输入政策标题" />
        </el-form-item>
        <el-form-item label="政策内容" prop="content">
          <el-input
            v-model="policyForm.content"
            type="textarea"
            rows="4"
            placeholder="请输入政策内容"
          />
        </el-form-item>
        <el-form-item label="政策类型" prop="type">
          <el-select v-model="policyForm.type" placeholder="请选择政策类型">
            <el-option label="基础政策" value="1" />
            <el-option label="扣除标准" value="2" />
            <el-option label="申报流程" value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="创建人" prop="createUser">
          <el-input v-model="policyForm.createUser" placeholder="请输入创建人" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmitPolicy">确定</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 智能解读弹窗 -->
    <el-dialog
      title="智能解读"
      v-model="aiSummaryVisible"
      width="700px"
    >
      <div class="ai-summary-content">
        <div class="policy-title">{{ currentPolicyTitle }}</div>
        <div class="summary-label">AI解读：</div>
        <div class="summary-text">{{ currentAiSummary || '暂无AI解读内容' }}</div>
      </div>
      <template #footer>
        <el-button @click="aiSummaryVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useFormDataStore } from '../../stores/formData'
import { useRouter } from 'vue-router'
import { policyApi } from '../../api/policy'
import { policyTypeMap, formatDate } from '../../utils/common'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '../../stores/user'

const router = useRouter()
const userStore = useUserStore()
const formDataStore = useFormDataStore()
const loading = ref(false)
const syncLoading = ref(false)
const policyList = ref([])

// 计算用户角色
const isAdmin = computed(() => {
  return userStore.userInfo.userRole === 'admin'
})

// 搜索表单 - 从 store 加载
const searchForm = ref({
  ...formDataStore.policy.searchForm
})

// 分页参数 - 从 store 加载
const pagination = ref({
  currentPage: formDataStore.policy.pagination.currentPage,
  pageSize: formDataStore.policy.pagination.pageSize,
  total: 0
})

// 监听搜索表单变化
watch(searchForm, (newVal) => {
  formDataStore.updatePolicy({
    searchForm: newVal,
    pagination: pagination.value
  })
}, { deep: true })

// 监听分页变化
watch(pagination, (newVal) => {
  formDataStore.updatePolicy({
    searchForm: searchForm.value,
    pagination: { currentPage: newVal.currentPage, pageSize: newVal.pageSize }
  })
}, { deep: true })

// 弹窗相关
const dialogVisible = ref(false)
const dialogTitle = ref('新增政策')
const policyFormRef = ref(null)
const policyForm = ref({
  id: '',
  title: '',
  content: '',
  type: '',
  createUser: ''
})

// 智能解读弹窗相关
const aiSummaryVisible = ref(false)
const currentPolicyTitle = ref('')
const currentAiSummary = ref('')

// 计算总页数
const totalPages = computed(() => {
  if (pagination.value.total === 0) return 1
  return Math.ceil(pagination.value.total / pagination.value.pageSize)
})

// 计算显示的页码
const displayPages = computed(() => {
  const pages = []
  const current = pagination.value.currentPage
  const total = totalPages.value

  if (total <= 7) {
    // 总页数小于等于7，直接显示所有页码
    for (let i = 1; i <= total; i++) {
      pages.push(i)
    }
  } else {
    // 总页数大于7，分情况显示
    if (current <= 4) {
      // 当前页在前面
      for (let i = 1; i <= 5; i++) {
        pages.push(i)
      }
      pages.push('...')
      pages.push(total)
    } else if (current >= total - 3) {
      // 当前页在后面
      pages.push(1)
      pages.push('...')
      for (let i = total - 4; i <= total; i++) {
        pages.push(i)
      }
    } else {
      // 当前页在中间
      pages.push(1)
      pages.push('...')
      for (let i = current - 2; i <= current + 2; i++) {
        pages.push(i)
      }
      pages.push('...')
      pages.push(total)
    }
  }
  return pages
})

// 表单验证规则
const policyRules = ref({
  title: [
    { required: true, message: '请输入政策标题', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入政策内容', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择政策类型', trigger: 'change' }
  ],
  createUser: [
    { required: true, message: '请输入创建人', trigger: 'blur' }
  ]
})

// 挂载时获取政策列表
onMounted(() => {
  getPolicyList()
})

// 获取政策列表
const getPolicyList = async () => {
  loading.value = true
  try {
    const res = await policyApi.getPolicyList({
      type: searchForm.value.type,
      keyword: searchForm.value.keyword,
      pageNum: pagination.value.currentPage,
      pageSize: pagination.value.pageSize
    })
    policyList.value = res.records || []
    pagination.value.total = res.total || 0
  } catch (error) {
    console.error('获取政策列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.value.currentPage = 1
  getPolicyList()
}

// 重置
const handleReset = () => {
  searchForm.value.type = ''
  searchForm.value.keyword = ''
  pagination.value.currentPage = 1
  getPolicyList()
}

// 同步政策
const handleSyncPolicy = async () => {
  syncLoading.value = true
  try {
    const res = await policyApi.syncPolicy()
    if (res.success) {
      ElMessage.success(`同步成功，新增${res.inserted}条政策`)
      getPolicyList()
    } else {
      ElMessage.error(res.message || '同步失败')
    }
  } catch (error) {
    console.error('同步政策失败:', error)
    ElMessage.error('同步失败')
  } finally {
    syncLoading.value = false
  }
}

// 分页大小变化
const handleSizeChange = (size) => {
  pagination.value.pageSize = size
  getPolicyList()
}

// 页码变化
const handleCurrentChange = (page) => {
  if (page < 1 || page > totalPages.value) return
  pagination.value.currentPage = page
  getPolicyList()
}

// 新增政策
const handleAddPolicy = () => {
  dialogTitle.value = '新增政策'
  policyForm.value = {
    id: '',
    title: '',
    content: '',
    type: '',
    createUser: ''
  }
  dialogVisible.value = true
}

// 编辑政策
const handleEditPolicy = (row) => {
  dialogTitle.value = '编辑政策'
  policyForm.value = { ...row }
  dialogVisible.value = true
}

// 提交政策
const handleSubmitPolicy = async () => {
  if (!policyFormRef.value) return
  await policyFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (policyForm.value.id) {
          await policyApi.addPolicy(policyForm.value)
          ElMessage.success('编辑政策成功')
        } else {
          await policyApi.addPolicy(policyForm.value)
          ElMessage.success('新增政策成功')
        }
        dialogVisible.value = false
        getPolicyList()
      } catch (error) {
        console.error('提交政策失败:', error)
        ElMessage.error('提交政策失败')
      }
    }
  })
}

// 查看详情
const handleViewDetail = (id) => {
  router.push(`/policy/detail/${id}`)
}

// 删除政策
const handleDeletePolicy = (id) => {
  ElMessageBox.confirm('确定要删除该政策吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await policyApi.deletePolicy(id)
      ElMessage.success('删除政策成功')
      getPolicyList()
    } catch (error) {
      console.error('删除政策失败:', error)
      ElMessage.error('删除政策失败')
    }
  })
}

// 智能解读
const handleAiSummary = (row) => {
  currentPolicyTitle.value = row.title || ''
  currentAiSummary.value = row.aiSummary || ''
  aiSummaryVisible.value = true
}
</script>

<style scoped>
.policy-list {
  background-color: #fff;
  padding: 20px;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.search-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.button-group {
  display: flex;
  gap: 10px;
}

.search-form {
  display: flex;
  align-items: center;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pagination-info {
  font-size: 14px;
  color: #666;
}

.pagination-buttons {
  display: flex;
  gap: 8px;
  align-items: center;
}

.dialog-footer {
  width: 100%;
  display: flex;
  justify-content: flex-end;
}

.ai-summary-content {
  padding: 20px;
}

.policy-title {
  font-size: 20px;
  font-weight: bold;
  color: #333;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
}

.summary-label {
  font-size: 16px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 12px;
}

.summary-text {
  font-size: 16px;
  color: #666;
  line-height: 2;
  white-space: pre-wrap;
}
</style>
