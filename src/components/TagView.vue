<template>
  <div class="tags-view-container">
    <div class="tags-view-wrapper">
      <ScrollPane ref="scrollPaneRef">
        <el-tag
            v-for="tag in tagsViewStore.tags"
            :key="tag.path"
            :closable="tagsViewStore.tags.length > 1"
            :effect="tag.path === route.path ? 'dark' : 'plain'"
            :type="tag.path === route.path ? 'primary' : 'info'"
            @close="handleClose(tag)"
            @click="handleClick(tag)"
            class="tags-view-item"
            :data-path="tag.path"
        >
          <el-icon
              v-if="tag.meta?.icon"
              class="tag-icon"
          >
            <component :is="tag.meta.icon"/>
          </el-icon>
          <span class="tag-text">{{ tag.name }}</span>
          <el-icon
              v-if="tag.path === route.path"
              class="tag-current-icon"
          >
            <ArrowRightBold/>
          </el-icon>
        </el-tag>
      </ScrollPane>
    </div>
  </div>
</template>

<script setup lang="ts">
import {useRoute, useRouter} from 'vue-router'
import {nextTick, onMounted, watch} from 'vue'
import {ElMessage} from 'element-plus'
import {ArrowRightBold} from '@element-plus/icons-vue'
import ScrollPane from '@/components/ScrollPane.vue'
import {useTagsViewStore} from '@/store/tagView.ts'
import type {TagItem} from '@/types/tags.ts'

const router = useRouter()
const route = useRoute()
const tagsViewStore = useTagsViewStore()
const scrollPaneRef = ref<InstanceType<typeof ScrollPane> | null>(null)

/**
 * 处理标签点击事件
 */
const handleClick = (tag: TagItem): void => {
  if (tag.path !== route.path) {
    router.push(tag.path).catch(error => {
      console.error('标签页跳转失败:', error)
      ElMessage.error('页面跳转失败')
    })
  }
}

/**
 * 处理标签关闭事件
 */
const handleClose = (tag: TagItem): void => {
  const isCurrent = route.path === tag.path
  tagsViewStore.removeTag(tag)

  // 如果关闭的是当前页，自动切换到其他标签
  if (isCurrent && tagsViewStore.tags.length > 0) {
    const currentIndex = tagsViewStore.tags.findIndex(t => t.path === tag.path)
    let targetTag: TagItem

    // 优先切换到右侧标签，如果没有则切换到左侧，最后兜底到第一个
    if (currentIndex < tagsViewStore.tags.length) {
      targetTag = tagsViewStore.tags[currentIndex] || tagsViewStore.tags[0]
    } else {
      targetTag = tagsViewStore.tags[tagsViewStore.tags.length - 1]
    }

    router.push(targetTag.path).catch(error => {
      console.error('标签页切换失败:', error)
      router.push('/home')
    })
  }
}

/**
 * 自动滚动到当前标签
 */
const moveToCurrentTag = (): void => {
  nextTick(() => {
    const currentTag = tagsViewStore.tags.find(tag => tag.path === route.path)
    if (currentTag && scrollPaneRef.value) {
      // 调用ScrollPane组件的moveToTarget方法
      scrollPaneRef.value.moveToTarget(document.querySelector(`[data-path="${currentTag.path}"]`))
    }
  })
}

/**
 * 初始化标签页
 */
const initTags = (): void => {
  // 添加首页标签
  tagsViewStore.addTag({
    path: '/home',
    name: '首页',
    meta: {
      title: '首页',
      icon: 'HomeFilled'
    }
  })
}

// 组件挂载时初始化
onMounted(() => {
  initTags()
  moveToCurrentTag()
})

// 监听路由变化，自动添加标签页
watch(
    () => route.path,
    () => {
      if (route.name) {
        tagsViewStore.addTag({
          path: route.path,
          name: (route.meta.title as string) || (route.name as string),
          meta: route.meta
        })
      }
      moveToCurrentTag()
    },
    {immediate: true}
)

// 监听标签变化，同步到本地存储
watch(
    () => tagsViewStore.tags,
    () => {
      tagsViewStore.saveTags()
    },
    {deep: true}
)
</script>
