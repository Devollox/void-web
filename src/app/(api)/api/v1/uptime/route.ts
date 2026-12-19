import { redis } from '@/services/redis'
import { unstable_cache } from 'next/cache'
import { NextResponse } from 'next/server'
import type { Incident } from '../incidents/route'

export type DayData = {
	date: string
	uptime: number
	total: number
	ok: number
}

export type ServiceUptime = {
	days: DayData[]
	uptimeLast30: number
	current: boolean
}

function getDayKey(date: Date): string {
	return date.toISOString().split('T')[0] ?? ''
}

async function getServiceUptime(service: string): Promise<ServiceUptime> {
	const days: DayData[] = []
	const now = new Date()

	const keys: string[] = []

	for (let i = 89; i >= 0; i--) {
		const d = new Date(now)

		d.setDate(d.getDate() - i)
		keys.push(`uptime:${service}:${getDayKey(d)}`)
	}

	const pipe = redis.pipeline()

	keys.forEach(key => pipe.lrange(key, 0, -1))
	const results = (await pipe.exec()) as (string[] | null)[]

	for (let i = 0; i < 90; i++) {
		const d = new Date(now)

		d.setDate(d.getDate() - (89 - i))
		const date = getDayKey(d)
		const entries = results[i] ?? []

		if (entries.length === 0) {
			days.push({ date, uptime: -1, total: 0, ok: 0 })
			continue
		}

		const parsed = entries.map(e => {
			try {
				return typeof e === 'string' ? (JSON.parse(e) as { ok: boolean }) : (e as { ok: boolean })
			} catch {
				return { ok: false }
			}
		})

		const ok = parsed.filter(e => e.ok).length
		const total = parsed.length

		days.push({ date, uptime: Math.round((ok / total) * 100), total, ok })
	}

	const last30 = days.slice(-30).filter(d => d.total > 0)
	const uptimeLast30 =
		last30.length === 0
			? 100
			: Math.round(last30.reduce((acc, d) => acc + d.uptime, 0) / last30.length)

	const todayEntries = results[89] ?? []
	const lastEntry = todayEntries[0]
	let current = true

	if (lastEntry) {
		try {
			const parsed =
				typeof lastEntry === 'string'
					? (JSON.parse(lastEntry) as { ok: boolean })
					: (lastEntry as { ok: boolean })

			current = parsed.ok
		} catch {
			current = true
		}
	}

	return { days, uptimeLast30, current }
}

const getUptimeData = unstable_cache(
	async () => {
		const [webhook, bot, rawIncidents] = await Promise.all([
			getServiceUptime('webhook'),
			getServiceUptime('bot'),
			redis.lrange<string>('incidents', 0, 9),
		])

		const incidents: Incident[] = rawIncidents.map(e => {
			try {
				return typeof e === 'string' ? (JSON.parse(e) as Incident) : (e as Incident)
			} catch {
				return e as unknown as Incident
			}
		})

		return { webhook, bot, incidents }
	},
	['uptime-data'],
	{ revalidate: 60 }
)

export async function GET() {
	const data = await getUptimeData()

	return NextResponse.json(data)
}
