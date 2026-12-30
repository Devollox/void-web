import type { UptimeData } from '@/app/(api)/api/v1/uptime/compute'
import { redis } from '@/services/redis'
import { unstable_cache } from 'next/cache'

export type SystemStatusState = 'operational' | 'degraded' | 'down'

export type SystemStatus = {
	state: SystemStatusState
	label: string
}

const OPERATIONAL: SystemStatus = {
	state: 'operational',
	label: 'All systems operational',
}

export const getSystemStatus = unstable_cache(
	async (): Promise<SystemStatus> => {
		try {
			const stored = await redis.get<UptimeData | string>('uptime')

			if (!stored) return OPERATIONAL

			const data = typeof stored === 'string' ? (JSON.parse(stored) as UptimeData) : stored
			const webhookOk = data.webhook.current
			const botOk = data.bot.current

			if (!webhookOk && !botOk) {
				return { state: 'down', label: 'Service disruption detected' }
			}

			if (!webhookOk || !botOk) {
				return { state: 'degraded', label: 'Some systems degraded' }
			}

			return OPERATIONAL
		} catch {
			return OPERATIONAL
		}
	},
	['footer-system-status'],
	{ revalidate: 60 }
)
