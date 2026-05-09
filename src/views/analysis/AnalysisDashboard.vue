<template>
  <div class="analysis-dashboard">
    <div class="page-header">
      <h2>税务数据分析中心</h2>
      <div class="year-selector">
        <el-select v-model="selectedYear" @change="loadData">
          <el-option label="2026年" :value="2026" />
          <el-option label="2025年" :value="2025" />
          <el-option label="2024年" :value="2024" />
        </el-select>
      </div>
    </div>

    <div class="summary-cards">
      <div class="card">
        <div class="card-icon income-icon">
          <span class="icon">💰</span>
        </div>
        <div class="card-content">
          <div class="card-title">年度总收入</div>
          <div class="card-value">¥{{ formatMoney(annualSummary?.totalIncome) }}</div>
          <div class="card-change" :class="annualSummary?.incomeGrowth >= 0 ? 'positive' : 'negative'">
            {{ annualSummary?.incomeGrowth >= 0 ? '↑' : '↓' }} {{ Math.abs(annualSummary?.incomeGrowth || 0) }}%
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-icon tax-icon">
          <span class="icon">📊</span>
        </div>
        <div class="card-content">
          <div class="card-title">年度纳税额</div>
          <div class="card-value">¥{{ formatMoney(annualSummary?.totalTax) }}</div>
          <div class="card-change" :class="annualSummary?.taxGrowth >= 0 ? 'positive' : 'negative'">
            {{ annualSummary?.taxGrowth >= 0 ? '↑' : '↓' }} {{ Math.abs(annualSummary?.taxGrowth || 0) }}%
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-icon deduct-icon">
          <span class="icon">🎯</span>
        </div>
        <div class="card-content">
          <div class="card-title">专项扣除总额</div>
          <div class="card-value">¥{{ formatMoney(annualSummary?.totalDeduct) }}</div>
          <div class="card-hint">已享受扣除优惠</div>
        </div>
      </div>
      <div class="card">
        <div class="card-icon rate-icon">
          <span class="icon">📈</span>
        </div>
        <div class="card-content">
          <div class="card-title">实际税率</div>
          <div class="card-value">{{ annualSummary?.averageTaxRate || 0 }}%</div>
          <div class="card-hint">{{ getTaxLevel(annualSummary?.averageTaxRate) }}</div>
        </div>
      </div>
    </div>

    <div class="charts-row">
      <div class="chart-container">
        <div class="chart-header">
          <h3>月度收入趋势</h3>
        </div>
        <div ref="incomeChart" class="chart"></div>
      </div>
      <div class="chart-container">
        <div class="chart-header">
          <h3>月度纳税趋势</h3>
        </div>
        <div ref="taxChart" class="chart"></div>
      </div>
    </div>

    <div class="charts-row">
      <div class="chart-container">
        <div class="chart-header">
          <h3>专项附加扣除占比</h3>
        </div>
        <div ref="deductChart" class="chart"></div>
      </div>
      <div class="chart-container">
        <div class="chart-header">
          <h3>月度扣除趋势</h3>
        </div>
        <div ref="deductTrendChart" class="chart"></div>
      </div>
    </div>

    <div class="action-bar">
      <el-button type="primary" @click="goToReport">
        <span>📋</span> 生成税负分析报告
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'
import { useRouter } from 'vue-router'

const router = useRouter()
const selectedYear = ref(2026)
const annualSummary = ref(null)
const monthlyTrend = ref([])
const deductRatio = ref([])

const incomeChart = ref(null)
const taxChart = ref(null)
const deductChart = ref(null)
const deductTrendChart = ref(null)

let incomeChartInstance = null
let taxChartInstance = null
let deductChartInstance = null
let deductTrendChartInstance = null

const formatMoney = (value) => {
  if (!value) return '0.00'
  return parseFloat(value).toLocaleString('zh-CN', { minimumFractionDigits: 2 })
}

const getTaxLevel = (rate) => {
  if (!rate) return '暂无数据'
  if (rate <= 5) return '低税负'
  if (rate <= 15) return '中等税负'
  if (rate <= 25) return '较高税负'
  return '高税负'
}

const loadData = async () => {
  try {
    const [summaryRes, trendRes, deductRes] = await Promise.all([
      fetch(`/api/analysis/user/annual?year=${selectedYear.value}`),
      fetch(`/api/analysis/user/monthly-trend?year=${selectedYear.value}`),
      fetch(`/api/analysis/user/deduct-ratio?year=${selectedYear.value}`)
    ])
    
    const summaryData = await summaryRes.json()
    const trendData = await trendRes.json()
    const deductData = await deductRes.json()
    
    if (summaryData.code === 0) {
      annualSummary.value = summaryData.data
    }
    if (trendData.code === 0) {
      monthlyTrend.value = trendData.data
    }
    if (deductData.code === 0) {
      deductRatio.value = deductData.data
    }
    
    renderCharts()
  } catch (error) {
    console.error('加载数据失败:', error)
  }
}

const renderCharts = () => {
  const months = monthlyTrend.value.map(item => item.monthName)
  const incomeData = monthlyTrend.value.map(item => parseFloat(item.income) || 0)
  const taxData = monthlyTrend.value.map(item => parseFloat(item.tax) || 0)
  const deductData = monthlyTrend.value.map(item => parseFloat(item.deduct) || 0)
  
  if (incomeChartInstance) {
    incomeChartInstance.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: months },
      yAxis: { type: 'value', axisLabel: { formatter: '¥{value}' } },
      series: [{
        name: '收入',
        type: 'line',
        smooth: true,
        data: incomeData,
        areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
          { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
        ]) },
        lineStyle: { color: '#409EFF', width: 3 },
        itemStyle: { color: '#409EFF' }
      }]
    })
  }
  
  if (taxChartInstance) {
    taxChartInstance.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: months },
      yAxis: { type: 'value', axisLabel: { formatter: '¥{value}' } },
      series: [{
        name: '纳税额',
        type: 'line',
        smooth: true,
        data: taxData,
        areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(245, 108, 108, 0.3)' },
          { offset: 1, color: 'rgba(245, 108, 108, 0.05)' }
        ]) },
        lineStyle: { color: '#F56C6C', width: 3 },
        itemStyle: { color: '#F56C6C' }
      }]
    })
  }
  
  if (deductChartInstance) {
    const deductNames = deductRatio.value.map(item => item.deductTypeName)
    const deductValues = deductRatio.value.map(item => parseFloat(item.amount) || 0)
    
    deductChartInstance.setOption({
      tooltip: { 
        trigger: 'item',
        formatter: '{b}: ¥{c} ({d}%)'
      },
      legend: { 
        orient: 'vertical', 
        right: '5%', 
        top: 'center' 
      },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['40%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: { show: false },
        emphasis: {
          label: { show: true, fontSize: 18, fontWeight: 'bold' }
        },
        labelLine: { show: false },
        data: deductNames.map((name, index) => ({
          value: deductValues[index],
          name,
          itemStyle: { color: ['#67C23A', '#409EFF', '#E6A23C', '#F56C6C', '#909399', '#B37FEB'][index] }
        }))
      }]
    })
  }
  
  if (deductTrendChartInstance) {
    deductTrendChartInstance.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: months },
      yAxis: { type: 'value', axisLabel: { formatter: '¥{value}' } },
      series: [{
        name: '扣除额',
        type: 'bar',
        data: deductData,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#67C23A' },
            { offset: 1, color: '#85CE61' }
          ]),
          borderRadius: [4, 4, 0, 0]
        }
      }]
    })
  }
}

const initCharts = () => {
  if (incomeChart.value) {
    incomeChartInstance = echarts.init(incomeChart.value)
  }
  if (taxChart.value) {
    taxChartInstance = echarts.init(taxChart.value)
  }
  if (deductChart.value) {
    deductChartInstance = echarts.init(deductChart.value)
  }
  if (deductTrendChart.value) {
    deductTrendChartInstance = echarts.init(deductTrendChart.value)
  }
}

const handleResize = () => {
  incomeChartInstance?.resize()
  taxChartInstance?.resize()
  deductChartInstance?.resize()
  deductTrendChartInstance?.resize()
}

const goToReport = () => {
  router.push('/analysis/report')
}

onMounted(() => {
  initCharts()
  loadData()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  incomeChartInstance?.dispose()
  taxChartInstance?.dispose()
  deductChartInstance?.dispose()
  deductTrendChartInstance?.dispose()
})

watch(selectedYear, () => {
  loadData()
})
</script>

<style scoped>
.analysis-dashboard {
  padding: 20px;
  background: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-header h2 {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.year-selector {
  .el-select {
    width: 150px;
  }
}

.summary-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.card {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.card-icon {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
}

.income-icon { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
.tax-icon { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); }
.deduct-icon { background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); }
.rate-icon { background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); }

.card-icon .icon { font-size: 24px; }

.card-content {
  flex: 1;
}

.card-title {
  font-size: 13px;
  color: #909399;
  margin-bottom: 4px;
}

.card-value {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.card-change {
  font-size: 12px;
  margin-top: 4px;
}

.card-change.positive { color: #67C23A; }
.card-change.negative { color: #F56C6C; }

.card-hint {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.charts-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.chart-container {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.chart-header {
  margin-bottom: 16px;
}

.chart-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.chart {
  height: 300px;
}

.action-bar {
  display: flex;
  justify-content: center;
  padding: 20px;
}

.action-bar .el-button {
  padding: 12px 32px;
  font-size: 16px;
  border-radius: 8px;
}
</style>
