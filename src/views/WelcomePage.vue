<template>
  <div class="welcome-page">
    <div class="welcome-header">
      <h1>欢迎使用麦进数据中台</h1>
      <p>高效的数据管理和分析平台</p>
    </div>
    
    <div class="quick-stats">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon><DataAnalysis /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">12</div>
                <div class="stat-label">数据报表</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon><TrendCharts /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">8</div>
                <div class="stat-label">竞品分析</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon><Shop /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">156</div>
                <div class="stat-label">品牌管理</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon><Collection /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">89</div>
                <div class="stat-label">供应商</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <div class="quick-actions">
      <h3>快速导航</h3>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-card class="action-card" @click="navigateTo('/report-display')">
            <div class="action-content">
              <el-icon class="action-icon"><DataAnalysis /></el-icon>
              <h4>报表展示</h4>
              <p>查看各类数据报表和分析结果</p>
            </div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card class="action-card" @click="navigateTo('/competitive-data')">
            <div class="action-content">
              <el-icon class="action-icon"><TrendCharts /></el-icon>
              <h4>竞品数据</h4>
              <p>分析竞争对手数据和市场趋势</p>
            </div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card class="action-card" @click="navigateTo('/brand-management')">
            <div class="action-content">
              <el-icon class="action-icon"><Shop /></el-icon>
              <h4>品牌管理</h4>
              <p>管理品牌信息和相关数据</p>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { DataAnalysis, TrendCharts, Shop, Collection } from '@element-plus/icons-vue'

const emit = defineEmits(['navigate'])

const navigateTo = (path) => {
  emit('navigate', path)
}
</script>