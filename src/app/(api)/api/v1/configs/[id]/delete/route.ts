import { type ConfigKind, configRefBase, statsKeyFor } from '@/services/configs'
import { admin } from '@/services/firebase-admin'
import { redis } from '@/services/redis'
import { NextResponse } from 'next/server'

const db = admin.database()

type Params = { id: string }

export async function DELETE(req: Request, ctx: { params: Promise<Params> | Params }) {
	try {
		const { id } = await ctx.params

		if (!id) {
			return NextResponse.json(
				{ error: 'MissingId', message: 'id is required in path' },
				{ status: 400 }
			)
		}

		const kind = new URL(req.url).searchParams.get('kind') as ConfigKind | null

		if (kind !== 'presence' && kind !== 'status') {
			return NextResponse.json(
				{ error: 'InvalidKind', message: 'kind must be "presence" or "status"' },
				{ status: 400 }
			)
		}

		const configRefPath = `${configRefBase(kind)}/${id}`
		const configSnap = await db.ref(configRefPath).get()

		if (!configSnap.exists()) {
			return NextResponse.json(
				{ error: 'ConfigNotFound', message: 'Config does not exist' },
				{ status: 404 }
			)
		}

		const configData = configSnap.val()
		const authorId = configData?.authorId ? String(configData.authorId) : null

		if (!authorId) {
			return NextResponse.json(
				{ error: 'AuthorNotFound', message: 'Config has no associated author ID' },
				{ status: 400 }
			)
		}

		const updates: Record<string, any> = {
			[configRefPath]: null,
			[`users/${authorId}/configs/${kind}/${id}`]: null,
		}

		await db.ref().update(updates)

		await redis.zrem(statsKeyFor(kind), id)

		await redis.del(`cache:user:${authorId}`)

		await db.ref('activity/configs').set({
			ts: Date.now(),
			kind: 'deleted',
			configId: id,
			type: kind,
		})

		return NextResponse.json({ ok: true }, { status: 200 })
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err)

		return NextResponse.json({ error: 'InternalError', message }, { status: 500 })
	}
}
