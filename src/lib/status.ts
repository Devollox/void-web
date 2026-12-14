import { unstable_cache } from 'next/cache'
import { redis } from '@/services/redis'

export type SystemStatusState = 'operational' | 'degraded' | 'down'

export type SystemStatus = {
	state: SystemStatusState
	label: string
}

function getTodayKey(): string {
	return new Date().toISOString().split('T')[0] ?? ''
}

function parseOk(entry: unknown): boolean {
	if (!entry) return true

	try {
		const parsed =
			typeof entry === 'string'
				? (JSON.parse(entry) as {
						ok?: boolean
					})
				: (entry as {
						ok?: boolean
					})

		return parsed.ok ?? true
	} catch {
		return true
	}
}

export const getSystemStatus = unstable_cache(
	async (): Promise<SystemStatus> => {
		try {
			const today = getTodayKey()
			const [webhookLast, botLast] = await Promise.all([
				redis.lindex(`uptime:webhook:${today}`, 0),
				redis.lindex(`uptime:bot:${today}`, 0),
			])

			const webhookOk = parseOk(webhookLast)
			const botOk = parseOk(botLast)

			if (!webhookOk && !botOk) {
				return {
					state: 'down',
					label: 'Service disruption detected',
				}
			}

			if (!webhookOk || !botOk) {
				return {
					state: 'degraded',
					label: 'Some systems degraded',
				}
			}

			return {
				state: 'operational',
				label: 'All services online',
			}
		} catch {
			return {
				state: 'operational',
				label: 'All services online',
			}
		}
	},
	['footer-system-status'],
	{ revalidate: 60 }
)
