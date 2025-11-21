# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**scrapy-ui** is a Vue 3 frontend application (v0.2.3) that serves as the web interface for the Scrapy e-commerce management system. It communicates with the Spring Boot 3.4.2 backend service running on port 9199.

## Tech Stack

- **Vue 3.4.0** - Progressive framework with Composition API
- **TypeScript 5.4.5** - Strict mode enabled (no implicit any)
- **Vite 7.1.11** - Fast build tool with hot module replacement
- **Pinia 3.0.3** - State management with persistence plugin
- **Vue Router 4.0** - Client-side routing with guards
- **Element Plus 2.11.3** - UI component library
- **Axios 1.1.0** - HTTP client with interceptors
- **ECharts 6.0.0** - Data visualization
- **UnoCSS** - Utility-first CSS framework
- **Vitest** - Unit testing framework
- **ESLint + Prettier** - Code quality and formatting

## Architecture Overview

```
Router (vue-router)
    ↓
Layout Component (Main view wrapper)
    ↓
Feature Views (organized by domain: stock, price, order, etc.)
    ↓
Composables (reusable logic)
    ↓
Pinia Store (user, menu, tag views state)
    ↓
API Layer (organized by domain: src/api/*.ts)
    ↓
Axios HTTP Client
    ↓
Backend APIs (Spring Boot 9199)
```

## Directory Structure

| Directory | Purpose |
|-----------|---------|
| `src/api/` | HTTP API service layer (~2100 lines), organized by domain (stock, price, return, ad, customer, etc.) |
| `src/views/` | Vue page components for each feature (~48 components) |
| `src/components/` | Reusable Vue components (Layout, LoginForm, charts, utilities) |
| `src/composables/` | Vue composables for logic extraction and reuse |
| `src/store/` | Pinia stores: user state, menu navigation, tag view management |
| `src/router/` | Route definitions, guards, utilities (NProgress progress bar) |
| `src/utils/` | Helper utilities: auth tokens, formatting, storage, HTTP helpers |
| `src/types/` | TypeScript interfaces organized by domain |
| `src/styles/` | SCSS variables, utilities, UnoCSS theme |
| `src/config/` | Application configuration |
| `src/assets/` | Static images and resources |

## Key Configuration Files

- **vite.config.ts** - Build config with auto-import plugins for components, stores, composables
- **tsconfig.json** - TypeScript strict settings with path aliases (@/, @api/, @components/, @store/, @utils/, @types/, @styles/)
- **eslint.config.js** - Vue + TypeScript rules with complexity limits
- **uno.config.ts** - UnoCSS utility CSS framework
- **package.json** - Dependencies and npm scripts
- **.env.development** - API base URL: `http://localhost:9199`
- **.env.production** - Production API configuration
- **.husky** + **lint-staged** - Pre-commit hooks for linting and formatting

## Common Development Commands

```bash
# Development
npm run dev                 # Start dev server (port 7777) with HMR

# Build & Preview
npm run build              # Production build with minification
npm run build:analyze      # Build with bundle size visualization
npm run preview            # Test production build locally

# Code Quality
npm run type-check         # TypeScript type checking
npm run lint               # ESLint check and auto-fix
npm run format             # Prettier code formatting

# Testing
npm test                   # Run tests once
npm run test:watch        # Watch mode for TDD
npm run test:coverage     # Generate coverage report

# Maintenance
npm run clean             # Remove dist and Vite cache
npm run prepare           # Setup Husky git hooks
```

## State Management (Pinia)

The application uses Pinia for state management with auto-persistence:

- **User Store** (`src/store/modules/user.ts`) - Authentication state (user info, token, permissions)
- **Menu Store** (`src/store/modules/menu.ts`) - Navigation menu and active menu tracking
- **Tag View Store** (`src/store/modules/tagsView.ts`) - Breadcrumb-style tab navigation

State is persisted to localStorage using the Pinia persistence plugin, allowing users to maintain session state across browser refreshes.

## API Integration Pattern

API modules are organized by domain in `src/api/`:

```typescript
// Example: src/api/stock.ts
import { request } from '@/utils/request'

export const getStockInfo = (params) => request.get('/api/stock/info', { params })
export const createStock = (data) => request.post('/api/stock/create', data)
```

All API calls use the centralized Axios instance with:
- Automatic token injection in Authorization header
- Error interception and user feedback
- Base URL configuration from environment variables

## Authentication & Authorization

- Token-based authentication (stored in localStorage via auth.ts)
- Route guards check token validity and redirect to login if needed
- User permissions are cached in Pinia store
- Backend uses Sa-Token with JWT Bearer token authentication

## Component Auto-Import

The build system auto-imports:
- Vue components from `src/components/` (enabled in vite.config.ts)
- Element Plus icons and components
- Pinia stores and composables from `src/store/` and `src/composables/`

This reduces boilerplate import statements throughout the codebase.

## TypeScript Paths

Use path aliases in imports:
- `@/` → `src/`
- `@api/` → `src/api/`
- `@components/` → `src/components/`
- `@store/` → `src/store/`
- `@utils/` → `src/utils/`
- `@types/` → `src/types/`
- `@styles/` → `src/styles/`

## Development Workflow

1. **Setup**: `npm install` then `npm run prepare` to activate git hooks
2. **Development**: `npm run dev` to start with hot reload on port 7777
3. **Code Changes**: ESLint and Prettier hooks automatically run before commit
4. **Testing**: `npm run test:watch` for TDD workflow
5. **Build**: `npm run build` creates optimized production bundle

## Common Patterns

### Creating a New Feature View

1. Create component in `src/views/DomainName/` (e.g., `src/views/Stock/StockList.vue`)
2. Add API endpoints to `src/api/domain.ts`
3. Define TypeScript interfaces in `src/types/domain.ts`
4. Add route in `src/router/index.ts`
5. Use Pinia store for shared state if needed
6. Use Element Plus components for UI consistency

### Adding API Endpoints

API modules follow a consistent pattern with request parameters and types:

```typescript
import { request } from '@/utils/request'

export const domainApi = {
  list: (params) => request.get('/api/domain/list', { params }),
  detail: (id) => request.get(`/api/domain/${id}`),
  create: (data) => request.post('/api/domain/create', data),
  update: (id, data) => request.put(`/api/domain/${id}`, data),
  delete: (id) => request.delete(`/api/domain/${id}`),
}
```

### Using Composables

Extract reusable logic into composables (e.g., pagination, form handling):

```typescript
// src/composables/usePagination.ts
export const usePagination = (initialPage = 1, initialPageSize = 10) => {
  const page = ref(initialPage)
  const pageSize = ref(initialPageSize)
  // Shared pagination logic
}
```

## Styling

- **SCSS** for component scoping
- **UnoCSS** for utility classes (configured in uno.config.ts)
- **CSS Variables** defined in `src/styles/variables.scss`
- Component styles are scoped with `<style scoped>` to prevent conflicts

## Code Quality Standards

- TypeScript strict mode (no implicit any)
- ESLint enforces Vue 3 + TypeScript best practices
- Complexity limits prevent overly complex functions
- Pre-commit hooks run lint-staged on modified files
- Prettier enforces consistent code formatting

## Performance Considerations

- Vite handles automatic code splitting by route
- Pinia store subscriptions avoid unnecessary re-renders
- Element Plus and ECharts are tree-shakeable
- UnoCSS generates only used utilities (no unused CSS)
- Lazy-load heavy components when needed

## Backend Integration Notes

The frontend connects to a Spring Boot 3.4.2 backend:

- **Dev**: Backend runs on `http://localhost:9199` (configured in `.env.development`)
- **API Endpoints**: Organized by domain (/api/stock/, /api/price/, etc.)
- **Authentication**: Bearer token in Authorization header
- **Response Format**: JSON with standard error structure
- **CORS**: Configured on backend to accept frontend origin

## Debugging & Development Tools

- **Vue DevTools** - Browser extension for Pinia store inspection
- **Vite Plugin** - Fast HMR for rapid development
- **ESLint** - Real-time linting feedback
- **TypeScript** - Strict type checking prevents runtime errors
- **Network Tab** - Monitor API calls and response times

## Testing Strategy

- Unit tests for composables and utilities using Vitest
- Component tests with Vue Test Utils
- API mocking for isolated testing
- Coverage reports available via `npm run test:coverage`
- 回答全部使用中文，不在代码或者回答中使用任何形式的emoji
- 不生成任何形式的总结文档，.md .txt等都不需要