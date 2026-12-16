import Page from '@/components/page'
import { PageHero } from '@/components/ui/page-hero'
import { getLatestRelease } from '@/lib/releases-application'
import type { Metadata } from 'next'
import { Suspense } from 'react'
import DownloadButtons from './download-buttons'

export const metadata: Metadata = {
	title: 'Download',
	description:
		'Download Void Presence for Windows and keep your Discord Rich Presence always in sync.',
	openGraph: {
		title: 'Void Presence - Download',
		description: 'Get the latest Void Presence build and customize your Discord Rich Presence.',
		url: '/download',
	},
	alternates: { canonical: '/download' },
}

function WindowsIcon() {
	return (
		<svg width='16' height='16' viewBox='0 0 16 16' fill='currentColor'>
			<path d='M0 2.3L6.5 1.4V7.5H0V2.3ZM7.3 1.3L16 0V7.5H7.3V1.3ZM0 8.5H6.5V14.6L0 13.7V8.5ZM7.3 8.5H16V16L7.3 14.7V8.5Z' />
		</svg>
	)
}

function AppleIcon() {
	return (
		<svg width='16' height='16' viewBox='0 0 24 24' fill='currentColor'>
			<path d='M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z' />
		</svg>
	)
}

function LinuxIcon() {
	return (
		<svg width='16' height='16' viewBox='0 0 24 24' fill='currentColor'>
			<path d='M12.504 0c-.155 0-.315.008-.48.021-4.226.333-3.105 4.807-3.17 6.298-.076 1.092-.3 1.953-1.05 3.02-.885 1.051-2.127 2.75-2.716 4.521-.278.832-.41 1.684-.287 2.489a.424.424 0 00-.11.135c-.26.268-.45.6-.663.839-.199.199-.485.267-.797.4-.313.136-.658.269-.864.68-.09.189-.136.394-.132.602 0 .199.027.4.055.536.058.399.116.728.04.97-.249.68-.28 1.145-.106 1.484.174.334.535.47.94.601.81.2 1.91.135 2.774.6.926.466 1.866.67 2.616.47.526-.116.97-.464 1.208-.946.587-.003 1.23-.269 2.26-.334.699-.058 1.574.267 2.577.2.025.134.063.198.114.333l.003.003c.359.95.962 1.468 1.69 1.818.727.35 1.572.479 2.402.479h.009c.48 0 .962-.057 1.432-.176.498-.127.925-.35 1.29-.65.368-.3.66-.677.878-1.12.436-.888.943-1.046 1.386-1.877.223-.413.4-.944.195-1.467-.19-.49-.57-.858-1.004-1.038a1.7 1.7 0 00-.673-.15c-.64 0-1.3.396-1.75.928z' />
		</svg>
	)
}

async function DownloadContent() {
	const { release, error } = await getLatestRelease()

	return (
		<div className='mx-auto w-full max-w-[var(--homepage-max-width)] px-5 pb-24 sm:px-[var(--homepage-padding-inset)]'>
			<div className='relative mb-16 overflow-hidden rounded-lg border border-border bg-bg-secondary'>
				<div className='flex items-center justify-center gap-6 overflow-hidden py-14'>
					{[-2, -1].map(i => (
						<div
							key={i}
							className='hidden shrink-0 rounded-lg border border-border bg-bg-elevated sm:block'
							style={{
								width: 72,
								height: 72,
								opacity: Math.abs(i) === 2 ? 0.15 : 0.35,
								transform: `scale(${Math.abs(i) === 2 ? 0.78 : 0.9})`,
							}}
						/>
					))}

					<div className='relative shrink-0'>
						<div className='size-[96px] overflow-hidden rounded-lg border border-border bg-bg shadow-2xl'>
							<img
								src='/welcome.svg'
								alt='Void Presence'
								className='size-full object-contain p-3'
							/>
						</div>
						{release && (
							<div className='absolute -bottom-3 left-1/2 -translate-x-1/2 rounded-lg border border-border bg-bg px-2.5 py-0.5 font-mono text-[10px] whitespace-nowrap text-text-muted'>
								{release.version}
							</div>
						)}
					</div>

					{[1, 2].map(i => (
						<div
							key={i}
							className='hidden shrink-0 rounded-lg border border-border bg-bg-elevated sm:block'
							style={{
								width: 72,
								height: 72,
								opacity: i === 2 ? 0.15 : 0.35,
								transform: `scale(${i === 2 ? 0.78 : 0.9})`,
							}}
						/>
					))}
				</div>
			</div>

			<div className=''>
				<div className='overflow-hidden'>
					<div className='grid grid-cols-1 divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0'>
						<div className='flex flex-col gap-8 p-8'>
							<div className='flex flex-col gap-3'>
								<div className='text-text-muted'>
									<AppleIcon />
								</div>
								<div className='text-[15px] font-semibold text-text-primary'>macOS</div>
							</div>
							<div className='mt-auto'>
								<DownloadButtons assets={release?.assets} platform='macos' />
							</div>
						</div>

						<div className='flex flex-col gap-8 p-8'>
							<div className='flex flex-col gap-3'>
								<div className='text-text-muted'>
									<WindowsIcon />
								</div>
								<div className='text-[15px] font-semibold text-text-primary'>Windows</div>
							</div>
							<div className='mt-auto'>
								{error ? (
									<span className='text-[13px] text-[var(--color-red)]'>{error}</span>
								) : (
									<DownloadButtons assets={release?.assets} platform='windows' />
								)}
							</div>
						</div>

						<div className='flex flex-col gap-8 p-8'>
							<div className='flex flex-col gap-3'>
								<div className='text-text-muted'>
									<LinuxIcon />
								</div>
								<div className='text-[15px] font-semibold text-text-primary'>Linux</div>
							</div>
							<div className='mt-auto'>
								<DownloadButtons assets={release?.assets} platform='linux' />
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	)
}

function DownloadSkeleton() {
	return (
		<div className='mx-auto w-full max-w-[var(--homepage-max-width)] px-5 pb-24 sm:px-[var(--homepage-padding-inset)]'>
			<div className='-mx-5 mb-16 h-44 w-auto animate-pulse rounded-lg bg-bg-tertiary sm:-mx-[var(--homepage-padding-inset)]' />
			<div className='h-48 w-full animate-pulse rounded-lg bg-bg-tertiary' />
		</div>
	)
}

export default function DownloadPage() {
	return (
		<Page>
			<PageHero
				title='Download Void Presence'
				description='Get the desktop client and keep your Discord Rich Presence always in sync.'
			/>
			<Suspense fallback={<DownloadSkeleton />}>
				<DownloadContent />
			</Suspense>
		</Page>
	)
}
