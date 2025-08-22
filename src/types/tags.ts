// src/types/tags.ts
export interface TagItem {
  path: string
  name: string
  meta?: {
    title?: string
    icon?: string
    keepAlive?: boolean
    [key: string]: any
  }
  fullPath?: string
}
