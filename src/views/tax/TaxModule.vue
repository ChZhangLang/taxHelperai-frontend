<template>
  <div class="tax-module">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <h3>办税模块</h3>
        </div>
      </template>
      
      <el-tabs v-model="activeTab" tab-position="left">
        <el-tab-pane label="综合年度汇算" name="annual">
          <AnnualTax />
        </el-tab-pane>
        <el-tab-pane label="月度汇算" name="monthly">
          <MonthlyTax />
        </el-tab-pane>
      </el-tabs>
    </el-card>
    
    <!-- 政策智能规则板块 -->
    <el-card shadow="hover" class="rules-card">
      <template #header>
        <div class="rules-header">
          <h3>政策智能规则</h3>
          <span class="rule-count">共 {{ policiesWithRules.length }} 条政策</span>
        </div>
      </template>
      
      <el-collapse v-model="activeNames" accordion>
        <el-collapse-item
          v-for="policy in policiesWithRules"
          :key="policy.id"
          :title="policy.title"
        >
          <div class="rules-list">
            <div class="rules-label">智能规则：</div>
            <div v-if="policy.rules && policy.rules.length > 0" class="rules-content">
              <el-row :gutter="16">
                <el-col
                  v-for="(rule, index) in policy.rules"
                  :key="index"
                  :span="8"
                >
                  <div class="rule-card">
                    <div class="rule-name">{{ rule.name }}</div>
                    <div class="rule-amount">¥{{ rule.amount }}/{{ getUnitText(rule.unit) }}</div>
                  </div>
                </el-col>
              </el-row>
            </div>
            <div v-else class="no-rules">
              暂无有效规则
            </div>
          </div>
        </el-collapse-item>
      </el-collapse>
      
      <div v-if="policiesWithRules.length === 0" class="empty-state">
        <el-empty description="暂无包含计税规则的政策" />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import AnnualTax from './AnnualTax.vue'
import MonthlyTax from './MonthlyTax.vue'
import { policyApi } from '../../api/policy'

const activeTab = ref('annual')
const activeNames = ref([])
const policyList = ref([])

// 获取包含有效规则的政策
const policiesWithRules = computed(() => {
  return policyList.value.filter(policy => {
    if (!policy.aiRules) return false
    try {
      const rules = JSON.parse(policy.aiRules)
      policy.rules = rules
      return Array.isArray(rules) && rules.length > 0
    } catch (e) {
      return false
    }
  })
})

// 获取单位文本
const getUnitText = (unit) => {
  return unit === 'per_month' ? '月' : '年'
}

// 获取政策列表
const getPolicyList = async () => {
  try {
    const res = await policyApi.getPolicyList({
      pageNum: 1,
      pageSize: 100
    })
    policyList.value = res.records || []
  } catch (error) {
    console.error('获取政策列表失败:', error)
  }
}

onMounted(() => {
  getPolicyList()
})
</script>

<style scoped>
.tax-module {
  background: #ffffff;
  padding: 10px;
}

.card-header {
  display: flex;
  align-items: center;
  padding: 0;
}

.card-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: bold;
  color: #333333;
}

.rules-card {
  margin-top: 10px;
}

.rules-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.rules-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.rule-count {
  font-size: 14px;
  color: #999;
}

.rules-list {
  padding: 8px 0;
}

.rules-label {
  font-size: 14px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 10px;
}

.rules-content {
  padding: 8px 0;
}

.rule-card {
  background: #f9f9f9;
  border-radius: 6px;
  padding: 12px;
  text-align: center;
  margin-bottom: 8px;
}

.rule-name {
  font-size: 13px;
  font-weight: bold;
  color: #333;
  margin-bottom: 6px;
}

.rule-amount {
  font-size: 14px;
  color: #409eff;
  font-weight: bold;
}

.no-rules {
  font-size: 13px;
  color: #999;
  padding: 8px;
  text-align: center;
}

.empty-state {
  padding: 30px 0;
}

@media (max-width: 768px) {
  .tax-module {
    padding: 10px;
  }
  
  .card-header h3 {
    font-size: 16px;
  }
}
</style>