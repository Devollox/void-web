// @ts-check
import { dirname } from 'path'
import { fileURLToPath } from 'url'

import stylistic from '@stylistic/eslint-plugin'
import nextConfig from 'eslint-config-next'
import pluginUnusedImports from 'eslint-plugin-unused-imports'
import tseslint from 'typescript-eslint'

const __dirname = dirname(fileURLToPath(import.meta.url))

export default tseslint.config(
	{
		ignores: [
			'.next/**',
			'node_modules/**',
			'public/**',
			'scripts/**',
			'plugins/**',
			'next-env.d.ts',
			'eslint.config.mjs',
		],
	},

	...nextConfig,
	...tseslint.configs.recommended,
	{
		languageOptions: {
			parserOptions: {
				project: './tsconfig.json',
				tsconfigRootDir: __dirname,
			},
		},
	},

	{
		plugins: {
			'unused-imports': pluginUnusedImports,
			'@stylistic': stylistic,
		},

		rules: {
			'unused-imports/no-unused-imports': 'error',
			'unused-imports/no-unused-vars': [
				'warn',
				{
					vars: 'all',
					varsIgnorePattern: '^_',
					args: 'after-used',
					argsIgnorePattern: '^_',
				},
			],
			'@typescript-eslint/no-unused-vars': 'off',
			'no-unused-vars': 'off',

			'@typescript-eslint/consistent-type-imports': [
				'error',
				{ prefer: 'type-imports', fixStyle: 'inline-type-imports' },
			],
			'@typescript-eslint/no-explicit-any': 'warn',
			'@typescript-eslint/no-misused-promises': [
				'error',
				{ checksVoidReturn: { attributes: false } },
			],
			'@typescript-eslint/no-floating-promises': 'error',
			'@typescript-eslint/no-unsafe-argument': 'warn',
			'@typescript-eslint/no-unsafe-assignment': 'off',
			'@typescript-eslint/no-unsafe-call': 'warn',
			'@typescript-eslint/no-unsafe-member-access': 'off',

			'@typescript-eslint/no-unsafe-return': 'warn',
			'react/self-closing-comp': ['warn', { component: true, html: true }],
			'react-hooks/rules-of-hooks': 'error',
			'react-hooks/exhaustive-deps': 'warn',

			'no-console': ['warn', { allow: ['warn', 'error'] }],
			'prefer-const': 'error',
			'no-var': 'error',
			eqeqeq: ['error', 'always', { null: 'ignore' }],
			'react/no-unescaped-entities': 'warn',

			'@stylistic/padding-line-between-statements': [
				'error',
				{ blankLine: 'always', prev: '*', next: 'return' },

				{ blankLine: 'always', prev: '*', next: ['if', 'for', 'while', 'switch', 'try'] },
				{ blankLine: 'always', prev: ['if', 'for', 'while', 'switch', 'try'], next: '*' },

				{ blankLine: 'always', prev: '*', next: ['function', 'class'] },
				{ blankLine: 'always', prev: ['function', 'class'], next: '*' },

				{ blankLine: 'always', prev: ['const', 'let', 'var'], next: '*' },
				{ blankLine: 'any', prev: ['const', 'let', 'var'], next: ['const', 'let', 'var'] },

				{ blankLine: 'always', prev: '*', next: ['interface', 'type', 'enum'] },
				{ blankLine: 'always', prev: ['interface', 'type', 'enum'], next: '*' },

				{ blankLine: 'always', prev: '*', next: 'export' },
				{ blankLine: 'any', prev: 'export', next: 'export' },
			],
		},
	},

	{
		files: ['src/app/(api)/**/*.ts'],
		rules: {
			'no-console': 'off',
		},
	},

	{
		files: ['**/*.{js,mjs,cjs}'],
		extends: [tseslint.configs.disableTypeChecked],
	}
)
