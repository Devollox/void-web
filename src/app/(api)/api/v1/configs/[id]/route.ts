import {
	buildItemFromUser,
	type ConfigKind,
	getConfigRaw,
	loadUser,
	resolveAuthorFields,
} from '@/services/configs'
import { mapRawToPlugin } from '@/services/firebase'
import { NextResponse } from 'next/server'

type Params = { id: string }

export async function GET(req: Request, ctx: { params: Promise<Params> | Params }) {
	try {
		const { id } = 'then' in ctx.params ? await ctx.params : ctx.params

		if (!id) {
			return NextResponse.json(
				{ error: 'MissingId', message: 'id is required in path' },
				{ status: 400 }
			)
		}

		const kindParam = new URL(req.url).searchParams.get('kind')

		if (kindParam !== 'presence' && kindParam !== 'status' && kindParam !== 'plugin') {
			return NextResponse.json(
				{ error: 'InvalidKind', message: 'kind query param is required' },
				{ status: 400 }
			)
		}

		const kind = kindParam as ConfigKind | 'plugin'
		const data = await getConfigRaw(kind, id)

		if (!data) {
			return NextResponse.json({ error: 'NotFound' }, { status: 404 })
		}

		const authorId = data?.authorId ? String(data.authorId) : null
		const user = authorId ? await loadUser(authorId) : null

		if (kind === 'plugin') {
			const { avatar, name, tag } = resolveAuthorFields(user, data)
			const plugin = mapRawToPlugin(id, {
				...data,
				author: name,
				authorAvatar: avatar,
				authorTag: tag,
			})

			return NextResponse.json(plugin, { status: 200 })
		}

		const item = buildItemFromUser(id, data, user, kind)

		return NextResponse.json(item, { status: 200 })
	} catch (err) {
		const message = err instanceof Error ? err.message : JSON.stringify(err)

		return NextResponse.json({ error: 'InternalError', message }, { status: 500 })
	}
}
