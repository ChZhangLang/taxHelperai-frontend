<template>
  <div class="tax-module">
    <div class="card-header">
      <h3>月度预扣预缴</h3>
    </div>
    
    <el-form ref="taxFormRef" :model="taxForm" :rules="taxRules" label-width="100px" class="tax-form">
      <el-row :gutter="15">
        <el-col :span="6">
          <el-form-item label="年份" prop="year">
            <el-select v-model="taxForm.year" placeholder="选择年份" style="width: 100%">
              <el-option v-for="year in years" :key="year" :label="year + '年'" :value="year" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="月份" prop="month">
            <el-select v-model="taxForm.month" placeholder="选择月份" style="width: 100%">
              <el-option v-for="m in 12" :key="m" :label="m + '月'" :value="m" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="本月收入" prop="income">
            <el-input v-model.number="taxForm.income" type="number" placeholder="税前工资" />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="五险一金" prop="insurance">
            <el-input v-model.number="taxForm.insurance" type="number" placeholder="本月五险一金" />
          </el-form-item>
        </el-col>
      </el-row>
      
      <el-row :gutter="15" class="cumulative-info">
        <el-col :span="6">
          <div class="cumulative-item">
            <span class="label">本年累计收入</span>
            <span class="value">¥{{ cumulativeData.cumulativeIncome.toFixed(2) }}</span>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="cumulative-item">
            <span class="label">累计扣除</span>
            <span class="value">¥{{ cumulativeData.cumulativeDeduction.toFixed(2) }}</span>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="cumulative-item">
            <span class="label">累计已缴税</span>
            <span class="value">¥{{ cumulativeData.cumulativeTax.toFixed(2) }}</span>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="cumulative-item">
            <span class="label">专项附加扣除</span>
            <span class="value">¥{{ currentDeductionAmount.toFixed(2) }}/月</span>
          </div>
        </el-col>
      </el-row>
      
      <el-row :gutter="15" class="button-row">
        <el-col :span="24">
          <el-button type="primary" @click="calculateTax" :loading="loading">计算税额</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-col>
      </el-row>
    </el-form>
    
    <div v-if="result.show" class="tax-result">
      <el-divider content-position="left">计算结果</el-divider>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="月份">{{ taxForm.year }}年{{ result.month }}月</el-descriptions-item>
        <el-descriptions-item label="应纳税所得额">¥{{ result.taxableIncome.toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="本月应预扣税">
          <span class="tax-amount">¥{{ result.taxAmount.toFixed(2) }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="税后收入">¥{{ result.afterTaxIncome.toFixed(2) }}</el-descriptions-item>
      </el-descriptions>
      
      <el-descriptions :column="2" border class="cumulative-result">
        <el-descriptions-item label="本年累计收入">¥{{ result.cumulativeIncome.toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="本年累计已缴税">¥{{ result.cumulativeTax.toFixed(2) }}</el-descriptions-item>
      </el-descriptions>
      
      <div class="result-actions">
        <el-button type="success" @click="saveRecord">保存记录</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useFormDataStore } from '../../stores/formData'
import { taxRecordApi } from '../../api/taxRecord'
import { messageApi } from '../../api/message'
import taxSpecialDeductApi from '../../api/taxSpecialDeduct'
import { ElMessage } from 'element-plus'

const router = useRouter()
const formDataStore = useFormDataStore()
const taxFormRef = ref(null)
const loading = ref(false)
const currentDeductionAmount = ref(0)

const currentYear = new Date().getFullYear()
const years = computed(() => {
  const yearList = []
  for (let i = currentYear; i >= currentYear - 2; i--) {
    yearList.push(i)
  }
  return yearList
})

// 使用 store 中的表单数据
const taxForm = ref({
  year: formDataStore.monthlyTax.year || currentYear,
  month: formDataStore.monthlyTax.month || (new Date().getMonth() + 1),
  income: formDataStore.monthlyTax.income || '',
  insurance: formDataStore.monthlyTax.insurance || 0
})

// 监听表单变化，自动保存到 store
watch(taxForm, (newVal) => {
  formDataStore.updateMonthlyTax(newVal)
}, { deep: true })

const cumulativeData = ref({
  cumulativeIncome: 0,
  cumulativeDeduction: 0,
  cumulativeTax: 0
})

const result = ref({
  show: false,
  month: 0,
  taxableIncome: 0,
  taxAmount: 0,
  afterTaxIncome: 0,
  cumulativeIncome: 0,
  cumulativeTax: 0
})

const fetchCumulativeData = async () => {
  try {
    const res = await taxRecordApi.getCumulativeData(taxForm.value.year)
    const month = taxForm.value.month
    cumulativeData.value = {
      cumulativeIncome: res.cumulativeIncome || 0,
      cumulativeDeduction: (5000 * month) + (res.cumulativeInsurance || 0) + (currentDeductionAmount.value * month),
      cumulativeTax: res.cumulativeTax || 0
    }
  } catch (error) {
    console.error('获取累计数据失败:', error)
    cumulativeData.value = {
      cumulativeIncome: 0,
      cumulativeDeduction: 5000 * taxForm.value.month + currentDeductionAmount.value * taxForm.value.month,
      cumulativeTax: 0
    }
  }
}

const fetchLastMonthData = async () => {
  try {
    let lastYear = taxForm.value.year
    let lastMonth = taxForm.value.month - 1
    if (lastMonth < 1) {
      lastMonth = 12
      lastYear = lastYear - 1
    }
    const res = await taxRecordApi.getTaxRecordList({
      pageNum: 1,
      pageSize: 1,
      year: lastYear,
      month: lastMonth
    })
    if (res.records && res.records.length > 0) {
      return res.records[0]
    }
  } catch (error) {
    console.warn('获取上月数据失败:', error)
  }
  return null
}

const fetchDeductionAmount = async () => {
  try {
    const res = await taxSpecialDeductApi.getDeductAmount(taxForm.value.year, taxForm.value.month)
    currentDeductionAmount.value = res || 0
  } catch (error) {
    currentDeductionAmount.value = 0
  }
}

watch(() => taxForm.value.year, () => {
  fetchDeductionAmount()
  fetchCumulativeData()
})

watch(() => taxForm.value.month, () => {
  fetchDeductionAmount()
  fetchCumulativeData()
})

onMounted(() => {
  fetchDeductionAmount()
  fetchCumulativeData()
})

const taxRules = ref({
  year: [{ required: true, message: '请选择年份', trigger: 'change' }],
  month: [{ required: true, message: '请选择月份', trigger: 'change' }],
  income: [
    { required: true, message: '请输入本月收入', trigger: 'blur' },
    { type: 'number', min: 0, message: '请输入有效的收入金额', trigger: 'blur' }
  ]
})

const calculateTax = async () => {
  if (!taxFormRef.value) return
  await taxFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        const res = await taxRecordApi.calculateMonthly({
          year: taxForm.value.year,
          month: taxForm.value.month,
          income: taxForm.value.income,
          insurance: taxForm.value.insurance,
          deduct: currentDeductionAmount.value
        })
        
        result.value = {
          show: true,
          month: res.month,
          taxableIncome: res.taxableIncome,
          taxAmount: res.taxAmount,
          afterTaxIncome: res.afterTaxIncome,
          cumulativeIncome: res.cumulativeIncome,
          cumulativeTax: res.cumulativeTax
        }
        
        try {
          const lastMonthData = await fetchLastMonthData()
          console.log('上月数据:', lastMonthData)
          const monthlyData = {
            income: taxForm.value.income,
            lastMonthIncome: lastMonthData && lastMonthData.income ? lastMonthData.income : null,
            tax: res.taxAmount,
            lastMonthTax: lastMonthData && lastMonthData.taxAmount ? lastMonthData.taxAmount : null
          }
          console.log('发送月度消息数据:', monthlyData)
          const msgRes = await messageApi.triggerMonthlyMessages(monthlyData)
          console.log('月度消息生成成功:', msgRes)
        } catch (msgError) {
          console.error('月度消息生成失败:', msgError)
        }
        
        fetchCumulativeData()
        ElMessage.success('计算成功')
      } catch (error) {
        ElMessage.error('计算失败：' + (error.message || '请稍后重试'))
      } finally {
        loading.value = false
      }
    }
  })
}

const resetForm = () => {
  if (taxFormRef.value) {
    taxFormRef.value.resetFields()
  }
  result.value.show = false
}

const saveRecord = () => {
  ElMessage.success('记录已保存')
  setTimeout(() => {
    router.push('/taxRecord')
  }, 1000)
}

const goToAnnualSettlement = () => {
  router.push('/tax/annual')
}
</script>

<style scoped>
.tax-module {
  padding: 10px 0;
}

.card-header {
  margin-bottom: 12px;
}

.card-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.tax-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.cumulative-info {
  background: #f5f7fa;
  padding: 12px;
  border-radius: 4px;
  margin-bottom: 15px;
}

.cumulative-item {
  display: flex;
  flex-direction: column;
}

.cumulative-item .label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}

.cumulative-item .value {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.button-row {
  margin-top: 15px;
}

.tax-result {
  margin-top: 15px;
  padding-top: 12px;
  border-top: 1px solid #e0e0e0;
}

.tax-amount {
  color: #f56c6c;
  font-weight: bold;
}

.cumulative-result {
  margin-top: 15px;
}

.result-actions {
  margin-top: 15px;
  display: flex;
  gap: 10px;
}
</style>