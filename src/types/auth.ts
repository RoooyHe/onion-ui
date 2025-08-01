// src/types/auth.ts
export type UserRole = 'admin' | 'user' | 'editor' | 'viewer' | string

export type Permission =
| 'user:read'
| 'user:write'
| 'user:delete'
| 'role:read'
| 'role:write'
| 'role:delete'
| 'system:config'
| string

export interface LoginRequest {
    username: string
    password: string
    rememberMe?: boolean
}

export interface LoginResponse {
    accessToken: string
    refreshToken?: string
    userInfo: {
        id: string | number
        username: string
        roles: UserRole[]
        permissions: Permission[]
    }
}

export interface RegisterRequest {
    username: string
    password: string
    email: string
    phone?: string
}
