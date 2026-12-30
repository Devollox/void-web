import {
	type AnyConfigKind,
	incrementConfigDownloads,
	statsKeyFor,
} from '@/services/configs'
import { admin } from '@/services/firebase-admin'
import { redis } from '@/services/redis'
import { NextResponse } from 'next/server'

const db = admin.database()

interface AnalyticsPayload {
	type: string
	id: string
	client?: string
	meta?: Record<string, unknown>
}

const KIND_BY_EVENT: Record<string, AnyConfigKind> = {
	status_download: 'status',
	presence_download: 'presence',
	plugin_download: 'plugin',
}

export async function POST(req: Request) {
	try {
		const body = (await req.json()) as AnalyticsPayload

		if (!body || !body.type || !body.id) {
			return NextResponse.json(
				{ error: 'Invalid payload', message: 'type and id are required' },
				{ status: 400 }
			)
		}

		const kind = KIND_BY_EVENT[body.type]

		if (!kind) {
			return NextResponse.json({ error: 'Unknown event type', type: body.type }, { status: 400 })
		}

		const downloads = await incrementConfigDownloads(kind, body.id)

		await db.ref('activity/downloads').set({
			ts: Date.now(),
			kind: body.type,
			configId: body.id,
			downloads,
		})

		try {
			await redis.zadd(statsKeyFor(kind), {
				score: downloads,
				member: body.id,
			})
		} catch {}

		return NextResponse.json({ ok: true })
	} catch (err) {
		const message = err instanceof Error ? err.message : JSON.stringify(err)

		return NextResponse.json({ error: 'Internal error', message }, { status: 500 })
	}
}
