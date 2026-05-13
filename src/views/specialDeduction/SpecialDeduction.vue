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
              <el-input-number v-model="deductionForm.children.childCount" :min="1" :max="3" @change="calculateChildrenAmount" />
            </el-form-item>
            <el-form-item label="教育阶段">
              <el-checkbox-group v-model="deductionForm.children.educationStages">
                <el-checkbox label="学前教育" value="学前教育" />
                <el-checkbox label="义务教育" value="义务教育" />
                <el-checkbox label="高中教育" value="高中教育" />
                <el-checkbox label="高等教育" value="高等教育" />
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label="子女姓名">
              <el-input v-model="deductionForm.children.childName" placeholder="请输入子女姓名" />
            </el-form-item>
            <el-form-item label="是否分摊">
              <el-radio-group v-model="deductionForm.children.isShared" @change="calculateChildrenAmount">
                <el-radio :label="0">本人全额扣除</el-radio>
                <el-radio :label="1">与配偶分摊</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="分摊比例" v-if="deductionForm.children.isShared === 1">
              <el-slider v-model="deductionForm.children.sharedRatio" :min="0" :max="100" :step="5" show-stops />
              <span>您承担：{{ deductionForm.children.sharedRatio }}%</span>
            </el-form-item>
            <el-form-item label="生效开始时间">
              <el-date-picker v-model="deductionForm.children.startDate" type="date" placeholder="请选择开始时间" />
            </el-form-item>
            <el-form-item label="生效结束时间">
              <el-date-picker v-model="deductionForm.children.endDate" type="date" placeholder="请选择结束时间" />
            </el-form-item>
            <el-divider />
            <el-alert type="success" :closable="false">
              <template #title>
                <div class="result-box">
                  <span>系统计算月扣除金额：</span>
                  <span class="amount">¥{{ calculatedAmounts.children.toFixed(2) }}</span>
                  <span class="formula">（ {{ deductionForm.children.childCount }} 孩 × 2000元 × {{ deductionForm.children.sharedRatio }}% ）</span>
                </div>
              </template>
            </el-alert>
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
              <el-select v-model="deductionForm.education.educationType" placeholder="请选择教育类型" @change="calculateEducationAmount">
                <el-option label="学历教育" :value="1" />
                <el-option label="职业资格教育" :value="2" />
              </el-select>
            </el-form-item>
            <el-form-item label="教育名称">
              <el-input v-model="deductionForm.education.educationName" placeholder="请输入教育名称或证书名称" />
            </el-form-item>
            <el-form-item label="学校/机构名称">
              <el-input v-model="deductionForm.education.institutionName" placeholder="请输入学校或培训机构名称" />
            </el-form-item>
            <el-form-item label="证书编号" v-if="deductionForm.education.educationType === 2">
              <el-input v-model="deductionForm.education.certificateNo" placeholder="请输入证书编号" />
            </el-form-item>
            <el-form-item label="生效开始时间">
              <el-date-picker v-model="deductionForm.education.startDate" type="date" placeholder="请选择开始时间" />
            </el-form-item>
            <el-form-item label="生效结束时间">
              <el-date-picker v-model="deductionForm.education.endDate" type="date" placeholder="请选择结束时间" />
            </el-form-item>
            <el-divider />
            <el-alert type="success" :closable="false">
              <template #title>
                <div class="result-box">
                  <span>系统计算月扣除金额：</span>
                  <span class="amount">¥{{ calculatedAmounts.education.toFixed(2) }}</span>
                </div>
              </template>
            </el-alert>
            <el-form-item>
              <el-button type="primary" @click="saveDeduction('education')">保存扣除信息</el-button>
              <el-button @click="resetForm('education')">重置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 大病医疗 -->
        <el-tab-pane label="大病医疗" name="medical">
          <el-form :model="deductionForm.medical" label-width="140px" class="deduction-form">
            <el-alert type="warning" :closable="false" style="margin-bottom: 20px;">
              <template #title>
                <span style="font-weight: normal;">💡 政策提示：</span>
                <span style="color: #666; font-size: 14px;">大病医疗扣除不在月度预扣预缴中享受，仅在年度汇算清缴时一次性申报扣除。</span>
              </template>
            </el-alert>
            <el-form-item label="患者姓名">
              <el-input v-model="deductionForm.medical.patientName" placeholder="请输入患者姓名" />
            </el-form-item>
            <el-form-item label="与纳税人关系">
              <el-select v-model="deductionForm.medical.patientRelation" placeholder="请选择关系">
                <el-option label="本人" :value="1" />
                <el-option label="配偶" :value="2" />
                <el-option label="子女" :value="3" />
              </el-select>
            </el-form-item>
            <el-form-item label="总医疗费用">
              <el-input v-model.number="deductionForm.medical.totalMedicalExpense" type="number" placeholder="请输入总医疗费用" @change="calculateMedicalAmount" />
            </el-form-item>
            <el-form-item label="医保报销金额">
              <el-input v-model.number="deductionForm.medical.insuranceReimburse" type="number" placeholder="请输入医保报销金额" @change="calculateMedicalAmount" />
            </el-form-item>
            <el-form-item label="个人自费金额">
              <el-input v-model.number="deductionForm.medical.selfPayExpense" type="number" placeholder="请输入个人自费金额" @change="calculateMedicalAmount" />
            </el-form-item>
            <el-form-item label="费用发生年份">
              <el-date-picker v-model="deductionForm.medical.year" type="year" placeholder="请选择年份" />
            </el-form-item>
            <el-divider />
            <el-alert type="success" :closable="false">
              <template #title>
                <div class="result-box">
                  <span>系统计算可扣除金额：</span>
                  <span class="amount">¥{{ calculatedAmounts.medical.toFixed(2) }}</span>
                  <span class="formula">（自费 - 15000，上限100000）</span>
                </div>
              </template>
            </el-alert>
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
              <el-input v-model="deductionForm.housingLoan.houseAddress" placeholder="请输入房屋地址" />
            </el-form-item>
            <el-form-item label="是否首套住房">
              <el-radio-group v-model="deductionForm.housingLoan.isFirstHouse" @change="calculateLoanAmount">
                <el-radio :label="1">是</el-radio>
                <el-radio :label="0">否</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="贷款银行">
              <el-input v-model="deductionForm.housingLoan.loanBank" placeholder="请输入贷款银行" />
            </el-form-item>
            <el-form-item label="贷款开始时间">
              <el-date-picker v-model="deductionForm.housingLoan.loanStartDate" type="date" placeholder="请选择贷款开始时间" />
            </el-form-item>
            <el-form-item label="贷款总期限（月）">
              <el-input-number v-model="deductionForm.housingLoan.totalMonths" :min="1" :max="360" />
            </el-form-item>
            <el-form-item label="生效开始时间">
              <el-date-picker v-model="deductionForm.housingLoan.startDate" type="date" placeholder="请选择开始时间" />
            </el-form-item>
            <el-form-item label="生效结束时间">
              <el-date-picker v-model="deductionForm.housingLoan.endDate" type="date" placeholder="请选择结束时间" />
            </el-form-item>
            <el-divider />
            <el-alert :type="deductionForm.housingLoan.isFirstHouse === 1 ? 'success' : 'warning'" :closable="false">
              <template #title>
                <div class="result-box">
                  <span v-if="deductionForm.housingLoan.isFirstHouse === 1">系统计算月扣除金额：</span>
                  <span v-else>非首套住房，不符合扣除条件</span>
                  <span class="amount" v-if="deductionForm.housingLoan.isFirstHouse === 1">¥{{ calculatedAmounts.housingLoan.toFixed(2) }}</span>
                </div>
              </template>
            </el-alert>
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
              <el-input v-model="deductionForm.housingRent.rentAddress" placeholder="请输入租赁房屋地址" />
            </el-form-item>
            <el-form-item label="城市等级">
              <el-select v-model="deductionForm.housingRent.cityLevel" placeholder="请选择城市等级" @change="calculateRentAmount">
                <el-option label="直辖市/省会城市" :value="1" />
                <el-option label="市辖区" :value="2" />
                <el-option label="其他城市" :value="3" />
              </el-select>
            </el-form-item>
            <el-form-item label="本地是否有住房">
              <el-radio-group v-model="deductionForm.housingRent.hasHouseInCity" @change="calculateRentAmount">
                <el-radio :label="0">无</el-radio>
                <el-radio :label="1">有</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="月租金（参考）">
              <el-input v-model.number="deductionForm.housingRent.monthlyRent" type="number" placeholder="请输入月租金" />
            </el-form-item>
            <el-form-item label="租赁开始时间">
              <el-date-picker v-model="deductionForm.housingRent.startDate" type="date" placeholder="请选择租赁开始时间" />
            </el-form-item>
            <el-form-item label="租赁结束时间">
              <el-date-picker v-model="deductionForm.housingRent.endDate" type="date" placeholder="请选择租赁结束时间" />
            </el-form-item>
            <el-divider />
            <el-alert :type="deductionForm.housingRent.hasHouseInCity === 0 ? 'success' : 'warning'" :closable="false">
              <template #title>
                <div class="result-box">
                  <span v-if="deductionForm.housingRent.hasHouseInCity === 0">系统计算月扣除金额：</span>
                  <span v-else>本地已有住房，不符合扣除条件</span>
                  <span class="amount" v-if="deductionForm.housingRent.hasHouseInCity === 0">¥{{ calculatedAmounts.housingRent.toFixed(2) }}</span>
                </div>
              </template>
            </el-alert>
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
              <el-input v-model="deductionForm.elderly.elderName" placeholder="请输入被赡养人姓名" />
            </el-form-item>
            <el-form-item label="被赡养人年龄">
              <el-input-number v-model="deductionForm.elderly.elderAge" :min="60" />
            </el-form-item>
            <el-form-item label="是否独生子女">
              <el-radio-group v-model="deductionForm.elderly.isOnlyChild" @change="calculateElderlyAmount">
                <el-radio :label="1">是</el-radio>
                <el-radio :label="0">否</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="分摊比例" v-if="deductionForm.elderly.isOnlyChild === 0">
              <el-slider v-model="deductionForm.elderly.sharedRatio" :min="0" :max="50" :step="5" show-stops />
              <span>您承担：{{ deductionForm.elderly.sharedRatio }}%</span>
            </el-form-item>
            <el-form-item label="生效开始时间">
              <el-date-picker v-model="deductionForm.elderly.startDate" type="date" placeholder="请选择赡养开始时间" />
            </el-form-item>
            <el-divider />
            <el-alert type="success" :closable="false">
              <template #title>
                <div class="result-box">
                  <span>系统计算月扣除金额：</span>
                  <span class="amount">¥{{ calculatedAmounts.elderly.toFixed(2) }}</span>
                  <span class="formula" v-if="deductionForm.elderly.isOnlyChild === 1">（独生子女 3000元）</span>
                  <span class="formula" v-else>（非独生子女 × {{ deductionForm.elderly.sharedRatio }}%，最高1500元）</span>
                </div>
              </template>
            </el-alert>
            <el-form-item>
              <el-button type="primary" @click="saveDeduction('elderly')">保存扣除信息</el-button>
              <el-button @click="resetForm('elderly')">重置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-card shadow="hover" class="record-card">
      <template #header>
        <div class="record-header">
          <span class="record-title">填报记录</span>
          <div class="year-selector">
            <span>选择查询年度：</span>
            <el-select v-model="queryYear" @change="getFilingRecords" style="width: 120px;">
              <el-option v-for="year in availableYears" :key="year" :label="year + '年'" :value="year" />
            </el-select>
          </div>
        </div>
      </template>
      
      <div v-if="filingRecords.length === 0" class="empty-records">
        <div class="empty-icon">📋</div>
        <p class="empty-text">暂无扣除信息</p>
      </div>
      
      <el-table v-else :data="filingRecords" border style="width: 100%;">
        <el-table-column prop="deductTypeName" label="扣除项目" />
        <el-table-column prop="amount" label="扣除金额" :formatter="formatAmount" />
        <el-table-column prop="status" label="状态" :formatter="formatStatus" />
        <el-table-column prop="startDate" label="生效时间" :formatter="formatEffectiveTime" />
      </el-table>
      
      <div v-if="filingRecords.length > 0" class="total-row">
        <span class="total-label">合计扣除金额：</span>
        <span class="total-amount">¥{{ totalDeductionAmount.toFixed(2) }}</span>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { useFormDataStore } from '../../stores/formData'
import { ElMessage } from 'element-plus'
import taxSpecialDeductApi from '../../api/taxSpecialDeduct'
import messageApi from '../../api/message'

const formDataStore = useFormDataStore()
const activeTab = ref('children')
const currentDeductionAmount = ref(0)
const queryDate = ref(new Date())

const queryYear = ref(new Date().getFullYear())
const availableYears = ref([2024, 2025, 2026, 2027, 2028])
const filingRecords = ref([])
const totalDeductionAmount = ref(0)

// 从 store 初始化表单数据
const initFormFromStore = () => {
  const saved = formDataStore.specialDeduct || {}
  return {
    children: {
      childCount: saved.childEducation?.childCount || 1,
      educationStages: saved.childEducation?.educationStages || [],
      childName: saved.childEducation?.childName || '',
      isShared: saved.childEducation?.isShared || 0,
      sharedRatio: saved.childEducation?.sharedRatio || 100,
      startDate: saved.childEducation?.startDate || '',
      endDate: saved.childEducation?.endDate || ''
    },
    education: {
      educationType: saved.continueEducation?.educationType || '',
      educationName: saved.continueEducation?.educationName || '',
      institutionName: saved.continueEducation?.institutionName || '',
      certificateNo: saved.continueEducation?.certificateNo || '',
      startDate: saved.continueEducation?.startDate || '',
      endDate: saved.continueEducation?.endDate || ''
    },
    medical: {
      patientName: saved.seriousIllness?.patientName || '',
      patientRelation: saved.seriousIllness?.patientRelation || '',
      totalMedicalExpense: saved.seriousIllness?.totalMedicalExpense || 0,
      insuranceReimburse: saved.seriousIllness?.insuranceReimburse || 0,
      selfPayExpense: saved.seriousIllness?.selfPayExpense || 0,
      year: saved.seriousIllness?.year || ''
    },
    housingLoan: {
      houseAddress: saved.houseLoan?.houseAddress || '',
      isFirstHouse: saved.houseLoan?.isFirstHouse || 1,
      loanBank: saved.houseLoan?.loanBank || '',
      loanStartDate: saved.houseLoan?.loanStartDate || '',
      totalMonths: saved.houseLoan?.totalMonths || 240,
      startDate: saved.houseLoan?.startDate || '',
      endDate: saved.houseLoan?.endDate || ''
    },
    housingRent: {
      rentAddress: saved.houseRent?.rentAddress || '',
      cityLevel: saved.houseRent?.cityLevel || '',
      hasHouseInCity: saved.houseRent?.hasHouseInCity || 0,
      monthlyRent: saved.houseRent?.monthlyRent || 0,
      startDate: saved.houseRent?.startDate || '',
      endDate: saved.houseRent?.endDate || ''
    },
    elderly: {
      elderName: saved.elderSupport?.elderName || '',
      elderAge: saved.elderSupport?.elderAge || 60,
      isOnlyChild: saved.elderSupport?.isOnlyChild || 1,
      sharedRatio: saved.elderSupport?.sharedRatio || 50,
      startDate: saved.elderSupport?.startDate || ''
    }
  }
}

const deductionForm = reactive(initFormFromStore())

// 监听表单变化，自动保存到 store
const saveFormToStore = () => {
  formDataStore.updateSpecialDeduct('childEducation', deductionForm.children)
  formDataStore.updateSpecialDeduct('continueEducation', deductionForm.education)
  formDataStore.updateSpecialDeduct('seriousIllness', deductionForm.medical)
  formDataStore.updateSpecialDeduct('houseLoan', deductionForm.housingLoan)
  formDataStore.updateSpecialDeduct('houseRent', deductionForm.housingRent)
  formDataStore.updateSpecialDeduct('elderSupport', deductionForm.elderly)
}

// 深度监听表单变化
watch(deductionForm, saveFormToStore, { deep: true })

const calculatedAmounts = reactive({
  children: 2000,
  education: 0,
  medical: 0,
  housingLoan: 1000,
  housingRent: 0,
  elderly: 3000
})

const calculateChildrenAmount = () => {
  const form = deductionForm.children
  const base = 2000
  const ratio = form.isShared === 1 ? form.sharedRatio / 100 : 1
  calculatedAmounts.children = base * form.childCount * ratio
}

const calculateEducationAmount = () => {
  const type = deductionForm.education.educationType
  calculatedAmounts.education = type === 1 ? 400 : (type === 2 ? 300 : 0)
}

const calculateMedicalAmount = () => {
  const selfPay = deductionForm.medical.selfPayExpense || 0
  const deductible = Math.max(0, selfPay - 15000)
  calculatedAmounts.medical = Math.min(deductible, 100000)
}

const calculateLoanAmount = () => {
  calculatedAmounts.housingLoan = deductionForm.housingLoan.isFirstHouse === 1 ? 1000 : 0
}

const calculateRentAmount = () => {
  const cityLevel = deductionForm.housingRent.cityLevel
  const hasHouse = deductionForm.housingRent.hasHouseInCity
  if (hasHouse === 1) {
    calculatedAmounts.housingRent = 0
    return
  }
  const amounts = { 1: 1500, 2: 1100, 3: 800 }
  calculatedAmounts.housingRent = amounts[cityLevel] || 0
}

const calculateElderlyAmount = () => {
  const isOnlyChild = deductionForm.elderly.isOnlyChild
  const ratio = deductionForm.elderly.sharedRatio / 100
  if (isOnlyChild === 1) {
    calculatedAmounts.elderly = 3000
  } else {
    calculatedAmounts.elderly = Math.min(3000 * ratio, 1500)
  }
}

onMounted(() => {
  getCurrentDeductionAmount()
  getFilingRecords()
})

const getCurrentDeductionAmount = async () => {
  try {
    const date = queryDate.value
    const year = date ? new Date(date).getFullYear() : new Date().getFullYear()
    const month = date ? new Date(date).getMonth() + 1 : new Date().getMonth() + 1
    const res = await taxSpecialDeductApi.getDeductAmount(year, month)
    currentDeductionAmount.value = res || 0
  } catch (error) {
    console.error('获取扣除总额失败:', error)
    currentDeductionAmount.value = 0
  }
}

const saveDeduction = async (type) => {
  const form = deductionForm[type]
  let apiMethod = null
  let data = null

  switch (type) {
    case 'children':
      apiMethod = taxSpecialDeductApi.addChildEducation
      data = {
        childName: form.childName,
        childCount: form.childCount,
        educationStage: form.educationStages.join(','),
        isShared: form.isShared,
        sharedRatio: form.sharedRatio,
        startDate: form.startDate,
        endDate: form.endDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      }
      break
    case 'education':
      apiMethod = taxSpecialDeductApi.addContinueEducation
      data = {
        educationType: form.educationType,
        educationName: form.educationName,
        institutionName: form.institutionName,
        certificateNo: form.certificateNo,
        startDate: form.startDate,
        endDate: form.endDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      }
      break
    case 'medical':
      apiMethod = taxSpecialDeductApi.addSeriousIllness
      data = {
        patientName: form.patientName,
        patientRelation: form.patientRelation,
        totalMedicalExpense: form.totalMedicalExpense,
        insuranceReimburse: form.insuranceReimburse,
        selfPayExpense: form.selfPayExpense,
        year: form.year ? new Date(form.year).getFullYear() : new Date().getFullYear(),
        startDate: form.startDate,
        endDate: form.endDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      }
      break
    case 'housingLoan':
      apiMethod = taxSpecialDeductApi.addHouseLoan
      data = {
        houseAddress: form.houseAddress,
        isFirstHouse: form.isFirstHouse,
        loanBank: form.loanBank,
        loanStartDate: form.loanStartDate,
        totalMonths: form.totalMonths,
        startDate: form.startDate,
        endDate: form.endDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      }
      break
    case 'housingRent':
      apiMethod = taxSpecialDeductApi.addHouseRent
      data = {
        rentAddress: form.rentAddress,
        cityLevel: form.cityLevel,
        hasHouseInCity: form.hasHouseInCity,
        monthlyRent: form.monthlyRent,
        startDate: form.startDate,
        endDate: form.endDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      }
      break
    case 'elderly':
      apiMethod = taxSpecialDeductApi.addElderSupport
      data = {
        elderName: form.elderName,
        elderAge: form.elderAge,
        isOnlyChild: form.isOnlyChild,
        sharedRatio: form.isOnlyChild === 1 ? 100 : form.sharedRatio,
        startDate: form.startDate,
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      }
      break
  }

  if (!apiMethod) {
    ElMessage.error('未知的扣除类型')
    return
  }

  try {
    await apiMethod(data)
    ElMessage.success('保存成功')
    getCurrentDeductionAmount()
    
    // 触发专项附加扣除分析消息
    try {
      const taxYear = new Date().getFullYear()
      await messageApi.triggerDeductMessages(taxYear)
      console.log('专项附加扣除消息生成成功')
    } catch (msgError) {
      console.warn('专项附加扣除消息生成失败:', msgError)
    }
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error(error.response?.data?.message || '保存失败')
  }
}

const resetForm = (type) => {
  const form = deductionForm[type]
  Object.keys(form).forEach(key => {
    if (typeof form[key] === 'number') {
      form[key] = key === 'childCount' || key === 'isShared' || key === 'isFirstHouse' || key === 'hasHouseInCity' || key === 'isOnlyChild' ? 1 : 0
    } else if (typeof form[key] === 'boolean') {
      form[key] = true
    } else if (Array.isArray(form[key])) {
      form[key] = []
    } else {
      form[key] = ''
    }
  })
}

const getFilingRecords = async () => {
  try {
    const res = await taxSpecialDeductApi.getFilingRecords(queryYear.value)
    filingRecords.value = res || []
    calculateTotalAmount()
  } catch (error) {
    console.error('获取填报记录失败:', error)
    filingRecords.value = []
    totalDeductionAmount.value = 0
  }
}

const calculateTotalAmount = () => {
  totalDeductionAmount.value = filingRecords.value.reduce((sum, record) => {
    return sum + (record.amount || 0)
  }, 0)
}

const formatAmount = (row, column) => {
  return '¥' + (row.amount || 0).toFixed(2)
}

const formatStatus = (row, column) => {
  const statusMap = {
    '1': '已生效',
    '0': '待审核',
    '2': '已过期',
    '-1': '已作废'
  }
  return statusMap[row.status] || row.status
}

const formatEffectiveTime = (row, column) => {
  const startDate = row.startDate ? formatDate(row.startDate) : '-';
  const endDate = row.endDate ? formatDate(row.endDate) : '至今';
  return startDate + ' - ' + endDate;
}

const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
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

.result-box {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.result-box .amount {
  font-size: 20px;
  font-weight: bold;
  color: #67c23a;
}

.result-box .formula {
  font-size: 14px;
  color: #999;
}

.record-card {
  margin-top: 20px;
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.record-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.year-selector {
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}

.year-selector span {
  font-size: 14px;
  color: #666;
  white-space: nowrap;
}

.empty-records {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 14px;
  color: #999;
  margin: 0;
}

.total-row {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
  padding: 15px 20px;
  background: #f9f9f9;
  margin-top: 10px;
  border-radius: 0 0 8px 8px;
}

.total-label {
  font-size: 14px;
  color: #666;
}

.total-amount {
  font-size: 18px;
  font-weight: bold;
  color: #409eff;
}

@media (max-width: 768px) {
  .record-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .total-row {
    justify-content: center;
  }
}
</style>