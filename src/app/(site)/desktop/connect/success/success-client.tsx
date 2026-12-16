'use client'

import { useEffect, useState } from 'react'

export function SuccessClient() {
	const [countdown, setCountdown] = useState(5)
	const [sent, setSent] = useState(false)

	useEffect(() => {
		const params = new URLSearchParams(window.location.search)
		const callback = params.get('callback')

		if (!callback) return

		try {
			const url = new URL(callback)

			if (url.protocol === 'http:' && url.hostname === '127.0.0.1') {
				fetch(url.toString(), { mode: 'no-cors' })
					.catch(() => {})
					.finally(() => setSent(true))
			}
		} catch {}
	}, [])

	useEffect(() => {
		if (!sent) return

		const iv = window.setInterval(() => {
			setCountdown(prev => {
				if (prev <= 1) {
					window.clearInterval(iv)
					window.close()

					return 0
				}

				return prev - 1
			})
		}, 1000)

		return () => window.clearInterval(iv)
	}, [sent])

	return (
		<div className='flex min-h-screen flex-col items-center justify-center bg-bg'>
			<div className='flex w-full max-w-[300px] flex-col items-center gap-5 px-4'>
				<img src='/welcome.svg' alt='Void Presence' className='mb-1 h-7 w-auto' />

				<p className='text-[14px] font-medium tracking-[-0.01em] text-text-primary'>
					Signed in successfully
				</p>

				<p className='text-center text-[13px] leading-relaxed text-text-secondary'>
					Your account is now linked to Void Presence. You can return to the app.
				</p>

				<div className='flex w-full flex-col gap-2'>
					<button
						type='button'
						onClick={() => window.close()}
						className='flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-bg-secondary text-[13px] font-medium text-text-secondary transition-colors hover:bg-bg-tertiary hover:text-text-primary'
					>
						Close this tab
					</button>
				</div>

				<p className='text-center text-[11px] leading-relaxed text-text-muted'>
					{sent ? `Closing automatically in ${countdown}s` : 'Finalizing connection…'}
				</p>
			</div>
		</div>
	)
}
