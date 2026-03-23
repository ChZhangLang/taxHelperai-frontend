<template>
  <div class="empty-container">
    <el-empty
      :description="{
        style: {
          fontSize: '16px',
          color: '#999'
        },
        content: description
      }"
    >
      <slot v-if="$slots.default"></slot>
    </el-empty>
  </div>
</template>

<script setup>
import { defineProps } from 'vue'

const props = defineProps({
  description: {
    type: String,
    default: '暂无数据'
  }
})
</script>

<style scoped>
.empty-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 400px;
  background-color: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}
</style>