<template>
  <div class="tax-record-admin">
    <div class="view-toggle">
      <el-radio-group v-model="currentView" size="default">
        <el-radio-button label="list">列表视图</el-radio-button>
        <el-radio-button label="stats">统计视图</el-radio-button>
      </el-radio-group>
    </div>

    <div v-if="currentView === 'list'" class="list-view">
      <div class="content-wrapper">
        <div class="filter-bar">
          <el-form :inline="true" :model="filterForm" class="filter-form">
            <el-form-item label="用户">
              <el-select v-model="filterForm.userId" placeholder="全部用户" clearable filterable style="width: 150px">
                <el-option v-for="user in userList" :key="user.id" :label="user.realName" :value="user.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="类型">
              <el-select v-model="filterForm.type" placeholder="全部类型" clearable style="width: 120px">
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
          <el-button type="success" @click="handleExportRecord" :loading="exportLoading">导出Excel</el-button>
          <el-button type="info" @click="goToMyRecord">我的记录</el-button>
        </div>
        </div>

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
            <el-table-column prop="userName" label="用户名" min-width="100" />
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
            <el-table-column label="操作" min-width="100">
              <template #default="scope">
                <el-button type="danger" size="small" @click="handleDeleteRecord(scope.row.id)">删除</el-button>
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
    </div>

    <div v-else class="stats-view">
      <el-row :gutter="20" class="stats-cards">
        <el-col :span="8">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-label">总记录数</div>
              <div class="stat-value">{{ statsData.totalCount || 0 }}</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-label">本月税额</div>
              <div class="stat-value">¥{{ formatNumber(statsData.currentMonthTax) }}</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-label">本年税额</div>
              <div class="stat-value">¥{{ formatNumber(statsData.currentYearTax) }}</div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-card shadow="hover" class="summary-card">
            <template #header>
              <div class="card-header">
                <span>按用户汇总</span>
              </div>
            </template>
            <el-table :data="statsData.userSummaryList" border style="width: 100%">
              <el-table-column prop="userName" label="用户名" />
              <el-table-column prop="recordCount" label="记录数" width="100" />
              <el-table-column prop="totalTax" label="总税额" width="150">
                <template #default="scope">
                  ¥{{ formatNumber(scope.row.totalTax) }}
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card shadow="hover" class="summary-card">
            <template #header>
              <div class="card-header">
                <span>按月份汇总</span>
              </div>
            </template>
            <el-table :data="statsData.monthSummaryList" border style="width: 100%">
              <el-table-column label="时间" width="150">
                <template #default="scope">
                  {{ scope.row.year }}-{{ scope.row.month.toString().padStart(2, '0') }}
                </template>
              </el-table-column>
              <el-table-column prop="recordCount" label="记录数" width="100" />
              <el-table-column prop="totalTax" label="总税额" width="150">
                <template #default="scope">
                  ¥{{ formatNumber(scope.row.totalTax) }}
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { taxRecordApi } from '../../api/taxRecord'
import { userApi } from '../../api/user'
import { formatDate } from '../../utils/common'
import { ElMessage, ElMessageBox } from 'element-plus'

const currentView = ref('list')
const loading = ref(false)
const exportLoading = ref(false)
const taxRecordList = ref([])
const userList = ref([])

const filterForm = ref({
  userId: null,
  type: '',
  year: null,
  month: null
})

// 分页参数
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const statsData = ref({
  totalCount: 0,
  currentMonthTax: 0,
  currentYearTax: 0,
  userSummaryList: [],
  monthSummaryList: []
})

const yearOptions = computed(() => {
  const currentYear = new Date().getFullYear()
  const years = []
  for (let i = currentYear; i >= currentYear - 5; i--) {
    years.push(i)
  }
  return years
})

onMounted(() => {
  getTaxRecordList()
  getUserList()
})

const getTaxRecordList = async () => {
  loading.value = true
  try {
    const res = await taxRecordApi.getAdminTaxRecordList({
      userId: filterForm.value.userId,
      type: filterForm.value.type ? parseInt(filterForm.value.type) : null,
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

const getUserList = async () => {
  try {
    const res = await userApi.getUserList({
      current: 1,
      pageSize: 1000
    })
    userList.value = res.records || []
  } catch (error) {
    console.error('获取用户列表失败:', error)
  }
}

const getTaxStats = async () => {
  try {
    const res = await taxRecordApi.getTaxStats()
    statsData.value = res || {
      totalCount: 0,
      currentMonthTax: 0,
      currentYearTax: 0,
      userSummaryList: [],
      monthSummaryList: []
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

const handleFilter = () => {
  currentPage.value = 1
  getTaxRecordList()
}

const handleReset = () => {
  filterForm.value = {
    userId: null,
    type: '',
    year: null,
    month: null
  }
  handleFilter()
}

const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  getTaxRecordList()
}

const handleCurrentChange = (current) => {
  currentPage.value = current
  getTaxRecordList()
}

const handleDeleteRecord = (id) => {
  ElMessageBox.confirm('确定要删除该税收记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await taxRecordApi.deleteTaxRecord(id)
      ElMessage.success('删除成功')
      getTaxRecordList()
    } catch (error) {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  })
}

const handleExportRecord = async () => {
  exportLoading.value = true
  try {
    await taxRecordApi.exportTaxRecord({
      userId: filterForm.value.userId,
      type: filterForm.value.type ? parseInt(filterForm.value.type) : null
    })
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  } finally {
    exportLoading.value = false
  }
}

const formatNumber = (num) => {
  if (!num) return '0.00'
  return parseFloat(num).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

const goToMyRecord = () => {
  window.location.href = '/taxRecord'
}

currentView.value = 'list'
currentView.value = 'list'

watch(currentView, (newVal) => {
  if (newVal === 'stats') {
    getTaxStats()
  }
})
</script>

<script>
import { watch } from 'vue'
export default {
  name: 'TaxRecordAdmin'
}
</script>

<style scoped>
.tax-record-admin {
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

.view-toggle {
  margin-bottom: 20px;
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

.stats-cards {
  margin-bottom: 20px;
}

.stat-card {
  text-align: center;
}

.stat-content {
  padding: 10px 0;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 10px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #409eff;
}

.summary-card {
  height: 100%;
}

.card-header {
  font-weight: bold;
}
</style>