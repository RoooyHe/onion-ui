<!-- src/App.vue -->
<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from "@/store/user.ts";
import { onMounted } from "vue";
import { getToken } from "@/utils/auth";

const userStore = useUserStore();

/**
 * 应用初始化 - 恢复用户状态
 */
const initializeApp = async (): Promise<void> => {
  try {
    const token = getToken();
    console.log("App初始化, Token存在:", !!token);

    if (token) {
      // 有token，但需要验证token是否有效
      // 这里不需要主动获取用户信息，让路由守卫处理
      console.log("Token存在，等待路由守卫处理认证");
    } else {
      console.log("无Token，用户未登录");
    }
  } catch (error) {
    console.error("App初始化失败:", error);
    userStore.resetState();
  }
};

onMounted(() => {
  console.log("App组件挂载");
  initializeApp();
});
</script>

<style scoped>
#app {
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}
</style>
