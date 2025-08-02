// src/types/auth.ts

export interface LoginRequest {
    username: string
    password: string
    rememberMe?: boolean
}

export interface LoginResponse {
    permissions: string[]
    token: string
    user: {
        id: number
        username: string
        name: string
        isAdmin: boolean
        [key: string]: any
    }

    [key: string]: any
}