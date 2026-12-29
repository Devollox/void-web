import { auth } from '@/app/(api)/api/v1/auth/[...nextauth]/route'
import { redis } from '@/services/redis'
import { type NextRequest, NextResponse } from 'next/server'
import { createHash, randomBytes } from 'node:crypto'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const DESKTOP_ATTEMPT_TTL = 600
const COOKIE_NAME = 'desktop_redirect_uri'
const COOKIE_MAX_AGE = 300
const MAIN_ORIGIN =
	process.env.NODE_ENV === 'production' ? 'https://voidpresence.com' : 'http://localhost:3000'
const COOKIE_DOMAIN = process.env.AUTH_COOKIE_DOMAIN?.trim() || undefined

function isState(value: unknown): value is string {
	return typeof value === 'string' && /^[A-Za-z0-9_-]{43,128}$/.test(value)
}

function isChallenge(value: unknown): value is string {
	return typeof value === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value)
}

function readLoopbackRedirect(value: string | null): string | null {
	if (!value) return null

	try {
		const url = new URL(value)

		if (url.protocol !== 'http:') return null

		if (url.hostname !== '127.0.0.1') return null

		if (url.username || url.password) return null

		if (url.pathname !== '/callback') return null

		if (url.search || url.hash) return null

		const port = Number(url.port)

		if (!Number.isInteger(port) || port < 1024 || port > 65535) return null

		return url.href
	} catch {
		return null
	}
}

export async function GET(request: NextRequest) {
	const params = request.nextUrl.searchParams

	const state = params.get('state')
	const codeChallenge = params.get('code_challenge')
	const codeChallengeMethod = params.get('code_challenge_method')
	const redirectUri = params.get('redirect_uri')

	if (
		!state ||
		!isState(state) ||
		!codeChallenge ||
		!isChallenge(codeChallenge) ||
		codeChallengeMethod !== 'S256'
	) {
		return NextResponse.redirect(
			new URL('/desktop/connect/error?code=invalid_request', MAIN_ORIGIN)
		)
	}

	// Если redirect_uri пришёл — валидируем и ставим cookie
	// Если нет — читаем из cookie (вернулись после sign in)
	let validatedRedirectUri: string | null = null

	if (redirectUri) {
		validatedRedirectUri = readLoopbackRedirect(redirectUri)

		if (!validatedRedirectUri) {
			return NextResponse.redirect(
				new URL('/desktop/connect/error?code=invalid_request', MAIN_ORIGIN)
			)
		}
	} else {
		validatedRedirectUri = readLoopbackRedirect(request.cookies.get(COOKIE_NAME)?.value ?? null)

		if (!validatedRedirectUri) {
			return NextResponse.redirect(
				new URL('/desktop/connect/error?code=invalid_request', MAIN_ORIGIN)
			)
		}
	}

	const session = await auth()

	if (!session?.user) {
		const callbackUrl = new URL('/api/v1/auth/desktop/connect', MAIN_ORIGIN)

		callbackUrl.searchParams.set('state', state)
		callbackUrl.searchParams.set('code_challenge', codeChallenge)
		callbackUrl.searchParams.set('code_challenge_method', 'S256')

		const signInUrl = new URL('/api/v1/auth/signin', MAIN_ORIGIN)

		signInUrl.searchParams.set('callbackUrl', callbackUrl.pathname + callbackUrl.search)

		const response = NextResponse.redirect(signInUrl)

		response.cookies.set(COOKIE_NAME, validatedRedirectUri, {
			httpOnly: true,
			sameSite: 'lax',
			path: '/api/v1/auth/desktop/connect',
			maxAge: COOKIE_MAX_AGE,
			...(COOKIE_DOMAIN ? { domain: COOKIE_DOMAIN } : {}),
		})

		return response
	}

	return handleAuthorized(state, codeChallenge, validatedRedirectUri)
}

async function handleAuthorized(
	state: string,
	codeChallenge: string,
	redirectUri: string
): Promise<NextResponse> {
	const session = await auth()

	if (!session?.user) {
		return NextResponse.redirect(
			new URL('/desktop/connect/error?code=unauthorized', MAIN_ORIGIN)
		)
	}

	const authorId = String(session.user.id ?? '').trim()

	if (!authorId) {
		return NextResponse.redirect(
			new URL('/desktop/connect/error?code=unauthorized', MAIN_ORIGIN)
		)
	}

	const profile = {
		authorId,
		authorName: String(session.user.name ?? '').trim(),
		provider: 'discord',
		avatar: String(session.user.image ?? '').trim(),
	}

	const ticket = randomBytes(32).toString('base64url')
	const ticketHash = createHash('sha256').update(ticket).digest('hex')

	const attempt = {
		version: 1,
		purpose: 'desktop-connect',
		authorId,
		state,
		codeChallenge,
		redirectUri,
		status: 'pending',
		profile,
		expiresAt: Date.now() + DESKTOP_ATTEMPT_TTL * 1000,
	}

	await redis.set(`desktop:connect:ticket:${ticketHash}`, JSON.stringify(attempt), {
		ex: DESKTOP_ATTEMPT_TTL,
	})

	const callbackUrl = new URL(redirectUri)

	callbackUrl.searchParams.set('ticket', ticket)
	callbackUrl.searchParams.set('state', state)

	const successUrl = new URL('/desktop/connect/success', MAIN_ORIGIN)

	successUrl.searchParams.set('callback', callbackUrl.toString())

	const response = NextResponse.redirect(successUrl)

	// Чистим cookie
	response.cookies.set(COOKIE_NAME, '', {
		httpOnly: true,
		sameSite: 'lax',
		path: '/api/v1/auth/desktop/connect',
		maxAge: 0,
		...(COOKIE_DOMAIN ? { domain: COOKIE_DOMAIN } : {}),
	})

	return response
}
