<template>
  <div class="special-deduction">
    <div class="card-header">
      <h2>专项附加扣除</h2>
      <p class="card-subtitle">管理个人专项附加扣除信息</p>
    </div>

    <el-card shadow="hover">
      <el-tabs v-model="activeTab" type="card">
        <!-- 子女教育 -->
        <el-tab-pane label="子女教育" name="children">
          <el-form :model="deductionForm.children" label-width="140px" class="deduction-form">
            <el-form-item label="子女数量">
              <el-input v-model.number="deductionForm.children.childCount" type="number" placeholder="请输入子女数量" />
            </el-form-item>
            <el-form-item label="每月扣除金额">
              <el-input v-model.number="deductionForm.children.amount" type="number" placeholder="请输入每月扣除金额" />
            </el-form-item>
            <el-form-item label="起始时间">
              <el-date-picker v-model="deductionForm.children.startDate" type="date" placeholder="请选择起始时间" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveDeduction('children')">保存扣除信息</el-button>
              <el-button @click="resetForm('children')">重置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 继续教育 -->
        <el-tab-pane label="继续教育" name="education">
          <el-form :model="deductionForm.education" label-width="140px" class="deduction-form">
            <el-form-item label="教育类型">
              <el-select v-model="deductionForm.education.type" placeholder="请选择教育类型">
                <el-option label="学历教育" :value="1" />
                <el-option label="职业资格教育" :value="2" />
              </el-select>
            </el-form-item>
            <el-form-item label="每月扣除金额">
              <el-input v-model.number="deductionForm.education.amount" type="number" placeholder="请输入每月扣除金额" />
            </el-form-item>
            <el-form-item label="起始时间">
              <el-date-picker v-model="deductionForm.education.startDate" type="date" placeholder="请选择起始时间" />
            </el-form-item>
            <el-form-item label="结束时间">
              <el-date-picker v-model="deductionForm.education.endDate" type="date" placeholder="请选择结束时间" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveDeduction('education')">保存扣除信息</el-button>
              <el-button @click="resetForm('education')">重置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 大病医疗 -->
        <el-tab-pane label="大病医疗" name="medical">
          <el-form :model="deductionForm.medical" label-width="140px" class="deduction-form">
            <el-form-item label="患者姓名">
              <el-input v-model="deductionForm.medical.patientName" placeholder="请输入患者姓名" />
            </el-form-item>
            <el-form-item label="与纳税人关系">
              <el-select v-model="deductionForm.medical.relationship" placeholder="请选择关系">
                <el-option label="本人" :value="1" />
                <el-option label="配偶" :value="2" />
                <el-option label="子女" :value="3" />
              </el-select>
            </el-form-item>
            <el-form-item label="扣除金额">
              <el-input v-model.number="deductionForm.medical.amount" type="number" placeholder="请输入扣除金额" />
            </el-form-item>
            <el-form-item label="医疗费用发生年份">
              <el-date-picker v-model="deductionForm.medical.year" type="year" placeholder="请选择年份" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveDeduction('medical')">保存扣除信息</el-button>
              <el-button @click="resetForm('medical')">重置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 住房贷款 -->
        <el-tab-pane label="住房贷款" name="housingLoan">
          <el-form :model="deductionForm.housingLoan" label-width="140px" class="deduction-form">
            <el-form-item label="房屋地址">
              <el-input v-model="deductionForm.housingLoan.address" placeholder="请输入房屋地址" />
            </el-form-item>
            <el-form-item label="每月扣除金额">
              <el-input v-model.number="deductionForm.housingLoan.amount" type="number" placeholder="请输入每月扣除金额" />
            </el-form-item>
            <el-form-item label="贷款开始时间">
              <el-date-picker v-model="deductionForm.housingLoan.startDate" type="date" placeholder="请选择贷款开始时间" />
            </el-form-item>
            <el-form-item label="贷款结束时间">
              <el-date-picker v-model="deductionForm.housingLoan.endDate" type="date" placeholder="请选择贷款结束时间" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveDeduction('housingLoan')">保存扣除信息</el-button>
              <el-button @click="resetForm('housingLoan')">重置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 住房租金 -->
        <el-tab-pane label="住房租金" name="housingRent">
          <el-form :model="deductionForm.housingRent" label-width="140px" class="deduction-form">
            <el-form-item label="租赁房屋地址">
              <el-input v-model="deductionForm.housingRent.address" placeholder="请输入租赁房屋地址" />
            </el-form-item>
            <el-form-item label="城市类型">
              <el-select v-model="deductionForm.housingRent.cityType" placeholder="请选择城市类型">
                <el-option label="直辖市/省会城市" :value="1" />
                <el-option label="市辖区" :value="2" />
                <el-option label="其他城市" :value="3" />
              </el-select>
            </el-form-item>
            <el-form-item label="每月扣除金额">
              <el-input v-model.number="deductionForm.housingRent.amount" type="number" placeholder="请输入每月扣除金额" />
            </el-form-item>
            <el-form-item label="租赁开始时间">
              <el-date-picker v-model="deductionForm.housingRent.startDate" type="date" placeholder="请选择租赁开始时间" />
            </el-form-item>
            <el-form-item label="租赁结束时间">
              <el-date-picker v-model="deductionForm.housingRent.endDate" type="date" placeholder="请选择租赁结束时间" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveDeduction('housingRent')">保存扣除信息</el-button>
              <el-button @click="resetForm('housingRent')">重置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 赡养老人 -->
        <el-tab-pane label="赡养老人" name="elderly">
          <el-form :model="deductionForm.elderly" label-width="140px" class="deduction-form">
            <el-form-item label="被赡养人姓名">
              <el-input v-model="deductionForm.elderly.name" placeholder="请输入被赡养人姓名" />
            </el-form-item>
            <el-form-item label="被赡养人年龄">
              <el-input v-model.number="deductionForm.elderly.age" type="number" placeholder="请输入被赡养人年龄" />
            </el-form-item>
            <el-form-item label="是否独生子女">
              <el-radio-group v-model="deductionForm.elderly.onlyChild">
                <el-radio :label="true">是</el-radio>
                <el-radio :label="false">否</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="每月扣除金额">
              <el-input v-model.number="deductionForm.elderly.amount" type="number" placeholder="请输入每月扣除金额" />
            </el-form-item>
            <el-form-item label="赡养开始时间">
              <el-date-picker v-model="deductionForm.elderly.startDate" type="date" placeholder="请选择赡养开始时间" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveDeduction('elderly')">保存扣除信息</el-button>
              <el-button @click="resetForm('elderly')">重置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 当前扣除总额 -->
    <div class="deduction-summary">
      <div class="summary-card">
        <span class="summary-label">当前生效扣除总额：</span>
        <span class="summary-value">¥{{ currentDeductionAmount.toFixed(2) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { specialDeductionApi } from '../../api/specialDeduction'

// 当前激活的标签页
const activeTab = ref('children')

// 当前扣除总额
const currentDeductionAmount = ref(0)

// 表单数据
const deductionForm = reactive({
  children: {
    childCount: 0,
    amount: 0,
    startDate: ''
  },
  education: {
    type: '',
    amount: 0,
    startDate: '',
    endDate: ''
  },
  medical: {
    patientName: '',
    relationship: '',
    amount: 0,
    year: ''
  },
  housingLoan: {
    address: '',
    amount: 0,
    startDate: '',
    endDate: ''
  },
  housingRent: {
    address: '',
    cityType: '',
    amount: 0,
    startDate: '',
    endDate: ''
  },
  elderly: {
    name: '',
    age: 0,
    onlyChild: true,
    amount: 0,
    startDate: ''
  }
})

// 类型映射
const typeMap = {
  children: 1,
  education: 2,
  medical: 3,
  housingLoan: 4,
  housingRent: 5,
  elderly: 6
}

// 初始化
onMounted(() => {
  getCurrentDeductionAmount()
  loadExistingData()
})

// 获取当前扣除总额
const getCurrentDeductionAmount = async () => {
  try {
    const res = await specialDeductionApi.getCurrentDeductionAmount()
    currentDeductionAmount.value = res || 0
  } catch (error) {
    console.error('获取扣除总额失败:', error)
    currentDeductionAmount.value = 0
  }
}

// 加载已有的扣除数据
const loadExistingData = async () => {
  try {
    const res = await specialDeductionApi.getSpecialDeductionList({ current: 1, pageSize: 100 })
    const records = res.data?.records || []
    records.forEach(record => {
      const key = Object.keys(typeMap).find(k => typeMap[k] === record.deductionType)
      if (key && deductionForm[key]) {
        deductionForm[key].amount = record.amount
        deductionForm[key].startDate = record.startDate ? new Date(record.startDate) : ''
        deductionForm[key].endDate = record.endDate ? new Date(record.endDate) : ''
      }
    })
  } catch (error) {
    console.error('加载扣除数据失败:', error)
  }
}

// 保存扣除信息
const saveDeduction = async (type) => {
  const form = deductionForm[type]
  const deductionType = typeMap[type]
  
  if (!form.amount || form.amount <= 0) {
    ElMessage.warning('请输入有效的扣除金额')
    return
  }

  try {
    await specialDeductionApi.addSpecialDeduction({
      deductionType: deductionType,
      amount: form.amount,
      startDate: form.startDate || new Date(),
      endDate: form.endDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
    })
    ElMessage.success('保存成功')
    getCurrentDeductionAmount()
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败')
  }
}

// 重置表单
const resetForm = (type) => {
  const form = deductionForm[type]
  Object.keys(form).forEach(key => {
    if (typeof form[key] === 'number') {
      form[key] = 0
    } else if (typeof form[key] === 'boolean') {
      form[key] = true
    } else {
      form[key] = ''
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
  flex-direction: column;
  gap: 4px;
  margin-bottom: 20px;
}

.card-header h2 {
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

.deduction-form {
  padding: 20px 0;
}

.deduction-summary {
  margin-top: 20px;
}

.summary-card {
  display: flex;
  align-items: center;
  padding: 15px 20px;
  background: #f9f9f9;
  border-radius: 8px;
  border-left: 4px solid #409eff;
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
</style>