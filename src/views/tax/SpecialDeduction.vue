<template>
  <div class="tax-module">
    <el-card class="tax-card">
      <template #header>
        <div class="card-header">
          <h3>专项附加扣除</h3>
          <p class="card-subtitle">管理个人专项附加扣除信息</p>
        </div>
      </template>
      
      <div class="deduction-types">
        <el-tabs v-model="activeTab" class="deduction-tabs">
          <el-tab-pane label="子女教育" name="education">
            <el-form :model="deductionForm.education" label-width="120px">
              <el-form-item label="子女数量">
                <el-input v-model.number="deductionForm.education.count" type="number" placeholder="请输入子女数量" />
              </el-form-item>
              <el-form-item label="每月扣除金额">
                <el-input v-model.number="deductionForm.education.amount" type="number" placeholder="请输入每月扣除金额" />
              </el-form-item>
              <el-form-item label="起始时间">
                <el-date-picker v-model="deductionForm.education.startDate" type="date" placeholder="选择起始时间" />
              </el-form-item>
            </el-form>
          </el-tab-pane>
          
          <el-tab-pane label="继续教育" name="continuing">
            <el-form :model="deductionForm.continuing" label-width="120px">
              <el-form-item label="教育类型">
                <el-select v-model="deductionForm.continuing.type" placeholder="请选择教育类型">
                  <el-option label="学历（学位）教育" value="degree" />
                  <el-option label="职业资格教育" value="professional" />
                </el-select>
              </el-form-item>
              <el-form-item label="每月扣除金额">
                <el-input v-model.number="deductionForm.continuing.amount" type="number" placeholder="请输入每月扣除金额" />
              </el-form-item>
              <el-form-item label="起始时间">
                <el-date-picker v-model="deductionForm.continuing.startDate" type="date" placeholder="选择起始时间" />
              </el-form-item>
              <el-form-item label="结束时间">
                <el-date-picker v-model="deductionForm.continuing.endDate" type="date" placeholder="选择结束时间" />
              </el-form-item>
            </el-form>
          </el-tab-pane>
          
          <el-tab-pane label="住房贷款" name="housing">
            <el-form :model="deductionForm.housing" label-width="120px">
              <el-form-item label="贷款类型">
                <el-select v-model="deductionForm.housing.type" placeholder="请选择贷款类型">
                  <el-option label="首套住房贷款" value="first" />
                  <el-option label="其他住房贷款" value="other" />
                </el-select>
              </el-form-item>
              <el-form-item label="每月扣除金额">
                <el-input v-model.number="deductionForm.housing.amount" type="number" placeholder="请输入每月扣除金额" />
              </el-form-item>
              <el-form-item label="起始时间">
                <el-date-picker v-model="deductionForm.housing.startDate" type="date" placeholder="选择起始时间" />
              </el-form-item>
            </el-form>
          </el-tab-pane>
          
          <el-tab-pane label="住房租金" name="rent">
            <el-form :model="deductionForm.rent" label-width="120px">
              <el-form-item label="城市类型">
                <el-select v-model="deductionForm.rent.cityType" placeholder="请选择城市类型">
                  <el-option label="直辖市、省会城市、计划单列市" value="first" />
                  <el-option label="市辖区户籍人口>100万" value="second" />
                  <el-option label="市辖区户籍人口≤100万" value="third" />
                </el-select>
              </el-form-item>
              <el-form-item label="每月扣除金额">
                <el-input v-model.number="deductionForm.rent.amount" type="number" placeholder="请输入每月扣除金额" />
              </el-form-item>
              <el-form-item label="起始时间">
                <el-date-picker v-model="deductionForm.rent.startDate" type="date" placeholder="选择起始时间" />
              </el-form-item>
              <el-form-item label="结束时间">
                <el-date-picker v-model="deductionForm.rent.endDate" type="date" placeholder="选择结束时间" />
              </el-form-item>
            </el-form>
          </el-tab-pane>
          
          <el-tab-pane label="大病医疗" name="medical">
            <el-form :model="deductionForm.medical" label-width="120px">
              <el-form-item label="医疗费用">
                <el-input v-model.number="deductionForm.medical.amount" type="number" placeholder="请输入可扣除医疗费用" />
              </el-form-item>
              <el-form-item label="起始时间">
                <el-date-picker v-model="deductionForm.medical.startDate" type="date" placeholder="选择起始时间" />
              </el-form-item>
              <el-form-item label="结束时间">
                <el-date-picker v-model="deductionForm.medical.endDate" type="date" placeholder="选择结束时间" />
              </el-form-item>
            </el-form>
          </el-tab-pane>
          
          <el-tab-pane label="赡养老人" name="elderly">
            <el-form :model="deductionForm.elderly" label-width="120px">
              <el-form-item label="老人数量">
                <el-input v-model.number="deductionForm.elderly.count" type="number" placeholder="请输入老人数量" />
              </el-form-item>
              <el-form-item label="每月扣除金额">
                <el-input v-model.number="deductionForm.elderly.amount" type="number" placeholder="请输入每月扣除金额" />
              </el-form-item>
              <el-form-item label="起始时间">
                <el-date-picker v-model="deductionForm.elderly.startDate" type="date" placeholder="选择起始时间" />
              </el-form-item>
            </el-form>
          </el-tab-pane>
        </el-tabs>
      </div>
      
      <div class="deduction-summary" v-if="totalDeduction > 0">
        <el-divider content-position="left">扣除汇总</el-divider>
        <el-card class="summary-card">
          <el-descriptions :column="1">
            <el-descriptions-item label="月度专项附加扣除总额">
              <span class="total-amount">¥{{ totalDeduction.toFixed(2) }}</span>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </div>
      
      <div class="form-actions">
        <el-button type="primary" @click="saveDeduction" :loading="loading">保存扣除信息</el-button>
        <el-button @click="resetForm">重置</el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { specialDeductionApi } from '../../api/specialDeduction'

const activeTab = ref('education')
const loading = ref(false)

// 扣除信息表单
const deductionForm = ref({
  education: {
    count: 0,
    amount: 0,
    startDate: null,
    endDate: null
  },
  continuing: {
    type: '',
    amount: 0,
    startDate: null,
    endDate: null
  },
  medical: {
    amount: 0,
    startDate: null,
    endDate: null
  },
  housing: {
    type: '',
    amount: 0,
    startDate: null,
    endDate: null
  },
  rent: {
    cityType: '',
    amount: 0,
    startDate: null,
    endDate: null
  },
  elderly: {
    count: 0,
    amount: 0,
    startDate: null,
    endDate: null
  }
})

// 计算总扣除金额
const totalDeduction = computed(() => {
  return Object.values(deductionForm.value).reduce((total, item) => {
    return total + (item.amount || 0)
  }, 0)
})

// 保存扣除信息
const saveDeduction = async () => {
  loading.value = true
  try {
    // 扣除类型映射
    const typeMap = {
      education: 1,
      continuing: 2,
      medical: 3,
      housing: 4,
      rent: 5,
      elderly: 6
    }
    
    // 保存每种扣除类型
    const savePromises = Object.entries(deductionForm.value).map(async ([key, form]) => {
      if (form.amount > 0) {
        await specialDeductionApi.addSpecialDeduction({
          deductionType: typeMap[key],
          amount: form.amount,
          startDate: form.startDate,
          endDate: form.endDate || new Date('2026-12-31') // 默认为年底
        })
      }
    })
    
    await Promise.all(savePromises)
    ElMessage.success('扣除信息保存成功')
    resetForm()
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

// 重置表单
const resetForm = () => {
  deductionForm.value = {
    education: {
      count: 0,
      amount: 0,
      startDate: null,
      endDate: null
    },
    continuing: {
      type: '',
      amount: 0,
      startDate: null,
      endDate: null
    },
    medical: {
      amount: 0,
      startDate: null,
      endDate: null
    },
    housing: {
      type: '',
      amount: 0,
      startDate: null,
      endDate: null
    },
    rent: {
      cityType: '',
      amount: 0,
      startDate: null,
      endDate: null
    },
    elderly: {
      count: 0,
      amount: 0,
      startDate: null,
      endDate: null
    }
  }
}
</script>

<style scoped>
.tax-module {
  padding: 20px 0;
}

.tax-card {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  overflow: hidden;
}

.card-header {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.card-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.card-subtitle {
  margin: 0;
  font-size: 14px;
  color: #666;
}

.deduction-types {
  margin-top: 20px;
}

.deduction-tabs {
  border-radius: 4px;
  overflow: hidden;
}

.deduction-summary {
  margin-top: 30px;
}

.summary-card {
  border-left: 4px solid #409eff;
}

.total-amount {
  font-size: 18px;
  font-weight: bold;
  color: #409eff;
}

.form-actions {
  margin-top: 30px;
  display: flex;
  gap: 10px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .card-header h3 {
    font-size: 16px;
  }
  
  .deduction-tabs {
    font-size: 14px;
  }
}
</style>