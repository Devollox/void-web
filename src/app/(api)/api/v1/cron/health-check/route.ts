import { redis } from '@/services/redis'
import { type NextRequest, NextResponse } from 'next/server'
import {
	applyCheck,
	computeUptimeData,
	parseIncidents,
	type UptimeData,
} from '../../uptime/compute'

const WEBHOOK_HEALTH_URL = 'https://webhooks.voidpresence.com/health'

async function checkWebhook() {
	try {
		const res = await fetch(WEBHOOK_HEALTH_URL, {
			signal: AbortSignal.timeout(20000),
			cache: 'no-store',
		})

		return res.ok
	} catch {
		return false
	}
}

async function checkBot() {
	try {
		const heartbeat = await redis.get<number>('bot:heartbeat')

		if (!heartbeat) return false

		return Date.now() - heartbeat < 5 * 60 * 1000
	} catch {
		return false
	}
}

export async function GET(req: NextRequest) {
	const authHeader = req.headers.get('authorization')

	if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
		return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
	}

	const [webhookOk, botOk] = await Promise.all([checkWebhook(), checkBot()])

	const [prevRaw, rawIncidents] = await Promise.all([
		redis.get<UptimeData | string>('uptime:cache'),
		redis.lrange<string>('incidents', 0, 9),
	])

	const prev =
		(typeof prevRaw === 'string' ? (JSON.parse(prevRaw) as UptimeData) : prevRaw) ??
		(await computeUptimeData())

	const uptimeData = applyCheck(
		prev,
		{ webhook: webhookOk, bot: botOk },
		parseIncidents(rawIncidents)
	)

	await redis.set('uptime:cache', uptimeData)

	return NextResponse.json({
		ok: true,
		webhook: webhookOk,
		bot: botOk,
		timestamp: new Date().toISOString(),
	})
}
