<template>
  <router-view />
</template>

<script setup>
import { onMounted } from 'vue'
import { useFormDataStore } from './stores/formData'

// 初始化表单数据存储
onMounted(() => {
  const formDataStore = useFormDataStore()
  formDataStore.init()
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Microsoft YaHei', Arial, sans-serif;
  background-color: #f5f7fa;
}
</style>