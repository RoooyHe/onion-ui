// eslint.config.js
const pluginVue = require('eslint-plugin-vue')
const vueTsEslintConfig = require('@vue/eslint-config-typescript')

module.exports = [{
    name: 'app/files-to-lint', files: ['**/*.{ts,mts,tsx,vue}'],
},

    {
        name: 'app/files-to-ignore', ignores: ['**/dist/**', '**/dist-ssr/**', '**/coverage/**'],
    },

    // Vue 基础规则
    ...pluginVue.configs['flat/essential'],

    // TypeScript 配置
    ...vueTsEslintConfig({
        supportedScriptLangs: {
            ts: true, tsx: true,
        },
    }),

    // 自定义规则
    {
        rules: {
            // Vue 相关规则
            'vue/multi-word-component-names': 'off',
            'vue/no-unused-vars': 'error',
            'vue/no-unused-components': 'error',
            'vue/require-default-prop': 'error',
            'vue/require-prop-types': 'error',
            'vue/html-self-closing': ['error', {
                'html': {
                    'void': 'never', 'normal': 'always', 'component': 'always'
                }, 'svg': 'always', 'math': 'always'
            }],
            'vue/max-attributes-per-line': ['error', {
                'singleline': 3, 'multiline': 1
            }],

            // TypeScript 相关规则
            '@typescript-eslint/no-unused-vars': ['error', {
                'argsIgnorePattern': '^_', 'varsIgnorePattern': '^_', 'caughtErrorsIgnorePattern': '^_'
            }],
            '@typescript-eslint/no-explicit-any': 'warn',
            '@typescript-eslint/explicit-function-return-type': 'off',
            '@typescript-eslint/no-empty-function': 'warn',
            '@typescript-eslint/no-non-null-assertion': 'warn',

            // JavaScript 基础规则
            'no-console': process.env.NODE_ENV === 'production' ? 'error' : 'off',
            'no-debugger': process.env.NODE_ENV === 'production' ? 'error' : 'off',
            'no-unused-vars': 'off', // 使用 TypeScript 版本
            'no-undef': 'error',
            'no-var': 'error',
            'prefer-const': 'error',
            'prefer-arrow-callback': 'error',
            'object-shorthand': 'error',
            'quote-props': ['error', 'as-needed'],
            'quotes': ['error', 'single', {'avoidEscape': true}],
            'semi': ['error', 'never'],
            'comma-dangle': ['error', 'always-multiline'],
            'indent': ['error', 2, {'SwitchCase': 1}],
            'space-before-function-paren': ['error', {
                'asyncArrow': 'always',
                'asyncRest': 'always',
                'anonymous': 'never',
                'named': 'never',
                'asyncNamed': 'never'
            }],
            'keyword-spacing': 'error',
            'space-in-parens': 'error',
            'space-infix-ops': 'error',
            'spaced-comment': 'error',
            'eol-last': 'error',
            'lines-between-class-members': ['error', 'always', {'exceptAfterSingleLine': true}],

            // 导入相关规则
            'import/no-duplicates': 'error',
            'import/no-unresolved': 'off', // TypeScript 已经处理

            // 复杂度控制
            'complexity': ['warn', 20],
            'max-depth': ['warn', 4],
            'max-lines-per-function': ['warn', 100],
            'max-nested-callbacks': ['warn', 5],
        }
    },

    // Vue 模板规则
    {
        files: ['**/*.vue'], rules: {
            'vue/script-indent': ['error', 2, {
                'baseIndent': 1, 'switchCase': 1
            }]
        }
    },

    // TypeScript 文件规则
    {
        files: ['**/*.ts', '**/*.tsx'], rules: {
            '@typescript-eslint/explicit-module-boundary-types': 'off',
            '@typescript-eslint/no-empty-interface': 'warn',
            '@typescript-eslint/no-inferrable-types': 'off'
        }
    }]
