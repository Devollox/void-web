'use client'

import { useEffect, useRef, useState } from 'react'

type Props = {
	authorID: number | string
	name?: string | null
	provider?: string | null
	avatar?: string | null
}

type ConnectionParams = {
	state: string
	code_challenge: string
	code_challenge_method: 'S256'
}

type PendingAttempt = {
	id: string
	deadline: number
}

function getInitials(value: string): string {
	const words = value
		.replace(/[^\p{L}\p{N}\s]/gu, '')
		.trim()
		.split(/\s+/)
		.filter(Boolean)

	if (!words.length) return 'VP'

	if (words.length === 1) {
		return Array.from(words[0]!).slice(0, 2).join('').toUpperCase()
	}

	return `${Array.from(words[0]!)[0] ?? ''}${Array.from(words[1]!)[0] ?? ''}`.toUpperCase()
}

function getAvatarUrl(value?: string | null): string {
	if (!value) return ''

	try {
		const url = new URL(value)

		if (url.protocol !== 'https:') return ''

		if (url.hostname !== 'cdn.discordapp.com') return ''

		if (url.username || url.password || url.port) return ''

		return url.href
	} catch {
		return ''
	}
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function readConnectionParams(params: URLSearchParams): ConnectionParams | null {
	const keys = ['state', 'code_challenge', 'code_challenge_method']

	if (keys.some(key => params.getAll(key).length !== 1)) return null

	if (params.getAll('desktop').length !== 1) return null

	const state = params.get('state')
	const challenge = params.get('code_challenge')
	const method = params.get('code_challenge_method')

	if (!state || !/^[A-Za-z0-9_-]{43,128}$/.test(state)) return null

	if (!challenge || !/^[A-Za-z0-9_-]{43}$/.test(challenge)) return null

	if (method !== 'S256') return null

	return { state, code_challenge: challenge, code_challenge_method: 'S256' }
}

function validateDeepLink(value: unknown, expectedState: string): string | null {
	if (typeof value !== 'string') return null

	try {
		const url = new URL(value)

		if (url.protocol !== 'voidpresence:') return null

		if (url.hostname !== 'auth') return null

		if (url.username || url.password || url.port || url.hash) return null

		if (url.pathname !== '' && url.pathname !== '/') return null

		const allowedKeys = new Set(['ticket', 'state'])

		for (const key of url.searchParams.keys()) {
			if (!allowedKeys.has(key)) return null
		}

		if (url.searchParams.getAll('ticket').length !== 1) return null

		if (url.searchParams.getAll('state').length !== 1) return null

		if (url.searchParams.get('state') !== expectedState) return null

		const ticket = url.searchParams.get('ticket')

		if (!ticket || !/^[A-Za-z0-9_-]{43}$/.test(ticket)) return null

		return url.toString()
	} catch {
		return null
	}
}

export default function DesktopConnect({ authorID, name, provider, avatar }: Props) {
	const [isConnectPage] = useState<boolean>(() => {
		if (typeof window === 'undefined') return false

		return new URLSearchParams(window.location.search).get('desktop') === 'connect'
	})
	const [connection] = useState<ConnectionParams | null>(() => {
		if (typeof window === 'undefined') return null

		const params = new URLSearchParams(window.location.search)

		return params.get('desktop') === 'connect' ? readConnectionParams(params) : null
	})
	const [loading, setLoading] = useState(false)
	const [attempted, setAttempted] = useState(false)
	const [avatarFailed, setAvatarFailed] = useState(false)
	const [error, setError] = useState<string>(() => {
		if (typeof window === 'undefined') return ''

		const params = new URLSearchParams(window.location.search)
		const isConnect = params.get('desktop') === 'connect'

		return isConnect && !readConnectionParams(params)
			? 'This connection link is invalid. Start login again from the desktop app.'
			: ''
	})
	const [deepLink, setDeepLink] = useState('')
	const [expiresAt, setExpiresAt] = useState(0)
	const [attempt, setAttempt] = useState<PendingAttempt | null>(null)
	const [connected, setConnected] = useState(false)
	const [countdown, setCountdown] = useState(5)

	const preparingRef = useRef(false)
	const prepareControllerRef = useRef<AbortController | null>(null)

	const displayName = name?.trim() || 'Void Presence'
	const avatarUrl = getAvatarUrl(avatar)
	const authorId = String(authorID ?? '').trim()
	const providerName =
		provider?.toLowerCase() === 'discord' ? 'Discord' : provider?.trim() || 'Connected profile'

	useEffect(() => {
		return () => {
			prepareControllerRef.current?.abort()
		}
	}, [])

	useEffect(() => {
		if (!deepLink || !expiresAt) return

		const timer = window.setTimeout(
			() => {
				setDeepLink('')
				setExpiresAt(0)
			},
			Math.max(0, expiresAt - Date.now())
		)

		return () => window.clearTimeout(timer)
	}, [deepLink, expiresAt])

	useEffect(() => {
		if (!attempt || connected) return

		let stopped = false
		let timer: number | undefined
		let activeController: AbortController | null = null

		const finishWithError = (message: string) => {
			if (stopped) return

			setAttempt(null)
			setDeepLink('')
			setExpiresAt(0)
			setError(message)
		}

		const poll = async (): Promise<void> => {
			if (stopped) return

			const remaining = attempt.deadline - Date.now()

			if (remaining <= 0) {
				finishWithError(
					'The connection could not be confirmed in time. Start login again from the desktop app.'
				)

				return
			}

			const controller = new AbortController()

			activeController = controller
			const requestTimeout = window.setTimeout(() => controller.abort(), Math.min(5000, remaining))

			try {
				const response = await fetch('/api/auth/desktop/status', {
					method: 'POST',
					credentials: 'same-origin',
					cache: 'no-store',
					headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
					body: JSON.stringify({ attemptId: attempt.id }),
					signal: controller.signal,
				})

				if (stopped) return

				if (response.status === 401 || response.status === 403) {
					finishWithError(
						'Your connection session is no longer available. Start login again from the desktop app.'
					)

					return
				}

				if (response.status === 404 || response.status === 410) {
					finishWithError(
						'The connection attempt is unavailable or expired. Start login again from the desktop app.'
					)

					return
				}

				if (response.ok) {
					const result: unknown = await response.json()

					if (stopped) return

					if (!isRecord(result)) {
						finishWithError('The server returned an invalid connection status.')

						return
					}

					switch (result.status) {
						case 'exchanged':
							setConnected(true)
							setAttempt(null)
							setDeepLink('')
							setExpiresAt(0)
							setError('')

							return
						case 'expired':
							finishWithError(
								'The connection attempt expired. Start login again from the desktop app.'
							)

							return
						case 'failed':
							finishWithError('The connection failed. Start login again from the desktop app.')

							return
						case 'pending':
							break
						default:
							finishWithError('The server returned an invalid connection status.')

							return
					}
				} else if (response.status !== 429 && response.status < 500) {
					finishWithError('Could not check the connection status.')

					return
				}
			} catch {
			} finally {
				window.clearTimeout(requestTimeout)

				if (activeController === controller) activeController = null
			}

			if (!stopped) {
				timer = window.setTimeout(() => {
					void poll()
				}, 1500)
			}
		}

		void poll()

		return () => {
			stopped = true

			if (timer !== undefined) window.clearTimeout(timer)

			activeController?.abort()
		}
	}, [attempt, connected])

	useEffect(() => {
		if (!connected) return

		const interval = window.setInterval(() => {
			setCountdown(prev => {
				if (prev <= 1) {
					window.clearInterval(interval)
					window.close()

					return 0
				}

				return prev - 1
			})
		}, 1000)

		return () => window.clearInterval(interval)
	}, [connected])

	const prepareConnection = async (): Promise<void> => {
		if (preparingRef.current || attempt || connected || !connection || !authorId) return

		preparingRef.current = true
		setLoading(true)
		setError('')
		setDeepLink('')
		setExpiresAt(0)

		const controller = new AbortController()

		prepareControllerRef.current = controller
		const timeout = window.setTimeout(() => controller.abort(), 15000)

		try {
			const response = await fetch('/api/auth/desktop/ticket', {
				method: 'POST',
				credentials: 'same-origin',
				cache: 'no-store',
				headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
				body: JSON.stringify(connection),
				signal: controller.signal,
			})

			if (!response.ok) {
				if (response.status === 401)
					throw new Error('Your website session expired. Start login again from the desktop app.')

				if (response.status === 403)
					throw new Error(
						'The connection request was rejected. Start login again from the desktop app.'
					)

				throw new Error('Could not create a connection link. Please try again.')
			}

			const payload: unknown = await response.json()

			if (!isRecord(payload)) throw new Error('The server returned an invalid response.')

			const link = validateDeepLink(payload.deepLink, connection.state)

			if (!link) throw new Error('The server returned an invalid connection link.')

			if (
				typeof payload.expiresIn !== 'number' ||
				!Number.isFinite(payload.expiresIn) ||
				payload.expiresIn <= 0 ||
				payload.expiresIn > 60
			)
				throw new Error('The server returned an invalid connection lifetime.')

			if (typeof payload.attemptId !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(payload.attemptId))
				throw new Error('The server returned an invalid connection attempt.')

			if (controller.signal.aborted) return

			const deadline = Date.now() + payload.expiresIn * 1000

			setDeepLink(link)
			setExpiresAt(deadline)
			setAttempted(true)
			setAttempt({ id: payload.attemptId, deadline: deadline + 10000 })

			window.location.assign(link)
		} catch (caught) {
			if (prepareControllerRef.current !== controller) return

			setAttempt(null)
			setDeepLink('')
			setExpiresAt(0)
			setError(
				caught instanceof Error && caught.name === 'AbortError'
					? 'The connection request was interrupted or took too long. Please try again.'
					: caught instanceof Error
						? caught.message
						: 'Could not connect to the desktop app.'
			)
		} finally {
			window.clearTimeout(timeout)

			if (prepareControllerRef.current === controller) {
				prepareControllerRef.current = null
				preparingRef.current = false
				setLoading(false)
			}
		}
	}

	if (!isConnectPage) return null

	return (
		<div className='flex min-h-screen flex-col items-center justify-center bg-bg px-5 py-8'>
			<main
				className='flex w-full max-w-[300px] flex-col gap-5'
				aria-labelledby='desktop-connect-title'
			>
				<img src='/welcome.svg' alt='Void Presence' className='mb-1 h-7 w-auto self-center' />

				<p className='text-center text-[14px] font-medium tracking-[-0.01em] text-text-primary'>
					{connected ? 'Signed in successfully' : 'Connect to the desktop app'}
				</p>

				{!connected && (
					<div className='flex items-center gap-3 rounded-lg border border-border bg-bg-secondary px-4 py-3'>
						<div className='grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-bg-elevated text-[13px] font-semibold text-text-secondary'>
							{avatarUrl && !avatarFailed ? (
								<img
									key={avatarUrl}
									src={avatarUrl}
									alt=''
									referrerPolicy='no-referrer'
									className='size-full object-cover'
									onError={() => setAvatarFailed(true)}
								/>
							) : (
								<span>{getInitials(displayName)}</span>
							)}
						</div>
						<div className='flex min-w-0 flex-col gap-0.5'>
							<span className='truncate text-[13px] font-medium text-text-primary'>
								{displayName}
							</span>
							<span className='text-[12px] text-text-muted'>{providerName}</span>
						</div>
					</div>
				)}
				<div className='flex w-full flex-col gap-2'>
					{connected ? (
						<button
							type='button'
							onClick={() => window.close()}
							className='flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-bg-secondary text-[13px] font-medium text-text-secondary transition-colors hover:bg-bg-tertiary hover:text-text-primary'
						>
							Close this tab
						</button>
					) : authorId && connection ? (
						deepLink ? (
							<a
								href={deepLink}
								className='flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-bg-secondary text-[13px] font-medium text-text-secondary transition-colors hover:bg-bg-tertiary hover:text-text-primary'
								onClick={event => {
									if (Date.now() >= expiresAt) {
										event.preventDefault()
										setDeepLink('')
										setExpiresAt(0)

										return
									}

									setAttempted(true)
								}}
							>
								Open Void Presence again
							</a>
						) : (
							<button
								type='button'
								disabled={loading || Boolean(attempt)}
								aria-busy={loading || Boolean(attempt)}
								onClick={() => {
									void prepareConnection()
								}}
								className='flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-bg-secondary text-[13px] font-medium text-text-secondary transition-colors hover:bg-bg-tertiary hover:text-text-primary disabled:pointer-events-none disabled:opacity-50'
							>
								{loading ? 'Preparing…' : attempt ? 'Waiting for the app…' : 'Open Void Presence'}
								{!loading && !attempt && (
									<svg
										width='13'
										height='13'
										viewBox='0 0 24 24'
										fill='none'
										stroke='currentColor'
										strokeWidth='1.5'
										strokeLinecap='round'
										strokeLinejoin='round'
										aria-hidden='true'
									>
										<path d='M15 3h6v6M10 14 21 3' />
										<path d='M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5' />
									</svg>
								)}
							</button>
						)
					) : !authorId ? (
						<p className='text-center text-[12px] text-[var(--color-red)]' role='alert'>
							Your author ID is not available. Return to your profile and try again.
						</p>
					) : null}
				</div>
				{error && (
					<p
						className='text-center text-[12px] leading-relaxed text-[var(--color-red)]'
						role='alert'
					>
						{error}
					</p>
				)}

				{connected ? (
					<p className='text-center text-[11px] leading-relaxed text-text-muted'>
						Closing automatically in {countdown}s
					</p>
				) : (
					<p
						className='text-center text-[11px] leading-relaxed text-text-muted'
						role='status'
						aria-live='polite'
					>
						{attempt
							? 'Waiting for Void Presence to confirm the connection. Allow your browser to open the app.'
							: attempted
								? 'If the connection was not completed, start login again from the desktop app.'
								: 'Your browser may ask for permission to open Void Presence.'}
					</p>
				)}
				{!connected && (
					<div className='flex justify-between border-t border-border pt-4'>
						<a
							href='/download'
							className='text-[11px] text-text-muted transition-colors hover:text-text-secondary'
						>
							Download the app
						</a>
						<a
							href='/profile'
							className='text-[11px] text-text-muted transition-colors hover:text-text-secondary'
						>
							Back to profile
						</a>
					</div>
				)}
			</main>
		</div>
	)
}
