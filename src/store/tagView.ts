// src/store/tagsView.ts
import {defineStore} from 'pinia'
import {localStore} from '@/utils'
import type {TagItem} from '@/types/tags'

export interface TagsViewState {
    tags: TagItem[]
}

export const useTagsViewStore = defineStore('tagsView', {
    state: (): TagsViewState => ({
        tags: []
    }),

    actions: {
        /**
         * 添加标签页
         */
        addTag(tag: Omit<TagItem, 'fullPath'>) {
            const normalizedTag: TagItem = {
                ...tag,
                fullPath: tag.path // 可以根据需要扩展 fullPath
            }

            // 检查是否已存在相同路径的标签
            const existingIndex = this.tags.findIndex(t => t.path === normalizedTag.path)

            if (existingIndex === -1) {
                this.tags.push(normalizedTag)
            } else {
                // 如果标签已存在，更新元数据（例如标题可能变化）
                this.tags[existingIndex] = {...this.tags[existingIndex], ...normalizedTag}
            }
        },

        /**
         * 移除标签页
         */
        removeTag(tag: TagItem) {
            const index = this.tags.findIndex(t => t.path === tag.path)
            if (index > -1) {
                this.tags.splice(index, 1)
            }
        },

        /**
         * 移除其他标签页
         */
        removeOtherTags(keepTag: TagItem) {
            this.tags = this.tags.filter(tag =>
                tag.path === keepTag.path || tag.path === '/home'
            )
        },

        /**
         * 移除所有标签页（除了首页）
         */
        removeAllTags() {
            this.tags = this.tags.filter(tag => tag.path === '/home')
        },

        /**
         * 保存标签页到本地存储
         */
        saveTags() {
            try {
                localStore.set('tagsView', JSON.stringify(this.tags))
            } catch (error) {
                console.error('保存标签页数据失败:', error)
            }
        },

        /**
         * 从本地存储恢复标签页
         */
        restoreTags() {
            try {
                const savedTags = localStore.get('tagsView')
                if (savedTags) {
                    this.tags = JSON.parse(typeof savedTags === "string" ? savedTags : '')
                }
            } catch (error) {
                console.error('恢复标签页数据失败:', error)
                this.tags = []
            }
        },

        /**
         * 更新标签页
         */
        updateTag(tag: TagItem) {
            const index = this.tags.findIndex(t => t.path === tag.path)
            if (index > -1) {
                this.tags[index] = {...this.tags[index], ...tag}
            }
        }
    }
})
