'use client'

import { useEffect, useState } from 'react'

export function SuccessClient() {
	const [done, setDone] = useState(false)

	useEffect(() => {
		const params = new URLSearchParams(window.location.search)
		const callback = params.get('callback')

		if (!callback) return

		try {
			const url = new URL(callback)

			if (url.protocol === 'http:' && url.hostname === '127.0.0.1') {
				fetch(url.toString(), { mode: 'no-cors' })
					.then(() => setDone(true))
					.catch(() => setDone(true))
			}
		} catch {}
	}, [])

	return (
		<div className='flex min-h-screen flex-col items-center justify-center bg-bg'>
			<div className='flex w-full max-w-[300px] flex-col items-center gap-5 px-4'>
				<img src='/welcome.svg' alt='Void Presence' className='mb-1 h-7 w-auto' />

				<p className='text-[14px] font-medium tracking-[-0.01em] text-text-primary'>
					Signed in successfully
				</p>

				<p className='text-center text-[13px] leading-relaxed text-text-secondary'>
					{done
						? 'Your account is now linked to Void Presence. You can return to the app.'
						: 'Confirm the browser permission to complete sign in.'}
				</p>

				{done && (
					<p className='text-center text-[11px] leading-relaxed text-text-muted'>
						You can close this tab
					</p>
				)}
			</div>
		</div>
	)
}
