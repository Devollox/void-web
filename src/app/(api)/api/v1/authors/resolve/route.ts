import { resolveAuthorByUsername } from '@/services/authors'
import { NextResponse } from 'next/server'

type Body = {
	username?: string
	tag?: string
}

export async function GET(req: Request) {
	const { searchParams } = new URL(req.url)
	const username = searchParams.get('username') || ''
	const tag = searchParams.get('tag') || ''

	try {
		const result = await resolveAuthorByUsername(username, tag)

		if (!result) {
			return NextResponse.json({ ok: false, error: 'NotFound' }, { status: 404 })
		}

		return NextResponse.json(result)
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err)

		return NextResponse.json({ ok: false, error: 'InternalError', message }, { status: 500 })
	}
}

export async function POST(req: Request) {
	try {
		const body = (await req.json()) as Body
		const username = body?.username || ''
		const tag = body?.tag || ''

		const result = await resolveAuthorByUsername(username, tag)

		if (!result) {
			return NextResponse.json({ ok: false, error: 'NotFound' }, { status: 404 })
		}

		return NextResponse.json(result)
	} catch {
		return NextResponse.json({ ok: false, error: 'InvalidJSON' }, { status: 400 })
	}
}
