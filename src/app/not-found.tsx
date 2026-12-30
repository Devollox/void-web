import Page from '@/components/page'
import type { Metadata } from 'next'

export const metadata: Metadata = {
	title: '404 — Page not found',
	description: 'The page you requested does not exist or is no longer available.',
}

export default function NotFound() {
	return (
		<Page>
			<div className='mx-auto flex w-full max-w-[var(--homepage-max-width)] flex-1 flex-col px-5 pt-28 pb-24 sm:px-[var(--homepage-padding-inset)] sm:pt-32'>
				<div className='flex flex-1 flex-col justify-center'>
					<p className='mb-4 font-mono text-[11px] font-semibold tracking-widest text-text-muted uppercase'>
						404
					</p>

					<h1 className='text-[32px] leading-[1.1] font-semibold tracking-[-0.015em] text-text-primary sm:text-[40px]'>
						Page not found
					</h1>

					<p className='mt-4 max-w-[480px] text-[15px] leading-relaxed text-text-secondary'>
						The page you requested does not exist or has been moved. Check the URL or head back
						home.
					</p>

					<div className='mt-8 flex items-center gap-3'>
						<a
							href='/'
							className='inline-flex h-9 items-center justify-center rounded-lg bg-[#e5e5e6] px-4 text-[13px] font-semibold text-[#09090a] transition-colors hover:bg-white'
						>
							Go home
						</a>
						<a
							href='/presence'
							className='inline-flex h-9 items-center justify-center rounded-lg border border-border bg-bg-secondary px-4 text-[13px] font-medium text-text-secondary transition-colors hover:bg-bg-tertiary hover:text-text-primary'
						>
							Browse presences
						</a>
					</div>
				</div>
			</div>
		</Page>
	)
}
