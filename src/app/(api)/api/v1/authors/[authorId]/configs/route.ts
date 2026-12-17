import { loadAuthorConfigs } from '@/services/authors'
import { redis } from '@/services/redis'
import { NextResponse } from 'next/server'

type Params = {
	authorId: string
}

function getClientIp(req: Request): string {
	const forwardedFor = req.headers.get('x-forwarded-for')

	if (forwardedFor && forwardedFor.trim().length > 0) {
		return forwardedFor.split(',')[0]?.trim() || '127.0.0.1'
	}

	return '127.0.0.1'
}

async function checkRateLimit(ip: string) {
	const freqKey = `rl:freq:${ip}`
	const blockKey = `rl:block:${ip}`

	const isBlocked = await redis.get<number>(blockKey)

	if (isBlocked) {
		const ttl = await redis.ttl(blockKey)

		return { blocked: true, remainingMs: ttl * 1000 }
	}

	const requests = await redis.incr(freqKey)

	if (requests === 1) {
		await redis.expire(freqKey, 1)
	}

	if (requests > 5) {
		return { tooFrequent: true }
	}

	return { ok: true }
}

async function registerFail(ip: string) {
	const failKey = `rl:fails:${ip}`
	const blockKey = `rl:block:${ip}`

	const fails = await redis.incr(failKey)

	if (fails === 1) {
		await redis.expire(failKey, 60)
	}

	if (fails >= 10) {
		await redis.set(blockKey, 1, { ex: 600 })
		await redis.del(failKey)
	}
}

export async function GET(req: Request, ctx: { params: Promise<Params> | Params }) {
	const { authorId } = 'then' in ctx.params ? await ctx.params : ctx.params

	if (!authorId) {
		return NextResponse.json({ ok: false, error: 'MissingAuthorId' }, { status: 400 })
	}

	const ip = getClientIp(req)
	const rl = await checkRateLimit(ip)

	if (rl.blocked) {
		return NextResponse.json(
			{
				ok: false,
				error: 'TooManyAttempts',
				message: `Too many invalid requests. Try again in ${Math.ceil(
					(rl.remainingMs ?? 0) / 1000
				)} seconds.`,
			},
			{ status: 429 }
		)
	}

	if (rl.tooFrequent) {
		return NextResponse.json(
			{
				ok: false,
				error: 'TooFrequent',
				message: 'Too many requests. Please wait at least 1 second between requests.',
			},
			{ status: 429 }
		)
	}

	try {
		const initial = await loadAuthorConfigs(authorId)

		if (!initial) {
			await registerFail(ip)

			return NextResponse.json({
				user: null,
				presenceConfigs: [],
				statusConfigs: [],
			})
		}

		return NextResponse.json(initial)
	} catch (e: any) {
		await registerFail(ip)

		return NextResponse.json(
			{ ok: false, error: 'InternalError', message: e?.message || String(e) },
			{ status: 500 }
		)
	}
}
