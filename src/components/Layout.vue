<template>
  <div class="modern-layout">
    <!-- 侧边栏 -->
    <ModernSidebar/>

    <div class="layout-wrapper">
      <!-- 顶部导航栏 -->
      <ModernHeader/>

      <!-- 标签页 -->
      <TagsView/>

      <!-- 主内容区 -->
      <main class="layout-main">
        <div class="main-content">
          <router-view v-slot="{ Component, route }">
            <transition name="fade-transform" mode="out-in">
              <keep-alive :include="cachedViews">
                <component :is="Component" :key="route.path" v-bind="$attrs"/>
              </keep-alive>
            </transition>
          </router-view>
        </div>
      </main>

      <!-- 底部 -->
      <ModernFooter v-if="showFooter"/>
    </div>
  </div>
</template>

<script setup lang="ts">
import {computed, onMounted} from "vue";
import {useRoute} from "vue-router";
import {useUserStore} from "@/store/user.ts";
import {useMenuStore} from "@/store/menu.ts";
import {useTagsViewStore} from "@/store/tagView.ts";
import ModernSidebar from "@/components/modern/ModernSidebar.vue";
import ModernHeader from "@/components/modern/ModernHeader.vue";
import ModernFooter from "@/components/modern/ModernFooter.vue";
import TagsView from "@/components/TagView.vue";

const userStore = useUserStore();
const menuStore = useMenuStore();
const tagsViewStore = useTagsViewStore();
const route = useRoute();

const showFooter = computed(() => {
  return route.meta?.showFooter !== false;
});

const cachedViews = computed(() => {
  return tagsViewStore.tags
      .filter((tag) => tag.meta?.keepAlive)
      .map((tag) => tag.name);
});

onMounted(async () => {
  try {
    if (!userStore.userInfo) {
      if (typeof userStore.getUserInfo === "function") {
        await userStore.getUserInfo();
      }
    }
    menuStore.generateRoutes();
    tagsViewStore.restoreTags();
  } catch (error) {
    console.error("Layout initialization failed:", error);
  }
});
</script>

<style scoped lang="scss">
.modern-layout {
  display: flex;
  height: 100vh;
  background: #f5f7fa;
  overflow: hidden;

  :deep(.fade-transform-enter-active),
  :deep(.fade-transform-leave-active) {
    transition: all 0.3s ease;
  }

  :deep(.fade-transform-enter-from) {
    opacity: 0;
    transform: translateX(10px);
  }

  :deep(.fade-transform-leave-to) {
    opacity: 0;
    transform: translateX(-10px);
  }
}

.layout-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.layout-main {
  flex: 1;
  overflow: auto;
  padding: 20px;

  &::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  &::-webkit-scrollbar-track {
    background: #f1f1f1;
  }

  &::-webkit-scrollbar-thumb {
    background: #ccc;
    border-radius: 4px;

    &:hover {
      background: #999;
    }
  }
}

.main-content {
  height: 100%;
  display: flex;
  flex-direction: column;
}

@media (max-width: 768px) {
  .layout-main {
    padding: 12px;
  }
}
</style>