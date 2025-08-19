// src/types/user.ts
export interface UserInfo {
    id: number
    username: string
    name: string
    isAdmin: boolean

    [key: string]: any
}

export interface UserRole {
    id: number
    userId: number
    roleId: number
}




