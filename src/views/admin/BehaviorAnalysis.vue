<template>
  <div class="behavior-analysis">
    <div class="page-header">
      <h2>📈 用户行为分析</h2>
      <div class="time-selector">
        <el-select v-model="selectedDays" @change="loadData">
          <el-option label="近7天" :value="7" />
          <el-option label="近14天" :value="14" />
          <el-option label="近30天" :value="30" />
        </el-select>
      </div>
    </div>

    <div class="stats-cards">
      <div class="card">
        <div class="card-icon">🔑</div>
        <div class="card-content">
          <div class="card-title">累计登录</div>
          <div class="card-value">{{ totalLogin }}</div>
        </div>
      </div>
      <div class="card">
        <div class="card-icon">🔍</div>
        <div class="card-content">
          <div class="card-title">政策查询</div>
          <div class="card-value">{{ totalQuery }}</div>
        </div>
      </div>
      <div class="card">
        <div class="card-icon">🧮</div>
        <div class="card-content">
          <div class="card-title">计税计算</div>
          <div class="card-value">{{ totalCalculate }}</div>
        </div>
      </div>
      <div class="card">
        <div class="card-icon">📝</div>
        <div class="card-content">
          <div class="card-title">扣除更新</div>
          <div class="card-value">{{ totalDeductUpdate }}</div>
        </div>
      </div>
    </div>

    <div class="charts-row">
      <div class="chart-container">
        <div class="chart-header">
          <h3>用户行为趋势</h3>
        </div>
        <div ref="trendChart" class="chart"></div>
      </div>
      <div class="chart-container">
        <div class="chart-header">
          <h3>行为分布</h3>
        </div>
        <div ref="distChart" class="chart"></div>
      </div>
    </div>

    <div class="charts-row">
      <div class="chart-container">
        <div class="chart-header">
          <h3>每日活跃趋势</h3>
        </div>
        <div ref="activeChart" class="chart"></div>
      </div>
      <div class="chart-container">
        <div class="chart-header">
          <h3>政策关注度TOP10</h3>
        </div>
        <div class="policy-table">
          <el-table :data="policyStats" border :show-header="false">
            <el-table-column width="40">
              <template #default="scope">
                <span class="rank" :class="getRankClass(scope.$index)">{{ scope.$index + 1 }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="policyTitle" />
            <el-table-column prop="viewCount" width="80" />
          </el-table>
        </div>
      </div>
    </div>

    <div class="insights-section">
      <div class="section-header">
        <h3>💡 行为洞察</h3>
      </div>
      <div class="insights-grid">
        <div class="insight-card">
          <div class="insight-icon">📊</div>
          <div class="insight-content">
            <div class="insight-title">最活跃时段</div>
            <div class="insight-value">{{ busiestTime }}</div>
          </div>
        </div>
        <div class="insight-card">
          <div class="insight-icon">🔥</div>
          <div class="insight-content">
            <div class="insight-title">热门功能</div>
            <div class="insight-value">{{ hottestFeature }}</div>
          </div>
        </div>
        <div class="insight-card">
          <div class="insight-icon">📈</div>
          <div class="insight-content">
            <div class="insight-title">日均活跃</div>
            <div class="insight-value">{{ avgDailyActive }} 人</div>
          </div>
        </div>
        <div class="insight-card">
          <div class="insight-icon">🎯</div>
          <div class="insight-content">
            <div class="insight-title">转化率</div>
            <div class="insight-value">{{ conversionRate }}%</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'

const selectedDays = ref(7)
const userBehavior = ref([])
const policyStats = ref([])

const trendChart = ref(null)
const distChart = ref(null)
const activeChart = ref(null)

let chartInstances = []

const totalLogin = computed(() => {
  return userBehavior.value.reduce((sum, item) => sum + (item.loginCount || 0), 0)
})

const totalQuery = computed(() => {
  return userBehavior.value.reduce((sum, item) => sum + (item.queryCount || 0), 0)
})

const totalCalculate = computed(() => {
  return userBehavior.value.reduce((sum, item) => sum + (item.calculateCount || 0), 0)
})

const totalDeductUpdate = computed(() => {
  return userBehavior.value.reduce((sum, item) => sum + (item.deductUpdateCount || 0), 0)
})

const busiestTime = computed(() => {
  const counts = userBehavior.value.map(item => item.loginCount || 0)
  if (counts.length === 0) return '暂无数据'
  const maxIndex = counts.indexOf(Math.max(...counts))
  return userBehavior.value[maxIndex]?.date || '暂无数据'
})

const hottestFeature = computed(() => {
  const features = [
    { name: '政策查询', count: totalQuery.value },
    { name: '计税计算', count: totalCalculate.value },
    { name: '扣除更新', count: totalDeductUpdate.value }
  ]
  const hottest = features.reduce((prev, curr) => prev.count > curr.count ? prev : curr)
  return hottest.name
})

const avgDailyActive = computed(() => {
  if (userBehavior.value.length === 0) return 0
  return Math.round(totalLogin.value / userBehavior.value.length)
})

const conversionRate = computed(() => {
  if (totalLogin.value === 0) return 0
  return ((totalCalculate.value / totalLogin.value) * 100).toFixed(1)
})

const getRankClass = (index) => {
  if (index === 0) return 'rank-1'
  if (index === 1) return 'rank-2'
  if (index === 2) return 'rank-3'
  return ''
}

const loadData = async () => {
  try {
    const [behaviorRes, policyRes] = await Promise.all([
      fetch(`/api/analysis/platform/behavior-trend?days=${selectedDays.value}`),
      fetch('/api/analysis/platform/policy-stats')
    ])
    
    const behaviorData = await behaviorRes.json()
    const policyData = await policyRes.json()
    
    if (behaviorData.code === 0) userBehavior.value = behaviorData.data
    if (policyData.code === 0) policyStats.value = policyData.data.slice(0, 10)
    
    renderCharts()
  } catch (error) {
    console.error('加载数据失败:', error)
  }
}

const renderCharts = () => {
  const dates = userBehavior.value.map(item => item.date)
  const loginCounts = userBehavior.value.map(item => item.loginCount)
  const queryCounts = userBehavior.value.map(item => item.queryCount)
  const calcCounts = userBehavior.value.map(item => item.calculateCount)
  const deductCounts = userBehavior.value.map(item => item.deductUpdateCount)
  
  if (trendChart.value) {
    const trendChartInstance = echarts.init(trendChart.value)
    chartInstances.push(trendChartInstance)
    trendChartInstance.setOption({
      tooltip: { trigger: 'axis' },
      legend: { data: ['登录', '查询', '计算', '扣除更新'] },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: dates },
      yAxis: { type: 'value' },
      series: [
        { name: '登录', type: 'line', data: loginCounts, smooth: true, lineStyle: { color: '#409EFF' } },
        { name: '查询', type: 'line', data: queryCounts, smooth: true, lineStyle: { color: '#67C23A' } },
        { name: '计算', type: 'line', data: calcCounts, smooth: true, lineStyle: { color: '#E6A23C' } },
        { name: '扣除更新', type: 'line', data: deductCounts, smooth: true, lineStyle: { color: '#F56C6C' } }
      ]
    })
  }
  
  if (distChart.value) {
    const distChartInstance = echarts.init(distChart.value)
    chartInstances.push(distChartInstance)
    distChartInstance.setOption({
      tooltip: { trigger: 'item', formatter: '{b}: {c}次 ({d}%)' },
      series: [{
        type: 'pie',
        radius: '55%',
        center: ['50%', '50%'],
        data: [
          { value: totalQuery.value, name: '政策查询', itemStyle: { color: '#409EFF' } },
          { value: totalCalculate.value, name: '计税计算', itemStyle: { color: '#67C23A' } },
          { value: totalDeductUpdate.value, name: '扣除更新', itemStyle: { color: '#E6A23C' } }
        ],
        itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 }
      }]
    })
  }
  
  if (activeChart.value) {
    const activeChartInstance = echarts.init(activeChart.value)
    chartInstances.push(activeChartInstance)
    activeChartInstance.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: dates },
      yAxis: { type: 'value' },
      series: [{
        type: 'bar',
        data: loginCounts,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#8B5CF6' },
            { offset: 1, color: '#A78BFA' }
          ]),
          borderRadius: [4, 4, 0, 0]
        }
      }]
    })
  }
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
.behavior-analysis {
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

.time-selector .el-select {
  width: 120px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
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
  font-size: 32px;
  margin-right: 16px;
}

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

.policy-table {
  height: 300px;
  overflow-y: auto;
}

.policy-table .el-table {
  width: 100%;
}

.rank {
  display: inline-flex;
  width: 24px;
  height: 24px;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-size: 12px;
  font-weight: 600;
  background: rgba(0, 0, 0, 0.1);
}

.rank-1 { background: #FFD700; color: #000; }
.rank-2 { background: #C0C0C0; color: #000; }
.rank-3 { background: #CD7F32; color: #000; }

.insights-section {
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

.insights-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.insight-card {
  display: flex;
  align-items: center;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
}

.insight-icon {
  font-size: 28px;
  margin-right: 12px;
}

.insight-content {
  flex: 1;
}

.insight-title {
  font-size: 13px;
  color: #909399;
  margin-bottom: 4px;
}

.insight-value {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}
</style>
