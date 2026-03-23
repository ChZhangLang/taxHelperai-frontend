<template>
  <div class="special-deduction">
    <div class="card-header">
      <h2>专项附加扣除管理</h2>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>
        新增扣除项
      </el-button>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-filter">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="扣除类型">
          <el-select v-model="searchForm.deductionType" placeholder="请选择扣除类型" clearable>
            <el-option label="子女教育" :value="1" />
            <el-option label="继续教育" :value="2" />
            <el-option label="大病医疗" :value="3" />
            <el-option label="住房贷款" :value="4" />
            <el-option label="住房租金" :value="5" />
            <el-option label="赡养老人" :value="6" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="未生效" :value="0" />
            <el-option label="生效中" :value="1" />
            <el-option label="已过期" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 扣除总额显示 -->
    <div class="deduction-summary">
      <div class="summary-card">
        <div class="summary-item">
          <span class="summary-label">当前生效扣除总额：</span>
          <span class="summary-value">{{ currentDeductionAmount }} 元</span>
        </div>
      </div>
    </div>

    <!-- 扣除列表 -->
    <el-table
      v-loading="loading"
      :data="deductionList"
      style="width: 100%"
      border
    >
      <el-table-column prop="deductionTypeName" label="扣除类型" width="120" />
      <el-table-column prop="amount" label="扣除金额" width="120">
        <template #default="scope">
          {{ scope.row.amount }} 元
        </template>
      </el-table-column>
      <el-table-column prop="startDate" label="开始日期" width="180" />
      <el-table-column prop="endDate" label="结束日期" width="180" />
      <el-table-column prop="statusName" label="状态" width="100">
        <template #default="scope">
          <el-tag
            :type="scope.row.status === 1 ? 'success' : (scope.row.status === 0 ? 'warning' : 'info')"
          >
            {{ scope.row.statusName }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建时间" width="180" />
      <el-table-column label="操作" width="180" fixed="right">
        <template #default="scope">
          <el-button
            type="primary"
            size="small"
            @click="handleEdit(scope.row)"
            style="margin-right: 5px"
          >
            编辑
          </el-button>
          <el-button
            type="danger"
            size="small"
            @click="handleDelete(scope.row.id)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div class="pagination-container">
      <el-pagination
        v-model:current-page="pagination.currentPage"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="pagination.total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'add' ? '新增专项附加扣除' : '编辑专项附加扣除'"
      width="500px"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="扣除类型" prop="deductionType">
          <el-select v-model="formData.deductionType" placeholder="请选择扣除类型">
            <el-option label="子女教育" :value="1" />
            <el-option label="继续教育" :value="2" />
            <el-option label="大病医疗" :value="3" />
            <el-option label="住房贷款" :value="4" />
            <el-option label="住房租金" :value="5" />
            <el-option label="赡养老人" :value="6" />
          </el-select>
        </el-form-item>
        <el-form-item label="扣除金额" prop="amount">
          <el-input
            v-model="formData.amount"
            type="number"
            placeholder="请输入扣除金额"
            suffix="元"
          />
        </el-form-item>
        <el-form-item label="开始日期" prop="startDate">
          <el-date-picker
            v-model="formData.startDate"
            type="date"
            placeholder="请选择开始日期"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="结束日期" prop="endDate">
          <el-date-picker
            v-model="formData.endDate"
            type="date"
            placeholder="请选择结束日期"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { specialDeductionApi } from '../../api/specialDeduction'

// 搜索表单
const searchForm = reactive({
  deductionType: '',
  status: ''
})

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 数据
const loading = ref(false)
const deductionList = ref([])
const currentDeductionAmount = ref(0)

// 对话框
const dialogVisible = ref(false)
const dialogType = ref('add')
const formRef = ref(null)
const formData = reactive({
  id: '',
  deductionType: '',
  amount: '',
  startDate: '',
  endDate: ''
})

// 表单验证规则
const rules = {
  deductionType: [
    { required: true, message: '请选择扣除类型', trigger: 'change' }
  ],
  amount: [
    { required: true, message: '请输入扣除金额', trigger: 'blur' },
    { type: 'number', min: 0.01, message: '扣除金额必须大于0', trigger: 'blur' }
  ],
  startDate: [
    { required: true, message: '请选择开始日期', trigger: 'change' }
  ],
  endDate: [
    { required: true, message: '请选择结束日期', trigger: 'change' }
  ]
}

// 初始化
onMounted(() => {
  getDeductionList()
  getCurrentDeductionAmount()
})

// 获取扣除列表
const getDeductionList = async () => {
  loading.value = true
  try {
    const res = await specialDeductionApi.getSpecialDeductionList({
      current: pagination.currentPage,
      pageSize: pagination.pageSize,
      deductionType: searchForm.deductionType || undefined,
      status: searchForm.status || undefined
    })
    deductionList.value = res.data.records || []
    pagination.total = res.data.total || 0
  } catch (error) {
    console.error('获取扣除列表失败:', error)
    ElMessage.error('获取扣除列表失败')
  } finally {
    loading.value = false
  }
}

// 获取当前生效扣除总额
const getCurrentDeductionAmount = async () => {
  try {
    const res = await specialDeductionApi.getCurrentDeductionAmount()
    currentDeductionAmount.value = res.data || 0
  } catch (error) {
    console.error('获取扣除总额失败:', error)
  }
}

// 搜索
const handleSearch = () => {
  pagination.currentPage = 1
  getDeductionList()
}

// 重置
const resetForm = () => {
  searchForm.deductionType = ''
  searchForm.status = ''
  pagination.currentPage = 1
  getDeductionList()
}

// 分页
const handleSizeChange = (size) => {
  pagination.pageSize = size
  getDeductionList()
}

const handleCurrentChange = (current) => {
  pagination.currentPage = current
  getDeductionList()
}

// 新增
const handleAdd = () => {
  dialogType.value = 'add'
  formData.id = ''
  formData.deductionType = ''
  formData.amount = ''
  formData.startDate = ''
  formData.endDate = ''
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row) => {
  dialogType.value = 'edit'
  formData.id = row.id
  formData.deductionType = row.deductionType
  formData.amount = row.amount
  formData.startDate = new Date(row.startDate)
  formData.endDate = new Date(row.endDate)
  dialogVisible.value = true
}

// 删除
const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('确定要删除这条扣除记录吗？', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await specialDeductionApi.deleteSpecialDeduction(id)
    ElMessage.success('删除成功')
    getDeductionList()
    getCurrentDeductionAmount()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 提交
const handleSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (dialogType.value === 'add') {
          await specialDeductionApi.addSpecialDeduction({
            deductionType: formData.deductionType,
            amount: formData.amount,
            startDate: formData.startDate,
            endDate: formData.endDate
          })
          ElMessage.success('新增成功')
        } else {
          await specialDeductionApi.editSpecialDeduction({
            id: formData.id,
            deductionType: formData.deductionType,
            amount: formData.amount,
            startDate: formData.startDate,
            endDate: formData.endDate
          })
          ElMessage.success('编辑成功')
        }
        dialogVisible.value = false
        getDeductionList()
        getCurrentDeductionAmount()
      } catch (error) {
        console.error('操作失败:', error)
        ElMessage.error('操作失败')
      }
    }
  })
}
</script>

<style scoped>
.special-deduction {
  padding: 20px 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.card-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.search-filter {
  margin-bottom: 20px;
}

.search-form {
  background: #f9f9f9;
  padding: 15px;
  border-radius: 8px;
}

.deduction-summary {
  margin-bottom: 20px;
}

.summary-card {
  border-left: 4px solid #409eff;
  background: #f9f9f9;
  padding: 15px;
  border-radius: 8px;
}

.summary-item {
  display: flex;
  align-items: center;
}

.summary-label {
  font-size: 14px;
  color: #666;
  margin-right: 10px;
}

.summary-value {
  font-size: 18px;
  font-weight: bold;
  color: #409eff;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
}
</style>
