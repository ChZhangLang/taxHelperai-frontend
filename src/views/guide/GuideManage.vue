<template>
  <div class="guide-manage">
    <el-card>
      <template #header>
        <div class="card-header">
          <h3>申报指引管理</h3>
        </div>
      </template>
      
      <el-form
        ref="guideFormRef"
        :model="guideForm"
        :rules="guideRules"
        label-width="100px"
      >
        <el-form-item label="政策选择" prop="policyId">
          <el-select
            v-model="guideForm.policyId"
            placeholder="请选择政策"
            filterable
            style="width: 100%"
          >
            <el-option
              v-for="policy in policyList"
              :key="policy.id"
              :label="policy.title"
              :value="policy.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="申报步骤" prop="steps">
          <el-input
            v-model="guideForm.steps"
            type="textarea"
            rows="6"
            placeholder="请输入申报步骤，每步一行"
          />
        </el-form-item>
        <el-form-item label="易错点" prop="tips">
          <el-input
            v-model="guideForm.tips"
            type="textarea"
            rows="3"
            placeholder="请输入易错点"
          />
        </el-form-item>
        <el-form-item label="材料清单" prop="materials">
          <el-input
            v-model="guideForm.materials"
            type="textarea"
            rows="3"
            placeholder="请输入材料清单"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSubmitGuide" :loading="loading">提交</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <!-- 已绑定的申报指引 -->
    <el-card v-if="guideInfo" style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
          <h3>已绑定的申报指引</h3>
          <el-button type="primary" size="small" @click="handleEditGuide">重新编辑</el-button>
        </div>
      </template>
      
      <div class="guide-info">
        <el-descriptions :column="1">
          <el-descriptions-item label="政策名称">
            <span>{{ getPolicyName(guideInfo.policyId) }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="申报步骤">
            <ol class="steps-list">
              <li v-for="(step, index) in guideInfo.steps.split('\n').filter(s => s.trim())" :key="index">{{ step }}</li>
            </ol>
          </el-descriptions-item>
          <el-descriptions-item label="易错点">
            <p>{{ guideInfo.tips }}</p>
          </el-descriptions-item>
          <el-descriptions-item label="材料清单">
            <p>{{ guideInfo.materials }}</p>
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useFormDataStore } from '../../stores/formData'
import { policyApi } from '../../api/policy'
import { guideApi } from '../../api/guide'
import { ElMessage } from 'element-plus'

const formDataStore = useFormDataStore()
const loading = ref(false)
const policyList = ref([])
const guideFormRef = ref(null)
// 从 store 加载表单数据
const guideForm = ref({
  ...formDataStore.guide
})
const guideInfo = ref(null)

// 监听表单变化
watch(guideForm, (newVal) => {
  formDataStore.updateGuide(newVal)
}, { deep: true })

// 表单验证规则
const guideRules = ref({
  policyId: [
    { required: true, message: '请选择政策', trigger: 'change' }
  ],
  steps: [
    { required: true, message: '请输入申报步骤', trigger: 'blur' }
  ],
  tips: [
    { required: true, message: '请输入易错点', trigger: 'blur' }
  ],
  materials: [
    { required: true, message: '请输入材料清单', trigger: 'blur' }
  ]
})

// 挂载时获取政策列表
onMounted(() => {
  getPolicyList()
})

// 获取政策列表
const getPolicyList = async () => {
  try {
    const res = await policyApi.getPolicyList({ type: 3, pageNum: 1, pageSize: 100 })
    policyList.value = res.records || []
  } catch (error) {
    console.error('获取政策列表失败:', error)
  }
}

// 提交申报指引
const handleSubmitGuide = async () => {
  if (!guideFormRef.value) return
  await guideFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        await guideApi.addGuide(guideForm.value)
        ElMessage.success('提交申报指引成功')
        guideInfo.value = { ...guideForm.value }
      } catch (error) {
        console.error('提交申报指引失败:', error)
        ElMessage.error('提交申报指引失败')
      } finally {
        loading.value = false
      }
    }
  })
}

// 重新编辑
const handleEditGuide = () => {
  if (guideInfo.value) {
    guideForm.value = { ...guideInfo.value }
    guideInfo.value = null
  }
}

// 获取政策名称
const getPolicyName = (policyId) => {
  const policy = policyList.value.find(p => p.id === policyId)
  return policy ? policy.title : ''
}

// 格式化申报步骤
const formatSteps = (steps) => {
  if (!steps) return ''
  try {
    const parsedSteps = typeof steps === 'string' ? JSON.parse(steps) : steps
    return JSON.stringify(parsedSteps, null, 2)
  } catch (error) {
    return steps
  }
}
</script>

<style scoped>
.guide-manage {
  background-color: #fff;
  padding: 20px;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.guide-info {
  margin-top: 20px;
}

pre {
  background-color: #f5f7fa;
  padding: 15px;
  border-radius: 4px;
  overflow-x: auto;
  font-family: 'Courier New', Courier, monospace;
  font-size: 14px;
  line-height: 1.5;
}
</style>