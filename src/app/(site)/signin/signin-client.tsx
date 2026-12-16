'use client'

import { getSession, signIn } from 'next-auth/react'
import { useEffect } from 'react'

type Provider = 'google' | 'discord' | 'steam' | 'github'

const DESKTOP_CONNECT_PATH = '/api/auth/desktop/connect'

function getRedirectTo(): string {
	const params = new URLSearchParams(window.location.search)

	if (params.getAll('callbackUrl').length !== 1) return '/profile'

	const callbackUrl = params.get('callbackUrl')

	if (!callbackUrl) return '/profile'

	try {
		const target = new URL(callbackUrl, window.location.origin)

		if (target.username || target.password || target.hash) return '/profile'

		const isSiteOrigin = target.origin === window.location.origin
		const isApiOrigin = target.origin === 'https://api.voidpresence.com'

		if (!isSiteOrigin && !isApiOrigin) return '/profile'

		const isDesktopConnectPath = [
			DESKTOP_CONNECT_PATH,
			'/auth/desktop',
			'/auth/desktop/connect',
			'/desktop/connect',
			'/api/desktop/connect',
			'/api/v1/desktop/connect',
		].includes(target.pathname)
		const isDesktopProfile =
			isSiteOrigin &&
			target.pathname === '/profile' &&
			target.searchParams.getAll('desktop').length === 1 &&
			target.searchParams.get('desktop') === 'connect'

		if (!isDesktopConnectPath && !isDesktopProfile) return '/profile'

		const keys = ['state', 'code_challenge', 'code_challenge_method']

		if (keys.some(key => target.searchParams.getAll(key).length !== 1)) return '/profile'

		const state = target.searchParams.get('state')
		const challenge = target.searchParams.get('code_challenge')
		const method = target.searchParams.get('code_challenge_method')

		if (!state || !/^[A-Za-z0-9_-]{43,128}$/.test(state)) return '/profile'

		if (!challenge || !/^[A-Za-z0-9_-]{43}$/.test(challenge)) return '/profile'

		if (method !== 'S256') return '/profile'

		const destination = new URL(DESKTOP_CONNECT_PATH, window.location.origin)

		destination.searchParams.set('state', state)
		destination.searchParams.set('code_challenge', challenge)
		destination.searchParams.set('code_challenge_method', 'S256')

		return `${destination.pathname}${destination.search}`
	} catch {
		return '/profile'
	}
}

const PROVIDERS: { id: Provider; label: string; icon: React.ReactNode }[] = [
	{
		id: 'google',
		label: 'Continue with Google',
		icon: (
			<svg width='16' height='16' viewBox='0 0 24 24' fill='currentColor'>
				<path
					d='M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z'
					fill='#4285F4'
				/>
				<path
					d='M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z'
					fill='#34A853'
				/>
				<path
					d='M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z'
					fill='#FBBC05'
				/>
				<path
					d='M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z'
					fill='#EA4335'
				/>
			</svg>
		),
	},
	{
		id: 'discord',
		label: 'Continue with Discord',
		icon: (
			<svg
				width='16'
				height='16'
				viewBox='0 0 24 24'
				fill='currentColor'
				className='text-[#5865F2]'
			>
				<path d='M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z' />
			</svg>
		),
	},
	{
		id: 'github',
		label: 'Continue with GitHub',
		icon: (
			<svg width='16' height='16' viewBox='0 0 24 24' fill='currentColor'>
				<path d='M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12' />
			</svg>
		),
	},
	{
		id: 'steam',
		label: 'Continue with Steam',
		icon: (
			<svg
				width='16'
				height='16'
				viewBox='0 0 24 24'
				fill='currentColor'
				className='text-text-secondary'
			>
				<path d='M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.006l2.861-4.142V8.91c0-2.495 2.028-4.524 4.524-4.524 2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0z' />
			</svg>
		),
	},
]

export function SignInPageClient() {
	useEffect(() => {
		let cancelled = false
		let redirecting = false
		const checkSession = async () => {
			try {
				const session = await getSession()

				if (cancelled || redirecting || !session?.user) return

				redirecting = true
				window.location.replace(getRedirectTo())
			} catch {}
		}

		void checkSession()
		const onFocus = () => void checkSession()
		const onVisibility = () => {
			if (document.visibilityState === 'visible') void checkSession()
		}

		window.addEventListener('focus', onFocus)
		document.addEventListener('visibilitychange', onVisibility)

		return () => {
			cancelled = true
			window.removeEventListener('focus', onFocus)
			document.removeEventListener('visibilitychange', onVisibility)
		}
	}, [])

	return (
		<div className='flex min-h-screen flex-col items-center justify-center bg-bg'>
			<div className='flex w-full max-w-[300px] flex-col items-center gap-5 px-4'>
				<img src='/welcome.svg' alt='Void Presence' className='mb-1 h-7 w-auto' />

				<p className='text-[14px] font-medium tracking-[-0.01em] text-text-primary'>
					Sign in to Void Presence
				</p>

				<div className='flex w-full flex-col gap-2'>
					{PROVIDERS.map(p => (
						<button
							key={p.id}
							type='button'
							onClick={() => void signIn(p.id, { redirectTo: getRedirectTo() })}
							className='flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-bg-secondary text-[13px] font-medium text-text-secondary transition-colors hover:bg-bg-tertiary hover:text-text-primary'
						>
							{p.icon}
							{p.label}
						</button>
					))}
				</div>

				<p className='text-center text-[11px] leading-relaxed text-text-muted'>
					By signing in you agree to our{' '}
					<a href='/privacy' className='text-text-tertiary underline-offset-2 hover:underline'>
						Privacy Policy
					</a>
					.
				</p>
			</div>
		</div>
	)
}
