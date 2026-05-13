<template>
  <div class="tax-report">
    <div class="report-header">
      <h2>📋 税负分析报告</h2>
      <div class="year-selector">
        <el-select v-model="selectedYear" @change="loadReport">
          <el-option label="2026年" :value="2026" />
          <el-option label="2025年" :value="2025" />
          <el-option label="2024年" :value="2024" />
        </el-select>
      </div>
    </div>

    <div class="report-content" v-if="report">
      <div class="report-section basic-info">
        <div class="section-title">
          <span class="icon">📅</span>
          <span>报告概览</span>
        </div>
        <div class="info-grid">
          <div class="info-item">
            <span class="label">生成日期</span>
            <span class="value">{{ report.reportDate }}</span>
          </div>
          <div class="info-item">
            <span class="label">年度总收入</span>
            <span class="value highlight">¥{{ formatMoney(report.totalIncome) }}</span>
          </div>
          <div class="info-item">
            <span class="label">年度纳税额</span>
            <span class="value highlight">¥{{ formatMoney(report.totalTax) }}</span>
          </div>
          <div class="info-item">
            <span class="label">实际税负率</span>
            <span class="value highlight">{{ report.effectiveTaxRate }}%</span>
          </div>
        </div>
        <div class="tax-level" :class="getLevelClass(report.taxLevel)">
          <span class="level-icon">{{ getLevelIcon(report.taxLevel) }}</span>
          <span class="level-text">{{ report.taxLevel }}</span>
        </div>
      </div>

      <div class="report-section summary">
        <div class="section-title">
          <span class="icon">📊</span>
          <span>分析摘要</span>
        </div>
        <p class="summary-text">{{ report.summary }}</p>
      </div>

      <div class="report-section suggestions">
        <div class="section-title">
          <span class="icon">💡</span>
          <span>智能建议</span>
        </div>
        <div class="suggestion-list">
          <div class="suggestion-item" v-for="(suggestion, index) in report.suggestions" :key="index">
            <span class="suggestion-number">{{ index + 1 }}</span>
            <span class="suggestion-text">{{ suggestion }}</span>
          </div>
        </div>
      </div>

      <div class="report-section comparison">
        <div class="section-title">
          <span class="icon">📈</span>
          <span>年度对比</span>
        </div>
        <div class="comparison-chart">
          <div v-if="hasComparisonData" ref="comparisonChart" class="chart"></div>
          <div v-else class="no-data">
            <p>暂无上年数据，无法进行年度对比</p>
          </div>
        </div>
      </div>

      <div class="report-section action">
        <div class="action-buttons">
          <el-button type="primary" @click="downloadReport">
            <span>⬇️</span> 下载报告
          </el-button>
          <el-button @click="goBack">
            <span>🔙</span> 返回分析中心
          </el-button>
        </div>
      </div>
    </div>

    <div class="loading" v-else>
      <el-spin size="large" />
      <p>正在生成报告...</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()
const selectedYear = ref(2026)
const report = ref(null)

const comparisonChart = ref(null)
let chartInstance = null

// 判断是否有上年数据用于对比
const hasComparisonData = computed(() => {
  if (!report.value) return false
  const lastYearIncome = parseFloat(report.value.lastYearIncome) || 0
  const lastYearTax = parseFloat(report.value.lastYearTax) || 0
  return lastYearIncome > 0 || lastYearTax > 0
})

const formatMoney = (value) => {
  if (!value) return '0.00'
  return parseFloat(value).toLocaleString('zh-CN', { minimumFractionDigits: 2 })
}

const getLevelClass = (level) => {
  const classes = {
    '低税负': 'level-low',
    '中等税负': 'level-medium',
    '较高税负': 'level-high',
    '高税负': 'level-very-high'
  }
  return classes[level] || 'level-medium'
}

const getLevelIcon = (level) => {
  const icons = {
    '低税负': '😊',
    '中等税负': '🙂',
    '较高税负': '😐',
    '高税负': '🤔'
  }
  return icons[level] || '🙂'
}

const loadReport = async () => {
  try {
    const res = await fetch(`/api/analysis/user/report?year=${selectedYear.value}`)
    const data = await res.json()
    if (data.code === 0) {
      report.value = data.data
      renderComparisonChart()
    }
  } catch (error) {
    console.error('加载报告失败:', error)
  }
}

const renderComparisonChart = () => {
  if (!hasComparisonData.value) return
  
  if (!chartInstance && comparisonChart.value) {
    chartInstance = echarts.init(comparisonChart.value)
  }
  
  if (!chartInstance || !report.value) return
  
  chartInstance.setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { data: ['收入', '纳税'] },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { 
      type: 'category', 
      data: [`${selectedYear.value - 1}年`, `${selectedYear.value}年`] 
    },
    yAxis: { type: 'value', axisLabel: { formatter: '¥{value}' } },
    series: [
      {
        name: '收入',
        type: 'bar',
        data: [
          parseFloat(report.value.lastYearIncome) || 0,
          parseFloat(report.value.totalIncome) || 0
        ],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#409EFF' },
            { offset: 1, color: '#66B1FF' }
          ]),
          borderRadius: [4, 4, 0, 0]
        }
      },
      {
        name: '纳税',
        type: 'bar',
        data: [
          parseFloat(report.value.lastYearTax) || 0,
          parseFloat(report.value.totalTax) || 0
        ],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#F56C6C' },
            { offset: 1, color: '#FF8E8E' }
          ]),
          borderRadius: [4, 4, 0, 0]
        }
      }
    ]
  })
}

const downloadReport = () => {
  const content = `
# 税负分析报告

生成日期: ${report.value.reportDate}

## 报告概览
- 年度总收入: ¥${formatMoney(report.value.totalIncome)}
- 年度纳税额: ¥${formatMoney(report.value.totalTax)}
- 实际税负率: ${report.value.effectiveTaxRate}%
- 税负等级: ${report.value.taxLevel}

## 分析摘要
${report.value.summary}

## 智能建议
${report.value.suggestions.map((s, i) => `${i + 1}. ${s}`).join('\n')}
  `.trim()
  
  const blob = new Blob([content], { type: 'text/markdown' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `税负分析报告_${selectedYear.value}年.md`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
  
  ElMessage.success('报告下载成功')
}

const goBack = () => {
  router.push('/analysis')
}

onMounted(() => {
  if (comparisonChart.value) {
    chartInstance = echarts.init(comparisonChart.value)
  }
  loadReport()
  window.addEventListener('resize', () => chartInstance?.resize())
})

onUnmounted(() => {
  chartInstance?.dispose()
})
</script>

<style scoped>
.tax-report {
  padding: 20px;
  background: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.report-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.report-header h2 {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.year-selector .el-select {
  width: 150px;
}

.report-content {
  max-width: 800px;
  margin: 0 auto;
}

.report-section {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.section-title {
  display: flex;
  align-items: center;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 20px;
}

.section-title .icon {
  margin-right: 8px;
  font-size: 20px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
}

.info-item .label {
  color: #909399;
  font-size: 14px;
}

.info-item .value {
  font-weight: 600;
  color: #303133;
}

.info-item .value.highlight {
  color: #409EFF;
}

.tax-level {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 20px;
  padding: 16px;
  border-radius: 8px;
}

.level-low { background: #e8f5e9; }
.level-medium { background: #fff3e0; }
.level-high { background: #ffebee; }
.level-very-high { background: #ffe0e0; }

.tax-level .level-icon {
  font-size: 24px;
  margin-right: 8px;
}

.tax-level .level-text {
  font-size: 18px;
  font-weight: 600;
}

.summary-text {
  font-size: 15px;
  line-height: 1.8;
  color: #606266;
  text-align: justify;
}

.suggestion-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.suggestion-item {
  display: flex;
  align-items: flex-start;
  padding: 12px;
  background: #f0f9ff;
  border-radius: 8px;
  border-left: 4px solid #409EFF;
}

.suggestion-number {
  width: 24px;
  height: 24px;
  background: #409EFF;
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  margin-right: 12px;
  flex-shrink: 0;
}

.suggestion-text {
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
}

.comparison-chart {
  margin-top: 16px;
}

.chart {
  height: 300px;
}

.no-data {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 300px;
  background: #fafafa;
  border-radius: 8px;
}

.no-data p {
  color: #909399;
  font-size: 14px;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 16px;
}

.action-buttons .el-button {
  padding: 12px 32px;
  font-size: 16px;
  border-radius: 8px;
}

.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 400px;
}

.loading p {
  margin-top: 16px;
  color: #909399;
}
</style>
