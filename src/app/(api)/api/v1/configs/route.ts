import { fetchConfigs, type ConfigKind } from '@/services/configs'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
	try {
		const body = await req.json()

		if (!body?.kind) return NextResponse.json({ error: 'InvalidPayload' }, { status: 400 })

		if (body.kind !== 'presence' && body.kind !== 'status')
			return NextResponse.json({ error: 'InvalidKind' }, { status: 400 })

		const offset = typeof body.offset === 'number' && body.offset >= 0 ? body.offset : 0
		const limit =
			typeof body.limit === 'number' && body.limit > 0 && body.limit <= 100 ? body.limit : 24

		const result = await fetchConfigs(body.kind as ConfigKind, offset, limit)

		return NextResponse.json(result, { status: 200 })
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err)

		return NextResponse.json({ error: 'InternalError', message }, { status: 500 })
	}
}
