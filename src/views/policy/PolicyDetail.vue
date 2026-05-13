<template>
  <div class="policy-detail">
    <el-button type="primary" @click="goBack">返回列表</el-button>
    
    <el-card class="policy-card" v-loading="loading">
      <template #header>
        <div class="card-header">
          <h2>{{ policyDetail.title }}</h2>
          <span class="policy-type">{{ policyTypeMap[policyDetail.type] }}</span>
        </div>
      </template>
      
      <div class="policy-content">
        <p>{{ policyDetail.content }}</p>
      </div>
      
      <div class="policy-meta">
        <span>创建人：{{ policyDetail.createUser }}</span>
        <span>创建时间：{{ formatDate(policyDetail.createTime) }}</span>
      </div>
    </el-card>
    
    <!-- 申报指引（仅政策类型为3时显示） -->
    <el-card class="guide-card" v-if="policyDetail.type === 3 && policyDetail.guideList && policyDetail.guideList.length > 0" style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
          <h3>申报指引</h3>
        </div>
      </template>
      
      <div class="guide-content">
        <el-descriptions :column="1">
          <el-descriptions-item label="申报步骤">
            <ol class="steps-list">
              <li v-for="(step, index) in policyDetail.guideList[0].steps.split('\n').filter(s => s.trim())" :key="index">{{ step }}</li>
            </ol>
          </el-descriptions-item>
          <el-descriptions-item label="易错点">
            <p>{{ policyDetail.guideList[0].tips }}</p>
          </el-descriptions-item>
          <el-descriptions-item label="材料清单">
            <p>{{ policyDetail.guideList[0].materials }}</p>
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { policyApi } from '../../api/policy'
import { policyTypeMap, formatDate } from '../../utils/common'

const router = useRouter()
const route = useRoute()
const loading = ref(false)
const policyDetail = ref({})

// 挂载时获取政策详情
onMounted(() => {
  const id = route.params.id
  getPolicyDetail(id)
})

// 获取政策详情
const getPolicyDetail = async (id) => {
  loading.value = true
  try {
    const res = await policyApi.getPolicyDetail(id)
    policyDetail.value = res
  } catch (error) {
    console.error('获取政策详情失败:', error)
  } finally {
    loading.value = false
  }
}

// 返回列表
const goBack = () => {
  router.push('/policy')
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
.policy-detail {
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

.card-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: bold;
  color: #333;
}

.card-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.policy-type {
  padding: 4px 12px;
  background-color: #ecf5ff;
  color: #409eff;
  border-radius: 12px;
  font-size: 14px;
}

.policy-content {
  margin: 20px 0;
  line-height: 1.6;
  color: #333;
}

.policy-meta {
  display: flex;
  justify-content: space-between;
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px solid #e4e7ed;
  color: #909399;
  font-size: 14px;
}

.guide-content {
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

.steps-list {
  margin: 0;
  padding-left: 24px;
}

.steps-list li {
  padding: 8px 0;
  border-bottom: 1px dashed #e4e7ed;
  line-height: 1.6;
}

.steps-list li:last-child {
  border-bottom: none;
}
</style>