<template>
  <div class="admin-dashboard">
    <div class="dashboard-header">
      <h2>📊 平台数据大屏</h2>
      <div class="refresh-btn">
        <el-button @click="refreshData" type="primary" plain>
          <span>🔄</span> 刷新数据
        </el-button>
      </div>
    </div>

    <div class="stats-grid">
      <div class="stat-card total-users">
        <div class="stat-icon">👥</div>
        <div class="stat-content">
          <div class="stat-value">{{ platformStats?.totalUsers || 0 }}</div>
          <div class="stat-label">用户总数</div>
        </div>
      </div>
      <div class="stat-card new-users">
        <div class="stat-icon">✨</div>
        <div class="stat-content">
          <div class="stat-value">{{ platformStats?.todayNewUsers || 0 }}</div>
          <div class="stat-label">今日新增</div>
        </div>
      </div>
      <div class="stat-card total-tax">
        <div class="stat-icon">💰</div>
        <div class="stat-content">
          <div class="stat-value">¥{{ formatMoney(platformStats?.totalTaxAmount) }}</div>
          <div class="stat-label">累计纳税额</div>
        </div>
      </div>
      <div class="stat-card avg-tax">
        <div class="stat-icon">📈</div>
        <div class="stat-content">
          <div class="stat-value">¥{{ formatMoney(platformStats?.avgTaxPerUser) }}</div>
          <div class="stat-label">人均纳税</div>
        </div>
      </div>
      <div class="stat-card active-users">
        <div class="stat-icon">⚡</div>
        <div class="stat-content">
          <div class="stat-value">{{ platformStats?.activeUsers || 0 }}</div>
          <div class="stat-label">活跃用户</div>
        </div>
      </div>
      <div class="stat-card total-records">
        <div class="stat-icon">📋</div>
        <div class="stat-content">
          <div class="stat-value">{{ platformStats?.totalRecords || 0 }}</div>
          <div class="stat-label">计税记录</div>
        </div>
      </div>
    </div>

    <div class="charts-section">
      <div class="chart-card large">
        <div class="chart-title">
          <span class="icon">📊</span> 收入分布统计
        </div>
        <div ref="incomeChart" class="chart"></div>
      </div>
      <div class="chart-card">
        <div class="chart-title">
          <span class="icon">📈</span> 用户增长趋势
        </div>
        <div ref="userTrendChart" class="chart"></div>
      </div>
    </div>

    <div class="charts-section">
      <div class="chart-card">
        <div class="chart-title">
          <span class="icon">🏙️</span> 城市纳税分布
        </div>
        <div ref="cityChart" class="chart"></div>
      </div>
      <div class="chart-card">
        <div class="chart-title">
          <span class="icon">📚</span> 政策关注度TOP10
        </div>
        <div class="policy-list">
          <div class="policy-item" v-for="(policy, index) in policyStats" :key="index">
            <span class="rank" :class="getRankClass(index)">{{ index + 1 }}</span>
            <span class="title">{{ truncateTitle(policy.policyTitle) }}</span>
            <span class="count">👁️ {{ policy.viewCount }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="charts-section">
      <div class="chart-card large">
        <div class="chart-title">
          <span class="icon">👤</span> 用户行为分析
        </div>
        <div ref="behaviorChart" class="chart"></div>
      </div>
      <div class="chart-card">
        <div class="chart-title">
          <span class="icon">🎯</span> 扣除使用率
        </div>
        <div class="deduct-usage">
          <div class="usage-ring">
            <svg viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" fill="none" stroke="#e0e0e0" stroke-width="10" />
              <circle 
                cx="50" cy="50" r="40" fill="none" 
                stroke="#4CAF50" 
                stroke-width="10"
                :stroke-dasharray="`${(platformStats?.deductUsageRate || 0) * 2.51} 251`"
                stroke-linecap="round"
                transform="rotate(-90 50 50)"
              />
            </svg>
            <div class="usage-value">{{ platformStats?.deductUsageRate || 0 }}%</div>
          </div>
          <div class="usage-info">
            <div class="info-row">
              <span class="label">已使用扣除</span>
              <span class="value">{{ Math.round((platformStats?.deductUsageRate || 0) * (platformStats?.totalUsers || 1) / 100) }} 人</span>
            </div>
            <div class="info-row">
              <span class="label">人均扣除额</span>
              <span class="value">¥{{ formatMoney(platformStats?.avgDeductAmount) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'

const platformStats = ref(null)
const incomeDistribution = ref([])
const policyStats = ref([])
const userBehavior = ref([])
const cityTaxStats = ref([])

const incomeChart = ref(null)
const userTrendChart = ref(null)
const cityChart = ref(null)
const behaviorChart = ref(null)

let incomeChartInstance = null
let userTrendChartInstance = null
let cityChartInstance = null
let behaviorChartInstance = null

const formatMoney = (value) => {
  if (!value) return '0.00'
  const num = parseFloat(value)
  if (num >= 100000000) return (num / 100000000).toFixed(2) + '亿'
  if (num >= 10000) return (num / 10000).toFixed(2) + '万'
  return num.toLocaleString('zh-CN', { minimumFractionDigits: 2 })
}

const truncateTitle = (title) => {
  if (!title) return ''
  return title.length > 15 ? title.substring(0, 15) + '...' : title
}

const getRankClass = (index) => {
  if (index === 0) return 'rank-1'
  if (index === 1) return 'rank-2'
  if (index === 2) return 'rank-3'
  return ''
}

const loadData = async () => {
  try {
    const [statsRes, incomeRes, policyRes, behaviorRes, cityRes] = await Promise.all([
      fetch('/api/analysis/platform/stats'),
      fetch('/api/analysis/platform/income-distribution'),
      fetch('/api/analysis/platform/policy-stats'),
      fetch('/api/analysis/platform/behavior-trend?days=7'),
      fetch('/api/analysis/platform/city-tax')
    ])
    
    const statsData = await statsRes.json()
    const incomeData = await incomeRes.json()
    const policyData = await policyRes.json()
    const behaviorData = await behaviorRes.json()
    const cityData = await cityRes.json()
    
    if (statsData.code === 0) platformStats.value = statsData.data
    if (incomeData.code === 0) incomeDistribution.value = incomeData.data
    if (policyData.code === 0) policyStats.value = policyData.data
    if (behaviorData.code === 0) userBehavior.value = behaviorData.data
    if (cityData.code === 0) cityTaxStats.value = cityData.data
    
    renderCharts()
  } catch (error) {
    console.error('加载数据失败:', error)
  }
}

const renderCharts = () => {
  if (incomeChartInstance) {
    const ranges = incomeDistribution.value.map(item => item.incomeRange)
    const counts = incomeDistribution.value.map(item => item.userCount)
    
    incomeChartInstance.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: ranges },
      yAxis: { type: 'value' },
      series: [{
        type: 'bar',
        data: counts,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#409EFF' },
            { offset: 1, color: '#66B1FF' }
          ]),
          borderRadius: [4, 4, 0, 0]
        }
      }]
    })
  }
  
  if (userTrendChartInstance) {
    const dates = userBehavior.value.map(item => item.date)
    const loginCounts = userBehavior.value.map(item => item.loginCount)
    
    userTrendChartInstance.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: dates },
      yAxis: { type: 'value' },
      series: [{
        name: '登录人数',
        type: 'line',
        smooth: true,
        data: loginCounts,
        areaStyle: { color: 'rgba(64, 158, 255, 0.3)' },
        lineStyle: { color: '#409EFF', width: 3 },
        itemStyle: { color: '#409EFF' }
      }]
    })
  }
  
  if (cityChartInstance) {
    const cities = cityTaxStats.value.slice(0, 8).map(item => item.city)
    const taxes = cityTaxStats.value.slice(0, 8).map(item => parseFloat(item.totalTax) / 10000)
    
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
            { offset: 0, color: '#67C23A' },
            { offset: 1, color: '#85CE61' }
          ]),
          borderRadius: [0, 4, 4, 0]
        }
      }]
    })
  }
  
  if (behaviorChartInstance) {
    const dates = userBehavior.value.map(item => item.date)
    const queryCounts = userBehavior.value.map(item => item.queryCount)
    const calcCounts = userBehavior.value.map(item => item.calculateCount)
    const deductCounts = userBehavior.value.map(item => item.deductUpdateCount)
    
    behaviorChartInstance.setOption({
      tooltip: { trigger: 'axis' },
      legend: { data: ['政策查询', '计税计算', '扣除更新'] },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: dates },
      yAxis: { type: 'value' },
      series: [
        { name: '政策查询', type: 'line', data: queryCounts, smooth: true, lineStyle: { color: '#409EFF' } },
        { name: '计税计算', type: 'line', data: calcCounts, smooth: true, lineStyle: { color: '#67C23A' } },
        { name: '扣除更新', type: 'line', data: deductCounts, smooth: true, lineStyle: { color: '#E6A23C' } }
      ]
    })
  }
}

const initCharts = () => {
  if (incomeChart.value) incomeChartInstance = echarts.init(incomeChart.value)
  if (userTrendChart.value) userTrendChartInstance = echarts.init(userTrendChart.value)
  if (cityChart.value) cityChartInstance = echarts.init(cityChart.value)
  if (behaviorChart.value) behaviorChartInstance = echarts.init(behaviorChart.value)
}

const refreshData = () => {
  loadData()
}

const handleResize = () => {
  incomeChartInstance?.resize()
  userTrendChartInstance?.resize()
  cityChartInstance?.resize()
  behaviorChartInstance?.resize()
}

onMounted(() => {
  initCharts()
  loadData()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  incomeChartInstance?.dispose()
  userTrendChartInstance?.dispose()
  cityChartInstance?.dispose()
  behaviorChartInstance?.dispose()
})
</script>

<style scoped>
.admin-dashboard {
  padding: 20px;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  min-height: calc(100vh - 60px);
  color: #fff;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.dashboard-header h2 {
  font-size: 24px;
  font-weight: 600;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.stat-icon {
  font-size: 32px;
  margin-right: 16px;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #fff;
}

.stat-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
  margin-top: 4px;
}

.charts-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 16px;
}

.chart-card {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 20px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.chart-card.large {
  grid-column: span 2;
}

.chart-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
}

.chart-title .icon {
  margin-right: 8px;
}

.chart {
  height: 300px;
}

.policy-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.policy-item {
  display: flex;
  align-items: center;
  padding: 10px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}

.rank {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  margin-right: 12px;
}

.rank-1 { background: #FFD700; color: #000; }
.rank-2 { background: #C0C0C0; color: #000; }
.rank-3 { background: #CD7F32; color: #000; }

.title {
  flex: 1;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.9);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.count {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.deduct-usage {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 260px;
}

.usage-ring {
  position: relative;
  width: 150px;
  height: 150px;
  margin-right: 24px;
}

.usage-ring svg {
  width: 100%;
  height: 100%;
}

.usage-value {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 24px;
  font-weight: 700;
  color: #4CAF50;
}

.usage-info {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  min-width: 150px;
}

.info-row .label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

.info-row .value {
  font-weight: 600;
  color: #fff;
}
</style>
