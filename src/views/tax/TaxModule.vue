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
        <el-tab-pane label="专项附加扣除" name="deduction">
          <SpecialDeduction />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import AnnualTax from './AnnualTax.vue'
import MonthlyTax from './MonthlyTax.vue'
import SpecialDeduction from './SpecialDeduction.vue'

const activeTab = ref('annual')
</script>

<style scoped>
.tax-module {
  min-height: 100vh;
  background: #ffffff;
  padding: 30px;
}

.card-header {
  display: flex;
  align-items: center;
  padding: 0;
}

.card-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
  color: #333333;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .tax-module {
    padding: 15px;
  }
  
  .card-header h3 {
    font-size: 16px;
  }
}
</style>