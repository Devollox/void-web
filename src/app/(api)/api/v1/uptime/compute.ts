import { redis } from '@/services/redis'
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

export type UptimeData = {
	webhook: ServiceUptime
	bot: ServiceUptime
	incidents: Incident[]
}

type Entry = { ok: boolean }

function parseEntry<T>(e: unknown, fallback: T): T {
	try {
		return typeof e === 'string' ? (JSON.parse(e) as T) : (e as T)
	} catch {
		return fallback
	}
}

function dayKeyAgo(now: Date, offset: number): string {
	const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - offset))

	return d.toISOString().slice(0, 10)
}

function toDay(date: string, raw: unknown[] | null | undefined): DayData {
	const entries = raw ?? []

	if (entries.length === 0) return { date, uptime: -1, total: 0, ok: 0 }

	const ok = entries.filter(e => parseEntry<Entry>(e, { ok: false }).ok).length
	const total = entries.length

	return { date, uptime: Math.round((ok / total) * 100), total, ok }
}

function summarize(days: DayData[], current: boolean): ServiceUptime {
	const last30 = days.slice(-30).filter(d => d.total > 0)
	const sumOk = last30.reduce((acc, d) => acc + d.ok, 0)
	const sumTotal = last30.reduce((acc, d) => acc + d.total, 0)
	const uptimeLast30 = sumTotal === 0 ? 100 : Math.round((sumOk / sumTotal) * 1000) / 10

	return { days, uptimeLast30, current }
}

export function parseIncidents(raw: unknown[]): Incident[] {
	return raw.map(e => parseEntry<Incident>(e, e as Incident))
}

async function getServiceUptime(service: string): Promise<ServiceUptime> {
	const now = new Date()
	const dates = Array.from({ length: 90 }, (_, i) => dayKeyAgo(now, 89 - i))
	const pipe = redis.pipeline()

	dates.forEach(date => pipe.lrange(`uptime:${service}:${date}`, 0, -1))

	const results = (await pipe.exec()) as (unknown[] | null)[]
	const days = dates.map((date, i) => toDay(date, results[i]))
	const latest = results[89]?.[0]
	const current = latest ? parseEntry<Entry>(latest, { ok: true }).ok : true

	return summarize(days, current)
}

export async function computeUptimeData(): Promise<UptimeData> {
	const [webhook, bot, rawIncidents] = await Promise.all([
		getServiceUptime('webhook'),
		getServiceUptime('bot'),
		redis.lrange<string>('incidents', 0, 9),
	])

	return { webhook, bot, incidents: parseIncidents(rawIncidents) }
}

export function applyCheck(
	prev: UptimeData,
	current: { webhook: boolean; bot: boolean },
	incidents: Incident[]
): UptimeData {
	const now = new Date()
	const dates = Array.from({ length: 90 }, (_, i) => dayKeyAgo(now, 89 - i))

	const build = (service: 'webhook' | 'bot', ok: boolean): ServiceUptime => {
		const old = new Map(prev[service].days.map(d => [d.date, d]))
		const days = dates.map(date => old.get(date) ?? { date, uptime: -1, total: 0, ok: 0 })
		const today = days[89] as DayData
		const total = today.total + 1
		const okCount = today.ok + (ok ? 1 : 0)

		days[89] = {
			date: today.date,
			uptime: Math.round((okCount / total) * 100),
			total,
			ok: okCount,
		}

		return summarize(days, ok)
	}

	return {
		webhook: build('webhook', current.webhook),
		bot: build('bot', current.bot),
		incidents,
	}
}
