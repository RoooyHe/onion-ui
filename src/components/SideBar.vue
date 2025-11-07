<!--
  SideBar.vue - Main Sidebar Container Component

  COMPONENT HIERARCHY:
  ====================
  Parent: Layout.vue (or any top-level layout component)
  Children: MenuItem.vue (recursive, renders menu items)

  RESPONSIBILITY:
  ===============
  1. Container for the entire sidebar UI
  2. Manages sidebar collapse/expand state via useSidebar() hook
  3. Fetches and integrates with menu data from useMenuStore()
  4. Handles menu item selection and routing
  5. Provides header/logo section
  6. Provides collapse toggle button

  DATA FLOW:
  ==========
  Backend API (GET /api/permissions)
    ↓ (fetched by useMenuStore)
  menuStore.menuTree (hierarchical menu items)
    ↓ (passed to SideBar)
  SideBar.vue
    ├─ Logo/header section (clickable to go home)
    ├─ el-menu container
    │  └─ MenuItem.vue (for each item in menuTree)
    │     └─ MenuItem.vue (recursive for children)
    └─ Collapse toggle button

  USER INTERACTIONS:
  ==================
  1. Click menu item → onMenuSelect() → Router.push() → navigate
  2. Click collapse button → toggleSidebar() → update isCollapse state
  3. Click logo → goHome() → navigate to /home

  STATE MANAGEMENT:
  =================
  - isCollapse: boolean (from useSidebar hook)
    * Shared across all components using useSidebar()
    * Persisted to localStorage
    * Reactive and synchronized globally

  - activeMenu: computed from route.path
    * Automatically highlights current menu item
    * Updates when route changes

  - menuStore.menuTree: from Pinia store
    * Fetched on app startup (in router guard)
    * Cached in store
    * Contains hierarchical menu structure
-->
<template>
  <div class="sidebar-container">
    <!--
      Main sidebar element
      Width changes based on collapse state:
      - Expanded: 200px
      - Collapsed: 64px (icon-only mode)

      Transition is smooth due to CSS transitions on width property
    -->
    <el-aside :width="isCollapse ? '64px' : '200px'" class="sidebar">
      <!--
        SIDEBAR HEADER / LOGO SECTION
        ==============================
        - Displays app name when expanded, logo icon when collapsed
        - Clickable to navigate home
        - Uses transition to smooth between states
        - Visual indicator of app identity
      -->
      <div class="sidebar-header" @click="goHome">
        <transition name="fade">
          <!-- Logo text (visible when expanded) -->
          <h3 v-if="!isCollapse">麦进数据</h3>
          <!-- Logo icon (visible when collapsed) -->
          <el-icon v-else>
            <HomeFilled />
          </el-icon>
        </transition>
      </div>

      <!--
        MAIN MENU CONTAINER
        ===================
        Element Plus el-menu component handles:
        - Menu styling and layout
        - Sub-menu expand/collapse behavior
        - Active menu item highlighting
        - Click event routing

        Props:
        - default-active: highlights the current route path
        - unique-opened: only one parent menu open at a time
        - collapse: changes layout to icon-only mode
        - background-color: dark theme color (#304156)
        - text-color: white text (#fff)
        - active-text-color: blue highlight (#409EFF)

        @select event: triggered when menu item is clicked
      -->
      <el-menu
        :default-active="activeMenu"
        class="el-menu-vertical"
        :unique-opened="true"
        :collapse="isCollapse"
        background-color="#304156"
        text-color="#fff"
        active-text-color="#409EFF"
        @select="onMenuSelect"
      >
        <!--
          RENDER MENU ITEMS
          =================
          For each item in the menu tree (top-level items):
          - Pass to MenuItem component via :item prop
          - MenuItem handles recursion for nested items
          - MenuItem decides rendering based on structure:
            * If has children → el-sub-menu (expandable)
            * If has path → el-menu-item (clickable)
            * Neither → el-menu-item (disabled)

          :key="item.id" ensures Vue can track each item correctly
        -->
        <MenuItem
          v-for="item in menuStore.menuTree"
          :key="item.id"
          :item="item"
        />
      </el-menu>

      <!--
        SIDEBAR COLLAPSE TOGGLE BUTTON
        ===============================
        - Bottom of sidebar
        - Shows Expand icon when collapsed, Fold icon when expanded
        - Clicking toggles sidebar width via toggleSidebar()
        - Fixed at bottom of sidebar for easy access
        - Uses transition to smooth icon change
      -->
      <div class="collapse-btn" @click="toggleSidebar">
        <el-icon>
          <component :is="isCollapse ? 'Expand' : 'Fold'" />
        </el-icon>
      </div>
    </el-aside>
  </div>
</template>

<script setup lang="ts">
/**
 * SideBar Component Setup
 *
 * This component manages the main navigation sidebar.
 * It coordinates between:
 * 1. Router state (current route)
 * 2. Store state (menu data)
 * 3. Local state (collapse state via useSidebar hook)
 * 4. Component hierarchy (MenuItem children)
 */

import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { HomeFilled } from "@element-plus/icons-vue";
import MenuItem from "@/components/MenuItem.vue";
import { useMenuStore } from "@/store/menu";
import { useSidebar } from "@/components/useSidebar.ts";

// ============================================================================
// ROUTER SETUP
// ============================================================================

const router = useRouter();
const route = useRoute();

/**
 * useRouter() provides access to the Vue Router instance
 * - Used to programmatically navigate via router.push()
 * - Used to check if routes exist
 *
 * useRoute() provides the current route object
 * - Used to get current route path
 * - Used to highlight active menu item
 */

// ============================================================================
// STORE SETUP
// ============================================================================

const menuStore = useMenuStore();

/**
 * useMenuStore() provides access to Pinia menu store
 *
 * State accessed:
 * - menuStore.menuTree: PermissionItem[]
 *   The hierarchical menu structure fetched from backend
 *   Used in template to render MenuItem components
 *
 * The menu tree is typically loaded in router guard before app renders:
 * @see src/router/guard.ts - setupAuthGuard()
 */

// ============================================================================
// SIDEBAR STATE MANAGEMENT
// ============================================================================

const { isCollapse, toggleSidebar } = useSidebar();

/**
 * useSidebar() Hook
 *
 * Returns an object with:
 * - isCollapse: ref<boolean>
 *   Reactive reference to sidebar collapse state
 *   Persisted to localStorage key "sidebarStatus"
 *   Shared across all components using this hook (singleton pattern)
 *
 * - toggleSidebar(): void
 *   Toggles isCollapse value between true/false
 *   Automatically persists to localStorage
 *
 * Why singleton?
 * All sidebar instances (SideBar, ModernSidebar) use the same hook
 * This ensures they stay synchronized globally
 *
 * Persistence:
 * - On collapse: localStorage.sidebarStatus = '1'
 * - On expand: localStorage.sidebarStatus = '0'
 * - On app reload: reads from localStorage and restores state
 */

// ============================================================================
// COMPUTED PROPERTIES
// ============================================================================

/**
 * activeMenu: Computed String
 *
 * Returns: current route path (e.g., "/admin/users")
 * Used by: el-menu's :default-active prop
 * Purpose: Highlights the current active menu item
 *
 * Updates automatically when route changes via:
 * - Router navigation (router.push)
 * - Direct URL changes
 * - Browser back/forward buttons
 *
 * The el-menu component watches this value and highlights
 * the matching menu item in the sidebar
 */
const activeMenu = computed(() => route.path);

// ============================================================================
// METHODS
// ============================================================================

/**
 * onMenuSelect(path: string): void
 *
 * Handler for el-menu @select event
 * Triggered when user clicks a menu item (leaf menu only)
 *
 * Process:
 * 1. Receives path from el-menu-item :index prop
 * 2. Normalizes path (ensures it starts with /)
 * 3. Checks if route exists in router
 * 4. If exists: navigates via router.push()
 * 5. If not exists: logs warning and navigates to /home
 *
 * Parent Menu Items:
 * - Parent menus (el-sub-menu) do NOT trigger @select
 * - Only leaf items (el-menu-item) trigger @select
 * - This is Element Plus default behavior
 *
 * Error Handling:
 * - Catches navigation errors and falls back to /home
 * - Logs all navigation attempts for debugging
 */
const onMenuSelect = (path: string) => {
  console.log("尝试导航到:", path);

  // Normalize path: ensure it starts with /
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  // Check if route exists before attempting navigation
  const routeExists = router.getRoutes().some((r) => r.path === normalizedPath);

  if (routeExists) {
    // Route exists, safe to navigate
    router.push(normalizedPath).catch((error) => {
      // Navigation error (e.g., guard rejection)
      console.error("导航失败:", error);
      router.push("/home");
    });
  } else {
    // Route doesn't exist
    console.warn("路由不存在:", normalizedPath);
    router.push("/home");
  }
};

/**
 * goHome(): void
 *
 * Navigation handler for logo/header click
 * Simply navigates to /home route
 *
 * Usage:
 * Typically used to provide quick access to home page
 * Triggered by: clicking the logo or header section
 */
const goHome = () => {
  router.push("/home");
};
</script>

<style scoped lang="scss">
/**
 * SIDEBAR STYLING
 * ===============
 *
 * Layout:
 * - Positioned on left side of page
 * - Fixed width (200px expanded, 64px collapsed)
 * - Full viewport height
 * - Contains header, menu, and footer sections
 *
 * Colors (Dark Theme):
 * - Background: #304156 (dark blue-gray)
 * - Text: #fff (white)
 * - Active: #409EFF (blue)
 * - Hover: slightly lighter version
 *
 * Transitions:
 * - Width changes smoothly (via el-aside collapse prop)
 * - Menu items fade in/out with transitions
 */

.sidebar-container {
  height: 100%;
  overflow: hidden;
}

.sidebar {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: #304156;
  border-right: 1px solid #293040;
  transition: width 0.3s ease;

  /**
   * SIDEBAR HEADER
   * ==============
   * Logo section at top of sidebar
   * Shows app name or icon based on collapse state
   * Clickable to navigate home
   */
  .sidebar-header {
    height: 60px;
    padding: 0 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    border-bottom: 1px solid #293040;
    user-select: none;
    transition: all 0.3s ease;

    &:hover {
      background-color: rgba(255, 255, 255, 0.05);
    }

    h3 {
      margin: 0;
      color: #fff;
      font-size: 16px;
      font-weight: 600;
      white-space: nowrap;
    }

    :deep(.el-icon) {
      font-size: 24px;
      color: #fff;
    }
  }

  /**
   * MENU CONTAINER
   * ==============
   * Flex: 1 makes it take up remaining space
   * Scrollable when menu is long
   * Overflow-x: hidden to prevent horizontal scroll
   */
  :deep(.el-menu-vertical) {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    border-right: none;
    padding: 0;

    /**
     * Custom scrollbar styling
     * Subtle appearance that matches dark theme
     */
    &::-webkit-scrollbar {
      width: 6px;
    }

    &::-webkit-scrollbar-track {
      background: transparent;
    }

    &::-webkit-scrollbar-thumb {
      background: rgba(255, 255, 255, 0.2);
      border-radius: 3px;

      &:hover {
        background: rgba(255, 255, 255, 0.3);
      }
    }
  }

  /**
   * COLLAPSE BUTTON
   * ===============
   * Located at bottom of sidebar
   * Always visible and accessible
   * Fixed height to stay at bottom
   */
  .collapse-btn {
    height: 50px;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-top: 1px solid #293040;
    cursor: pointer;
    transition: background-color 0.3s ease;
    user-select: none;

    &:hover {
      background-color: rgba(255, 255, 255, 0.1);
    }

    :deep(.el-icon) {
      font-size: 18px;
      color: #fff;
      transition: transform 0.3s ease;
    }
  }
}

/**
 * ANIMATION: fade
 * Used for header text transition (name → icon)
 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/**
 * RESPONSIVE BEHAVIOR
 * ===================
 * On small screens (mobile), sidebar might transform:
 * - Hide sidebar off-screen
 * - Show toggle button in header
 * - Show sidebar as overlay
 *
 * Consider adding media queries for mobile UX
 */
</style>
