<template>
  <aside class="modern-sidebar" :class="{ collapsed: isCollapsed }">
    <!-- Logo区域 -->
    <div class="sidebar-logo" @click="goHome">
      <transition name="fade">
        <div v-if="!isCollapsed" class="logo-content">
          <div class="logo-icon">
            <el-icon>
              <DataAnalysis/>
            </el-icon>
          </div>
          <span class="logo-text">麦进数据</span>
        </div>
        <div v-else class="logo-icon-collapsed">
          <el-icon>
            <DataAnalysis/>
          </el-icon>
        </div>
      </transition>
    </div>

    <!-- 菜单区域 -->
    <div class="sidebar-menu-wrapper">
      <el-menu
          :default-active="activeMenu"
          class="sidebar-menu"
          :unique-opened="true"
          :collapse="isCollapsed"
          :collapse-transition="false"
          background-color="transparent"
          text-color="#666"
          active-text-color="#409eff"
          @select="onMenuSelect"
      >
        <MenuItem
            v-for="item in menuStore.menuTree"
            :key="item.id"
            :item="item"
            :collapse="isCollapsed"
        />
      </el-menu>
    </div>

    <!-- 底部折叠按钮 -->
    <div class="sidebar-footer">
      <button
          class="collapse-btn"
          @click="toggleSidebar"
          :title="isCollapsed ? '展开' : '收起'"
      >
        <el-icon>
          <component :is="isCollapsed ? 'Expand' : 'Fold'"/>
        </el-icon>
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
import {computed} from "vue";
import {useRoute, useRouter} from "vue-router";
import {DataAnalysis} from "@element-plus/icons-vue";
import MenuItem from "@/components/MenuItem.vue";
import {useMenuStore} from "@/store/menu";
import {useSidebar} from "@/components/useSidebar";

const router = useRouter();
const route = useRoute();
const menuStore = useMenuStore();
const {isCollapse: isCollapsed, toggleSidebar} = useSidebar();

const activeMenu = computed(() => route.path);

const onMenuSelect = (path: string) => {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const routeExists = router.getRoutes().some((r) => r.path === normalizedPath);

  if (routeExists) {
    router.push(normalizedPath).catch((error) => {
      console.error("Navigation failed:", error);
      router.push("/home");
    });
  } else {
    console.warn("Route not found:", normalizedPath);
    router.push("/home");
  }
};

const goHome = () => {
  router.push("/home");
};
</script>

<style scoped lang="scss">
$sidebar-width: 260px;
$sidebar-collapsed-width: 70px;
$transition-duration: 0.3s;

.modern-sidebar {
  width: $sidebar-width;
  height: 100vh;
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border-right: 1px solid #e8eaed;
  display: flex;
  flex-direction: column;
  transition: width $transition-duration ease;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.04);
  overflow: hidden;

  &.collapsed {
    width: $sidebar-collapsed-width;

    .logo-text {
      opacity: 0;
    }
  }

  .sidebar-logo {
    height: 70px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 16px;
    cursor: pointer;
    transition: all 0.2s;
    user-select: none;

    &:hover {
      background: rgba(64, 158, 255, 0.05);
    }

    .logo-content {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;

      .logo-icon {
        flex-shrink: 0;
        width: 40px;
        height: 40px;
        background: linear-gradient(135deg, #409eff, #58b6ff);
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 20px;
      }

      .logo-text {
        font-size: 16px;
        font-weight: 600;
        color: #303133;
        transition: opacity 0.3s;
        white-space: nowrap;
      }
    }

    .logo-icon-collapsed {
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, #409eff, #58b6ff);
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 20px;
    }
  }

  .sidebar-menu-wrapper {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 12px 0;

    &::-webkit-scrollbar {
      width: 6px;

      &-track {
        background: transparent;
      }

      &-thumb {
        background: #d3d4d6;
        border-radius: 3px;

        &:hover {
          background: #bdbfc1;
        }
      }
    }
  }

  .sidebar-menu {
    border: none;
    padding: 0 8px;

    :deep(.el-menu-item),
    :deep(.el-sub-menu__title) {
      height: 40px;
      line-height: 40px;
      padding: 0 12px !important;
      margin: 4px 0;
      border-radius: 8px;
      transition: all 0.2s;
      position: relative;

      &:hover {
        background: rgba(64, 158, 255, 0.1);
      }

      &.is-active {
        background: rgba(64, 158, 255, 0.15) !important;
        color: #409eff !important;

        &::before {
          content: "";
          position: absolute;
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 3px;
          height: 24px;
          background: #409eff;
          border-radius: 0 3px 3px 0;
        }
      }
    }

    :deep(.el-icon) {
      margin-right: 10px;
    }
  }

  .sidebar-footer {
    height: 60px;
    border-top: 1px solid #e8eaed;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 12px;

    .collapse-btn {
      width: 40px;
      height: 40px;
      border: none;
      background: transparent;
      border-radius: 8px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #606266;
      transition: all 0.2s;
      font-size: 18px;

      &:hover {
        background: #f0f0f0;
        color: #303133;
      }

      &:active {
        transform: scale(0.95);
      }
    }
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 768px) {
  .modern-sidebar {
    width: $sidebar-collapsed-width;

    &:not(.collapsed) {
      position: fixed;
      left: 0;
      top: 0;
      z-index: 999;
      box-shadow: 2px 0 12px rgba(0, 0, 0, 0.15);
    }
  }
}
</style>