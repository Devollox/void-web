import { redis } from '@/services/redis'
import { NextResponse } from 'next/server'
import { computeUptimeData } from './compute'

export async function GET() {
	const cached = await redis.get<string>('uptime:cache')

	if (cached) {
		const data = typeof cached === 'string' ? JSON.parse(cached) : cached

		return NextResponse.json(data)
	}

	const data = await computeUptimeData()

	await redis.set('uptime:cache', data, { ex: 300 })

	return NextResponse.json(data)
}
