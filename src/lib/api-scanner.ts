import fs from 'fs'
import path from 'path'

export type ApiMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'

export interface ScannedEndpoint {
	id: string
	method: ApiMethod
	path: string
	authRequired: boolean
}

const API_DIR = path.join(process.cwd(), 'src/app/(api)/api')

function routeFileToApiPath(filePath: string): string {
	const rel = path.relative(API_DIR, filePath)
	const withoutFile = rel.replace(/[\\/]route\.ts$/, '')
	const normalized = withoutFile.replace(/\\/g, '/')
	const apiPath = normalized.replace(/\[\.\.\.([^\]]+)\]/g, '{$1}').replace(/\[([^\]]+)\]/g, '{$1}')

	return '/' + apiPath
}

function extractMethods(source: string): ApiMethod[] {
	const methods: ApiMethod[] = []
	const all: ApiMethod[] = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']

	for (const m of all) {
		if (new RegExp(`export\\s+(async\\s+)?function\\s+${m}\\b`).test(source)) {
			methods.push(m)
		}
	}

	return methods
}

function detectAuth(source: string): boolean {
	return (
		source.includes('auth()') ||
		source.includes('getServerSession') ||
		source.includes('Authorization') ||
		source.includes('CRON_SECRET') ||
		source.includes('Bearer')
	)
}

function collectRouteFiles(dir: string): string[] {
	const results: string[] = []

	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name)

		if (entry.isDirectory()) {
			results.push(...collectRouteFiles(full))
		} else if (entry.name === 'route.ts') {
			results.push(full)
		}
	}

	return results
}

export function scanApiEndpoints(): ScannedEndpoint[] {
	const files = collectRouteFiles(API_DIR)
	const endpoints: ScannedEndpoint[] = []

	for (const file of files) {
		const source = fs.readFileSync(file, 'utf-8')
		const apiPath = routeFileToApiPath(file)
		const methods = extractMethods(source)
		const authRequired = detectAuth(source)

		for (const method of methods) {
			endpoints.push({
				id: `${method.toLowerCase()}-${apiPath.replace(/[^a-z0-9]/gi, '-')}`,
				method,
				path: apiPath,
				authRequired,
			})
		}
	}

	return endpoints.sort((a, b) => {
		const version = (p: string) => {
			const m = p.match(/^\/v(\d+)\//)

			return m != null ? parseInt(m[1] ?? '0', 10) : -1
		}

		return version(b.path) - version(a.path) || a.path.localeCompare(b.path)
	})
}
