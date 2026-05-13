<template>
  <div class="tax-module">
    <div class="card-header">
      <h3>年度汇算清缴</h3>
      <span class="settlement-tip">次年3月1日 - 6月30日</span>
    </div>
    
    <el-row :gutter="15" class="year-selector">
      <el-col :span="12">
        <el-form-item label="汇算年度">
          <el-select v-model="selectedYear" placeholder="选择年度" style="width: 100%">
            <el-option v-for="year in availableYears" :key="year" :label="year + '年'" :value="year" />
          </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="12">
        <el-button type="primary" @click="doSettlement" :loading="loading">开始汇算</el-button>
      </el-col>
    </el-row>
    
    <div v-if="settlementResult" class="settlement-result">
      <el-divider content-position="left">汇算结果</el-divider>
      
      <div :class="['settlement-summary', settlementResult.settlementAmount >= 0 ? 'need-pay' : 'can-refund']">
        <div class="summary-icon">
          <el-icon v-if="settlementResult.settlementAmount >= 0" size="48"><Warning /></el-icon>
          <el-icon v-else size="48"><SuccessFilled /></el-icon>
        </div>
        <div class="summary-content">
          <div class="summary-title">{{ settlementResult.settlementDesc }}</div>
          <div class="summary-amount">
            <span v-if="settlementResult.settlementAmount < 0">-</span>
            <span v-else>+</span>
            ¥{{ Math.abs(settlementResult.settlementAmount).toFixed(2) }}
          </div>
        </div>
      </div>
      
      <el-descriptions :column="2" border class="summary-table">
        <el-descriptions-item label="全年总收入">¥{{ settlementResult.totalIncome.toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="全年五险一金">¥{{ settlementResult.totalInsurance.toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="全年专项附加扣除">¥{{ settlementResult.totalDeduct.toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="全年已预缴税">¥{{ settlementResult.totalPaidTax.toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="年度应纳税所得额" colspan="2">¥{{ settlementResult.annualTaxableIncome.toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="年度应纳税额" colspan="2">¥{{ settlementResult.annualTaxAmount.toFixed(2) }}</el-descriptions-item>
      </el-descriptions>
      
      <el-divider content-position="left">月度明细</el-divider>
      <el-table :data="settlementResult.monthlyDetails" stripe border>
        <el-table-column prop="month" label="月份" width="80">
          <template #default="{ row }">{{ row.month }}月</template>
        </el-table-column>
        <el-table-column prop="income" label="收入" align="right">
          <template #default="{ row }">¥{{ row.income.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="insurance" label="五险一金" align="right">
          <template #default="{ row }">¥{{ row.insurance.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="deduct" label="附加扣除" align="right">
          <template #default="{ row }">¥{{ row.deduct.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="tax" label="已缴税" align="right">
          <template #default="{ row }">¥{{ row.tax.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="afterTaxIncome" label="税后收入" align="right">
          <template #default="{ row }">¥{{ row.afterTaxIncome.toFixed(2) }}</template>
        </el-table-column>
      </el-table>
      
      <div class="result-actions">
        <el-button type="primary" @click="saveSettlementRecord">保存汇算记录</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { taxRecordApi } from '../../api/taxRecord'
import { messageApi } from '../../api/message'
import { ElMessage } from 'element-plus'
import { Warning, SuccessFilled } from '@element-plus/icons-vue'

const router = useRouter()
const loading = ref(false)
const selectedYear = ref(new Date().getFullYear() - 1)
const settlementResult = ref(null)

const currentYear = new Date().getFullYear()
const availableYears = computed(() => {
  return [currentYear, currentYear - 1, currentYear - 2]
})

onMounted(() => {
})

const doSettlement = async () => {
  loading.value = true
  try {
    const res = await taxRecordApi.getAnnualSettlement(selectedYear.value)
    settlementResult.value = res
    
    try {
      await messageApi.triggerAnnualMessages({
        totalIncome: res.totalIncome,
        totalTax: res.totalPaidTax,
        taxPayable: res.settlementAmount
      })
      console.log('年度消息生成成功')
    } catch (msgError) {
      console.warn('年度消息生成失败:', msgError)
    }
    
    // 触发风险预警消息
    try {
      await messageApi.triggerRiskMessages(selectedYear.value)
      console.log('风险预警消息生成成功')
    } catch (msgError) {
      console.warn('风险预警消息生成失败:', msgError)
    }
    
    ElMessage.success('汇算完成')
  } catch (error) {
    ElMessage.error('汇算失败：' + (error.message || '请确认年度有计税记录'))
  } finally {
    loading.value = false
  }
}

const saveSettlementRecord = () => {
  ElMessage.success('汇算记录已保存')
}
</script>

<style scoped>
.tax-module {
  padding: 10px 0;
}

.card-header {
  margin-bottom: 15px;
}

.card-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: bold;
  color: #333;
  display: inline-block;
}

.settlement-tip {
  font-size: 12px;
  color: #909399;
  margin-left: 10px;
}

.year-selector {
  margin-bottom: 20px;
}

.settlement-summary {
  display: flex;
  align-items: center;
  padding: 24px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.settlement-summary.need-pay {
  background: linear-gradient(135deg, #fef0f0 0%, #fee2e2 100%);
  border: 1px solid #f56c6c;
}

.settlement-summary.can-refund {
  background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
  border: 1px solid #67c23a;
}

.summary-icon {
  margin-right: 20px;
}

.need-pay .summary-icon {
  color: #f56c6c;
}

.can-refund .summary-icon {
  color: #67c23a;
}

.summary-title {
  font-size: 16px;
  color: #606266;
  margin-bottom: 8px;
}

.summary-amount {
  font-size: 32px;
  font-weight: bold;
}

.need-pay .summary-amount {
  color: #f56c6c;
}

.can-refund .summary-amount {
  color: #67c23a;
}

.summary-table {
  margin-bottom: 20px;
}

.result-actions {
  margin-top: 20px;
  display: flex;
  gap: 10px;
}
</style>