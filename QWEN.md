# Scrapy-UI Project Context

## Project Overview

This is a Vue 3-based web application named "Scrapy-UI" (version 0.2.2). It serves as a data management and analysis platform, specifically branded as "麦进数据中台" (Maijin Data Platform). The application provides a dashboard with quick stats, navigation to various data modules (like reports, competitive analysis, brand management), and a comprehensive layout with sidebar navigation, top header, tags view, and footer.

Key technologies used:
- **Framework**: Vue 3 (Composition API)
- **State Management**: Pinia with `pinia-plugin-persistedstate` for state persistence.
- **Routing**: Vue Router with hash history mode.
- **UI Library**: Element Plus for components and icons.
- **Styling**: UnoCSS and SCSS.
- **Build Tool**: Vite with TypeScript.
- **HTTP Client**: Axios.
- **Utilities**: Lodash-es, Day.js, NProgress, Screenfull.
- **Development Tools**: ESLint, Prettier, Husky, Lint-staged, Vitest.

The application has a standard layout structure with a `Layout.vue` component managing the overall page structure including sidebar, header, tags view, and main content area. Authentication is handled via a user store (`user.ts`) and API calls (`system/user.ts`), with routes protected by a guard (`router/guard.ts`).

## Building and Running

### Prerequisites
- Node.js (version not specified, but likely >= 16.x based on modern tooling)
- npm or yarn

### Development
1.  Install dependencies: `npm install` or `yarn install`
2.  Start the development server: `npm run dev` or `yarn dev`
    - This uses Vite to start a local development server, typically on port 7777 (configurable via `.env` files).
    - The server supports hot module replacement (HMR).

### Production
1.  Build the application: `npm run build` or `yarn build`
    - This creates a production-ready build in the `dist` directory using Vite.
    - The build process includes minification (Terser), gzip/brotli compression, CSS optimization, and code splitting.
2.  Preview the production build: `npm run preview` or `yarn preview`
    - This serves the built files locally for testing.

### Analysis
- Analyze the build: `npm run build:analyze` or `yarn build:analyze`
  - This builds the application and opens a visualization of the bundle size using `rollup-plugin-visualizer`.

### Code Quality
- Type checking: `npm run type-check` or `yarn type-check`
  - Uses `vue-tsc` to check TypeScript types without emitting files.
- Linting: `npm run lint` or `yarn lint`
  - Uses ESLint to check and fix code style issues.
- Formatting: `npm run format` or `yarn format`
  - Uses Prettier to format code in the `src/` directory.

### Testing
- Run tests: `npm run test` or `yarn test`
  - Uses Vitest to run unit tests.
- Run tests in watch mode: `npm run test:watch` or `yarn test:watch`
- Run tests with coverage: `npm run test:coverage` or `yarn test:coverage`

## Development Conventions

- **Component Structure**: Vue Single File Components (SFCs) with `<template>`, `<script setup>`, and `<style>` blocks.
- **Routing**: Routes are defined in `src/router/index.ts` with associated metadata (e.g., `requiresAuth`, `title`, `icon`). Dynamic route generation is handled in `router/router-utils.ts`.
- **State Management**: Uses Pinia stores located in `src/store/`. Stores manage application state like user authentication (`user.ts`), menu items (`menu.ts`), and tags view (`tagView.ts`).
- **API Calls**: API functions are organized by module within the `src/api/` directory. They use a centralized `request` utility (`src/utils/request.ts`) based on Axios for HTTP requests.
- **Types**: TypeScript types are defined in `src/types/`, often corresponding to API responses or store states.
- **Styles**: Uses SCSS modules and global styles defined in `src/styles/`. UnoCSS is used for utility-first CSS.
- **Aliases**: Path aliases are configured in `vite.config.ts` for cleaner imports (e.g., `@/`, `@components/`, `@views/`).
- **Linting/Formatting**: ESLint and Prettier are configured to maintain code style consistency. Husky and lint-staged are used to enforce these checks on pre-commit hooks.
- **Environment Variables**: Environment-specific configurations are managed via `.env` files (`.env.development`, `.env.production`).