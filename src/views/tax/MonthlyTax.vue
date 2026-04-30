<template>
  <div class="tax-module">
    <div class="card-header">
      <h3>月度汇算</h3>
    </div>
    
    <el-form
      ref="taxFormRef"
      :model="taxForm"
      :rules="taxRules"
      label-width="100px"
      class="tax-form"
    >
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
              <el-option v-for="month in 12" :key="month" :label="month + '月'" :value="month" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="月度收入" prop="monthlyIncome">
            <el-input v-model.number="taxForm.monthlyIncome" type="number" placeholder="输入收入" />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="五险一金" prop="insurance">
            <el-input v-model.number="taxForm.insurance" type="number" placeholder="输入金额" />
          </el-form-item>
        </el-col>
      </el-row>
      
      <el-row :gutter="15">
        <el-col :span="6">
          <el-form-item label="其他扣除" prop="otherDeduction">
            <el-input v-model.number="taxForm.otherDeduction" type="number" placeholder="输入金额" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="专项附加扣除">
            <div class="deduction-display">
              <span class="deduction-amount">¥{{ currentDeductionAmount.toFixed(2) }}</span>
              <span class="deduction-tip">自动获取</span>
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="10" class="button-col">
          <el-form-item class="button-item">
            <el-button type="primary" @click="calculateTax" :loading="loading">计算税额</el-button>
            <el-button @click="resetForm">重置</el-button>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    
    <!-- 计算结果 -->
    <div v-if="result.show" class="tax-result">
      <el-divider content-position="left">计算结果</el-divider>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="月份">
          {{ taxForm.year }}年{{ taxForm.month }}月
        </el-descriptions-item>
        <el-descriptions-item label="应纳税所得额">
          ¥{{ result.taxableIncome.toFixed(2) }}
        </el-descriptions-item>
        <el-descriptions-item label="应纳税额">
          ¥{{ result.taxAmount.toFixed(2) }}
        </el-descriptions-item>
        <el-descriptions-item label="税后收入">
          ¥{{ result.afterTaxIncome.toFixed(2) }}
        </el-descriptions-item>
      </el-descriptions>
      
      <div class="result-actions">
        <el-button type="success" @click="saveRecord">保存记录</el-button>
        <el-button type="info" @click="printResult">打印结果</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { taxRecordApi } from '../../api/taxRecord'
import { specialDeductionApi } from '../../api/specialDeduction'
import { ElMessage } from 'element-plus'

const router = useRouter()
const taxFormRef = ref(null)
const loading = ref(false)
const currentDeductionAmount = ref(0)

// 年份选项
const currentYear = new Date().getFullYear()
const years = computed(() => {
  const yearList = []
  for (let i = currentYear; i >= currentYear - 2; i--) {
    yearList.push(i)
  }
  return yearList
})

// 表单数据
const taxForm = ref({
  year: currentYear,
  month: new Date().getMonth() + 1,
  monthlyIncome: '',
  insurance: 0,
  otherDeduction: 0
})

// 获取当前专项附加扣除总额
const fetchDeductionAmount = async () => {
  try {
    const res = await specialDeductionApi.getCurrentDeductionAmount()
    currentDeductionAmount.value = res || 0
  } catch (error) {
    console.error('获取专项附加扣除失败:', error)
    currentDeductionAmount.value = 0
  }
}

// 跳转到专项附加扣除设置页面
const goToDeduction = () => {
  router.push('/special-deduction')
}

// 页面加载时获取专项附加扣除总额
onMounted(() => {
  fetchDeductionAmount()
})

// 表单验证规则
const taxRules = ref({
  year: [
    { required: true, message: '请选择年份', trigger: 'change' }
  ],
  month: [
    { required: true, message: '请选择月份', trigger: 'change' }
  ],
  monthlyIncome: [
    { required: true, message: '请输入月度收入', trigger: 'blur' },
    { type: 'number', min: 0, message: '请输入有效的收入金额', trigger: 'blur' }
  ]
})

// 计算结果
const result = ref({
  show: false,
  taxableIncome: 0,
  taxAmount: 0,
  afterTaxIncome: 0
})

// 计算税额
const calculateTax = async () => {
  if (!taxFormRef.value) return
  await taxFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        // 调用后端计算接口（不传deduct，后端自动从专项附加扣除模块获取）
        const res = await taxRecordApi.addTaxRecord({
          income: taxForm.value.monthlyIncome,
          insurance: taxForm.value.insurance,
          calcType: 1 // 1表示月度汇算
        })
        
        // 计算结果
        const monthlyIncome = taxForm.value.monthlyIncome
        const deductions = 5000 + taxForm.value.insurance + currentDeductionAmount.value + taxForm.value.otherDeduction
        const taxableIncome = Math.max(0, monthlyIncome - deductions)
        
        // 简化的税率计算
        let taxAmount = 0
        if (taxableIncome <= 3000) {
          taxAmount = taxableIncome * 0.03
        } else if (taxableIncome <= 12000) {
          taxAmount = 3000 * 0.03 + (taxableIncome - 3000) * 0.1
        } else if (taxableIncome <= 25000) {
          taxAmount = 3000 * 0.03 + 9000 * 0.1 + (taxableIncome - 12000) * 0.2
        } else if (taxableIncome <= 35000) {
          taxAmount = 3000 * 0.03 + 9000 * 0.1 + 13000 * 0.2 + (taxableIncome - 25000) * 0.25
        } else if (taxableIncome <= 55000) {
          taxAmount = 3000 * 0.03 + 9000 * 0.1 + 13000 * 0.2 + 10000 * 0.25 + (taxableIncome - 35000) * 0.3
        } else if (taxableIncome <= 80000) {
          taxAmount = 3000 * 0.03 + 9000 * 0.1 + 13000 * 0.2 + 10000 * 0.25 + 20000 * 0.3 + (taxableIncome - 55000) * 0.35
        } else {
          taxAmount = 3000 * 0.03 + 9000 * 0.1 + 13000 * 0.2 + 10000 * 0.25 + 20000 * 0.3 + 25000 * 0.35 + (taxableIncome - 80000) * 0.45
        }
        
        result.value = {
          show: true,
          taxableIncome: taxableIncome,
          taxAmount: taxAmount,
          afterTaxIncome: monthlyIncome - taxAmount - taxForm.value.insurance
        }
        
        ElMessage.success('计算成功')
      } catch (error) {
        console.error('计算失败:', error)
        ElMessage.error('计算失败，请稍后重试')
      } finally {
        loading.value = false
      }
    }
  })
}

// 重置表单
const resetForm = () => {
  if (taxFormRef.value) {
    taxFormRef.value.resetFields()
  }
  result.value.show = false
}

// 保存记录
const saveRecord = () => {
  ElMessage.success('记录已保存')
  // 跳转到税收记录页面
  setTimeout(() => {
    router.push('/taxRecord')
  }, 1000)
}

// 打印结果
const printResult = () => {
  window.print()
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

.tax-result {
  margin-top: 15px;
  padding-top: 12px;
  border-top: 1px solid #e0e0e0;
}

.result-actions {
  margin-top: 12px;
  display: flex;
  gap: 10px;
}

.deduction-display {
  display: flex;
  align-items: center;
  gap: 8px;
}

.deduction-amount {
  font-size: 16px;
  font-weight: bold;
  color: #409eff;
}

.deduction-tip {
  font-size: 12px;
  color: #999;
}

.button-col {
  display: flex;
  align-items: flex-end;
}

.button-item {
  margin-bottom: 0 !important;
}

@media (max-width: 768px) {
  .card-header h3 {
    font-size: 16px;
  }
}
</style>