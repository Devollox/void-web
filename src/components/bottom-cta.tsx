import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'

export default function BottomCta() {
	return (
		<section className='mx-auto w-full max-w-(--homepage-max-width) px-5 pt-24 sm:px-[var(--homepage-padding-inset)] sm:pt-32'>
			<div className='grid w-full grid-cols-1 overflow-hidden rounded-lg border-border lg:grid-cols-12'>
				<Link
					href='/presence'
					className='group flex min-h-[340px] flex-col justify-between bg-gray-94 p-8 transition-colors duration-200 hover:bg-text sm:min-h-[400px] sm:p-10 lg:col-span-5'
				>
					<p className='max-w-[300px] text-[22px] leading-[1.25] font-medium tracking-[-0.015em] text-text-dark sm:text-[26px]'>
						“Share your status presets with a single JSON link.”
					</p>

					<div className='flex items-center justify-between pt-12'>
						<div className='flex flex-col gap-0.5'>
							<span className='text-[13px] font-semibold text-text-dark'>Community Configs</span>
							<span className='text-xs text-gray-30'>Browse and import presets</span>
						</div>

						<ArrowUpRight className='size-4 text-gray-30 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-text-dark' />
					</div>
				</Link>

				<a
					href='https://github.com/Devollox/void-presence'
					target='_blank'
					rel='noreferrer'
					className='group flex min-h-[340px] flex-col justify-between bg-bg-tertiary p-8 transition-colors duration-200 hover:bg-bg-elevated sm:min-h-[400px] sm:p-10 lg:col-span-7'
				>
					<p className='max-w-[460px] text-[22px] leading-[1.25] font-medium tracking-[-0.015em] text-text-primary sm:text-[28px]'>
						“Open-source, local-first, and built for zero rate-limit drops.”
					</p>

					<div className='flex items-center justify-between pt-12'>
						<div className='flex items-center gap-3'>
							<div className='flex size-8 items-center justify-center rounded-lg border border-border-secondary bg-bg-elevated text-text-primary'>
								<svg
									width='16'
									height='16'
									viewBox='0 0 24 24'
									fill='currentColor'
									aria-hidden='true'
								>
									<path d='M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12' />
								</svg>
							</div>
							<div className='flex flex-col gap-0.5'>
								<span className='text-[13px] font-medium text-text-primary'>
									Void Presence on GitHub
								</span>
								<span className='text-xs text-text-tertiary'>
									MIT License · Inspect source & plugins
								</span>
							</div>
						</div>

						<ArrowUpRight className='size-4 text-text-tertiary transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-text-primary' />
					</div>
				</a>
			</div>
		</section>
	)
}
