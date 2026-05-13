<template>
  <div class="tax-record-list">
    <div class="content-wrapper">
      <!-- 筛选栏 -->
      <div class="filter-bar">
        <el-form :inline="true" :model="filterForm" class="filter-form">
          <el-form-item label="计算类型">
            <el-select v-model="filterForm.type" placeholder="请选择计算类型" clearable style="width: 120px">
              <el-option label="月薪计税" value="1" />
              <el-option label="年度汇算" value="2" />
            </el-select>
          </el-form-item>
          <el-form-item label="年份">
            <el-select v-model="filterForm.year" placeholder="全部年份" clearable style="width: 120px">
              <el-option v-for="year in yearOptions" :key="year" :label="year + '年'" :value="year" />
            </el-select>
          </el-form-item>
          <el-form-item label="月份">
            <el-select v-model="filterForm.month" placeholder="全部月份" clearable style="width: 100px">
              <el-option v-for="month in 12" :key="month" :label="month + '月'" :value="month" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleFilter">筛选</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
        <div class="button-group">
          <el-button v-if="isAdmin" type="primary" @click="handleAddRecord">新增记录</el-button>
          <el-button v-if="isAdmin" type="info" @click="goToAdmin">管理后台</el-button>
          <el-button type="success" @click="handleExportRecord" :loading="exportLoading" disabled>导出Excel</el-button>
        </div>
      </div>
      
      <!-- 税收记录列表 -->
      <div class="table-wrapper">
        <el-table
          v-loading="loading"
          :data="taxRecordList"
          style="width: 100%"
          border
          :fit="true"
          table-layout="auto"
        >
          <el-table-column prop="id" label="ID" min-width="80" />
          <el-table-column prop="income" label="收入" min-width="100" />
          <el-table-column prop="insurance" label="五险一金" min-width="100" />
          <el-table-column prop="deduct" label="专项附加扣除" min-width="120" />
          <el-table-column prop="taxAmount" label="应缴税额" min-width="100" />
          <el-table-column prop="calcTypeName" label="计算类型" min-width="100" />
          <el-table-column label="计税时间" min-width="140">
            <template #default="scope">
              {{ scope.row.taxMonth === 0 ? scope.row.taxYear + '年度汇算' : scope.row.taxYear + '年' + scope.row.taxMonth.toString().padStart(2, '0') + '月' }}
            </template>
          </el-table-column>
        </el-table>
      </div>
      
      <!-- 分页组件 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
    
    <!-- 新增记录弹窗 -->
    <el-dialog
      title="新增税收记录"
      v-model="dialogVisible"
      width="500px"
    >
      <el-form
        ref="recordFormRef"
        :model="recordForm"
        :rules="recordRules"
        label-width="120px"
      >
        <el-form-item label="收入金额" prop="income">
          <el-input v-model.number="recordForm.income" type="number" placeholder="请输入收入金额" />
        </el-form-item>
        <el-form-item label="五险一金" prop="insurance">
          <el-input v-model.number="recordForm.insurance" type="number" placeholder="请输入五险一金（可选）" />
        </el-form-item>
        <el-form-item label="专项附加扣除" prop="deduct">
          <el-input v-model.number="recordForm.deduct" type="number" placeholder="请输入专项附加扣除（可选）" />
        </el-form-item>
        <el-form-item label="计算类型" prop="calcType">
          <el-select v-model="recordForm.calcType" placeholder="请选择计算类型">
            <el-option label="月薪计税" value="1" />
            <el-option label="年度汇算" value="2" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmitRecord">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useFormDataStore } from '../../stores/formData'
import { taxRecordApi } from '../../api/taxRecord'
import { calcTypeMap, formatDate, downloadFile } from '../../utils/common'
import { ElMessage, ElMessageBox, ElLoading } from 'element-plus'
import { useUserStore } from '../../stores/user'

const userStore = useUserStore()
const formDataStore = useFormDataStore()
const loading = ref(false)
const exportLoading = ref(false)
const taxRecordList = ref([])

// 计算用户角色
const isAdmin = computed(() => {
  return userStore.userInfo.userRole === 'admin'
})

// 筛选表单 - 从 store 加载
const filterForm = ref({
  ...formDataStore.taxRecord.filterForm
})

// 年份选项
const yearOptions = computed(() => {
  const currentYear = new Date().getFullYear()
  const years = []
  for (let i = currentYear; i >= currentYear - 5; i--) {
    years.push(i)
  }
  return years
})

// 分页参数 - 从 store 加载
const currentPage = ref(formDataStore.taxRecord.pagination.currentPage)
const pageSize = ref(formDataStore.taxRecord.pagination.pageSize)
const total = ref(0)

// 监听筛选表单变化
watch(filterForm, (newVal) => {
  formDataStore.updateTaxRecord({
    filterForm: newVal,
    pagination: { currentPage: currentPage.value, pageSize: pageSize.value }
  })
}, { deep: true })

// 监听分页变化
watch([currentPage, pageSize], () => {
  formDataStore.updateTaxRecord({
    filterForm: filterForm.value,
    pagination: { currentPage: currentPage.value, pageSize: pageSize.value }
  })
})

// 弹窗相关
const dialogVisible = ref(false)
const recordFormRef = ref(null)
const recordForm = ref({
  income: '',
  insurance: 0,
  deduct: 0,
  calcType: ''
})

// 表单验证规则
const recordRules = ref({
  income: [
    { required: true, message: '请输入收入金额', trigger: 'blur' },
    { type: 'number', message: '请输入数字', trigger: 'blur' }
  ],
  calcType: [
    { required: true, message: '请选择计算类型', trigger: 'change' }
  ]
})

// 挂载时获取税收记录列表
onMounted(() => {
  getTaxRecordList()
})

// 获取税收记录列表
const getTaxRecordList = async () => {
  loading.value = true
  try {
    const res = await taxRecordApi.getTaxRecordList({
      type: filterForm.value.type,
      year: filterForm.value.year,
      month: filterForm.value.month,
      pageNum: currentPage.value,
      pageSize: pageSize.value
    })
    
    if (res.data) {
      taxRecordList.value = res.data.records || res.data.list || []
      total.value = res.data.total !== undefined ? Number(res.data.total) : 0
    } else {
      taxRecordList.value = res.records || res.list || []
      total.value = res.total !== undefined ? Number(res.total) : 0
    }
  } catch (error) {
    console.error('获取税收记录列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 筛选
const handleFilter = () => {
  currentPage.value = 1
  getTaxRecordList()
}

// 重置筛选
const handleReset = () => {
  filterForm.value = {
    type: '',
    year: null,
    month: null
  }
  handleFilter()
}

// 跳转到管理员页面
const goToAdmin = () => {
  window.location.href = '/taxRecord/admin'
}

// 分页大小变化
const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  getTaxRecordList()
}

// 页码变化
const handleCurrentChange = (current) => {
  currentPage.value = current
  getTaxRecordList()
}

// 新增记录
const handleAddRecord = () => {
  recordForm.value = {
    income: '',
    insurance: 0,
    deduct: 0,
    calcType: ''
  }
  dialogVisible.value = true
}

// 提交记录
const handleSubmitRecord = async () => {
  if (!recordFormRef.value) return
  await recordFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        await taxRecordApi.addTaxRecord(recordForm.value)
        ElMessage.success('新增税收记录成功')
        dialogVisible.value = false
        getTaxRecordList()
      } catch (error) {
        console.error('新增税收记录失败:', error)
        ElMessage.error('新增税收记录失败')
      }
    }
  })
}

// 删除记录
const handleDeleteRecord = (id) => {
  ElMessageBox.confirm('确定要删除该税收记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await taxRecordApi.deleteTaxRecord(id)
      ElMessage.success('删除税收记录成功')
      getTaxRecordList()
    } catch (error) {
      console.error('删除税收记录失败:', error)
      ElMessage.error('删除税收记录失败')
    }
  })
}

// 导出记录
const handleExportRecord = async () => {
  exportLoading.value = true
  try {
    const res = await taxRecordApi.exportTaxRecord({
      userId: filterForm.value.userId,
      type: filterForm.value.type
    })
    
    // 下载文件
    downloadFile(res, `税收记录_${new Date().getTime()}.xlsx`)
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出税收记录失败:', error)
    ElMessage.error('导出税收记录失败')
  } finally {
    exportLoading.value = false
  }
}
</script>

<style scoped>
.tax-record-list {
  background-color: #fff;
  padding: 20px;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  overflow: visible;
}

.content-wrapper {
  display: flex;
  flex-direction: column;
  min-height: 100%;
}

.filter-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 10px;
}

.filter-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.button-group {
  display: flex;
  gap: 10px;
}

.table-wrapper {
  flex: 1;
  min-height: 0;
}

.pagination-wrapper {
  margin-top: 20px;
  padding-top: 15px;
  padding-bottom: 15px;
  border-top: 1px solid #ebeef5;
  display: flex;
  justify-content: flex-end;
  background-color: #fff;
  min-height: 60px;
  align-items: center;
  visibility: visible !important;
  opacity: 1 !important;
}

.dialog-footer {
  width: 100%;
  display: flex;
  justify-content: flex-end;
}
</style>