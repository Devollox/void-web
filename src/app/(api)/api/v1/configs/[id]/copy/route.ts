import { type ConfigKind, getConfigRaw } from '@/services/configs'
import { mapRawToConfig, mapRawToStatus } from '@/services/firebase'
import { NextResponse } from 'next/server'

type Params = {
	id: string
}

export async function GET(req: Request, ctx: { params: Promise<Params> | Params }) {
	try {
		const { id } = await ctx.params

		if (!id) {
			return NextResponse.json(
				{ error: 'MissingId', message: 'id is required in path' },
				{ status: 400 }
			)
		}

		const kind = new URL(req.url).searchParams.get('kind')

		if (kind !== 'presence' && kind !== 'status') {
			return NextResponse.json(
				{ error: 'InvalidKind', message: 'kind must be "presence" or "status"' },
				{ status: 400 }
			)
		}

		const data = await getConfigRaw(kind as ConfigKind, id)

		if (!data) {
			return NextResponse.json({ error: 'NotFound' }, { status: 404 })
		}

		const json =
			kind === 'presence'
				? mapRawToConfig(id, data).configData
				: mapRawToStatus(id, data).configData

		return NextResponse.json(json, { status: 200 })
	} catch (err) {
		const message = err instanceof Error ? err.message : JSON.stringify(err)

		return NextResponse.json({ error: 'InternalError', message }, { status: 500 })
	}
}
