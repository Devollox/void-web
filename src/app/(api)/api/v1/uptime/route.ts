import { redis } from '@/services/redis'
import { NextResponse } from 'next/server'
import { computeUptimeData, type UptimeData } from './compute'

export async function GET() {
	const stored = await redis.get<UptimeData | string>('uptime:cache')

	if (stored) {
		const data = typeof stored === 'string' ? JSON.parse(stored) : stored

		return NextResponse.json(data)
	}

	const data = await computeUptimeData()

	await redis.set('uptime:cache', data)

	return NextResponse.json(data)
}
