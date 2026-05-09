<template>
  <div class="income-analysis">
    <div class="page-header">
      <h2>📊 收入分布分析</h2>
    </div>

    <div class="stats-overview">
      <div class="stat-item">
        <span class="label">用户总数</span>
        <span class="value">{{ platformStats?.totalUsers || 0 }} 人</span>
      </div>
      <div class="stat-item">
        <span class="label">累计纳税</span>
        <span class="value">¥{{ formatMoney(platformStats?.totalTaxAmount) }}</span>
      </div>
      <div class="stat-item">
        <span class="label">人均纳税</span>
        <span class="value">¥{{ formatMoney(platformStats?.avgTaxPerUser) }}</span>
      </div>
    </div>

    <div class="charts-row">
      <div class="chart-container">
        <div class="chart-header">
          <h3>收入区间分布</h3>
        </div>
        <div ref="incomeDistChart" class="chart"></div>
      </div>
      <div class="chart-container">
        <div class="chart-header">
          <h3>收入占比</h3>
        </div>
        <div ref="incomePieChart" class="chart"></div>
      </div>
    </div>

    <div class="charts-row">
      <div class="chart-container">
        <div class="chart-header">
          <h3>城市纳税排行</h3>
        </div>
        <div ref="cityChart" class="chart"></div>
      </div>
      <div class="chart-container">
        <div class="chart-header">
          <h3>收入与纳税关系</h3>
        </div>
        <div ref="scatterChart" class="chart"></div>
      </div>
    </div>

    <div class="table-section">
      <div class="section-header">
        <h3>收入区间明细</h3>
      </div>
      <el-table :data="incomeDistribution" border>
        <el-table-column prop="incomeRange" label="收入区间" />
        <el-table-column prop="userCount" label="人数" />
        <el-table-column prop="proportion" label="占比" />
        <el-table-column label="预估税额" :formatter="formatEstimatedTax" />
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'

const platformStats = ref(null)
const incomeDistribution = ref([])
const cityTaxStats = ref([])

const incomeDistChart = ref(null)
const incomePieChart = ref(null)
const cityChart = ref(null)
const scatterChart = ref(null)

let chartInstances = []

const formatMoney = (value) => {
  if (!value) return '0.00'
  const num = parseFloat(value)
  if (num >= 100000000) return (num / 100000000).toFixed(2) + '亿'
  if (num >= 10000) return (num / 10000).toFixed(2) + '万'
  return num.toLocaleString('zh-CN', { minimumFractionDigits: 2 })
}

const formatEstimatedTax = (row) => {
  const avgTax = parseFloat(platformStats.value?.avgTaxPerUser) || 5000
  const estimate = row.userCount * avgTax * 12
  return '¥' + formatMoney(estimate)
}

const loadData = async () => {
  try {
    const [statsRes, incomeRes, cityRes] = await Promise.all([
      fetch('/api/analysis/platform/stats'),
      fetch('/api/analysis/platform/income-distribution'),
      fetch('/api/analysis/platform/city-tax')
    ])
    
    const statsData = await statsRes.json()
    const incomeData = await incomeRes.json()
    const cityData = await cityRes.json()
    
    if (statsData.code === 0) platformStats.value = statsData.data
    if (incomeData.code === 0) incomeDistribution.value = incomeData.data
    if (cityData.code === 0) cityTaxStats.value = cityData.data
    
    renderCharts()
  } catch (error) {
    console.error('加载数据失败:', error)
  }
}

const renderCharts = () => {
  const ranges = incomeDistribution.value.map(item => item.incomeRange)
  const counts = incomeDistribution.value.map(item => item.userCount)
  const proportions = incomeDistribution.value.map(item => parseFloat(item.proportion))
  
  const incomeDistChartInstance = echarts.init(incomeDistChart.value)
  chartInstances.push(incomeDistChartInstance)
  incomeDistChartInstance.setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: ranges },
    yAxis: { type: 'value' },
    series: [{
      type: 'bar',
      data: counts,
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#6366F1' },
          { offset: 1, color: '#8B5CF6' }
        ]),
        borderRadius: [6, 6, 0, 0]
      }
    }]
  })
  
  const incomePieChartInstance = echarts.init(incomePieChart.value)
  chartInstances.push(incomePieChartInstance)
  incomePieChartInstance.setOption({
    tooltip: { trigger: 'item', formatter: '{b}: {c}人 ({d}%)' },
    legend: { orient: 'vertical', right: '5%', top: 'center' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['40%', '50%'],
      itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
      data: ranges.map((range, index) => ({
        value: counts[index],
        name: range,
        itemStyle: { color: ['#6366F1', '#8B5CF6', '#A78BFA', '#C4B5FD', '#DDD6FE'][index] }
      }))
    }]
  })
  
  const cityChartInstance = echarts.init(cityChart.value)
  chartInstances.push(cityChartInstance)
  const cities = cityTaxStats.value.slice(0, 10).map(item => item.city)
  const taxes = cityTaxStats.value.slice(0, 10).map(item => parseFloat(item.totalTax) / 10000)
  
  cityChartInstance.setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'value', axisLabel: { formatter: '{value}万' } },
    yAxis: { type: 'category', data: cities.reverse() },
    series: [{
      type: 'bar',
      data: taxes.reverse(),
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: '#10B981' },
          { offset: 1, color: '#34D399' }
        ]),
        borderRadius: [0, 6, 6, 0]
      }
    }]
  })
  
  const scatterChartInstance = echarts.init(scatterChart.value)
  chartInstances.push(scatterChartInstance)
  const scatterData = ranges.map((range, index) => ({
    value: [counts[index], proportions[index] * 10],
    name: range
  }))
  
  scatterChartInstance.setOption({
    tooltip: { trigger: 'item', formatter: '{b}: {c[0]}人, 占比{c[1]}%' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'value', name: '人数' },
    yAxis: { type: 'value', name: '占比(×10)' },
    series: [{
      type: 'scatter',
      data: scatterData,
      symbolSize: data => data.value[0] / 5,
      itemStyle: {
        color: '#F59E0B',
        shadowBlur: 10,
        shadowColor: 'rgba(245, 158, 11, 0.5)'
      }
    }]
  })
}

const handleResize = () => {
  chartInstances.forEach(chart => chart?.resize())
}

onMounted(() => {
  loadData()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstances.forEach(chart => chart?.dispose())
})
</script>

<style scoped>
.income-analysis {
  padding: 20px;
  background: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.page-header {
  margin-bottom: 24px;
}

.page-header h2 {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.stats-overview {
  display: flex;
  gap: 32px;
  background: #fff;
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.stat-item {
  display: flex;
  flex-direction: column;
}

.stat-item .label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 4px;
}

.stat-item .value {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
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

.table-section {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.section-header {
  margin-bottom: 16px;
}

.section-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.el-table {
  width: 100%;
}
</style>
