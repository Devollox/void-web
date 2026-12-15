import { ArrowRight, Cpu, Layers, Music, Sparkles, Terminal } from 'lucide-react'
import Link from 'next/link'

function IllustrationFadeMask() {
	return (
		<div className='pointer-events-none absolute inset-0'>
			<div
				className='absolute inset-0'
				style={{
					background: 'linear-gradient(to top, var(--bg) 0%, var(--bg) 22%, transparent 78%)',
				}}
			/>
			<div
				className='absolute inset-0'
				style={{
					background: 'linear-gradient(to left, var(--bg) 0%, var(--bg) 10%, transparent 68%)',
				}}
			/>
		</div>
	)
}

export default function Features() {
	return (
		<section className='mx-auto flex w-full max-w-[var(--homepage-max-width)] flex-col gap-12 pt-24 sm:pt-32'>
			<h2 className='px-5 text-[28px] leading-[1.08] font-semibold tracking-[-0.015em] text-pretty text-text-primary sm:px-[var(--homepage-padding-inset)] sm:text-[36px] md:text-[40px]'>
				The presence manager for
				<br className='hidden sm:block' /> customizing Discord activity
			</h2>

			<div className='grid w-full grid-cols-1 overflow-hidden rounded-lg border border-border md:grid-cols-3'>
				<Link
					href='/plugins'
					className='group relative flex h-[400px] flex-col justify-between overflow-hidden border-b border-border bg-bg md:border-r md:border-b-0'
				>
					<div className='relative flex-1 overflow-hidden p-8'>
						<div className='grid grid-cols-3 gap-3 pt-4'>
							<div className='flex aspect-square items-center justify-center rounded-xl border border-border bg-bg-secondary/60 text-text-muted'>
								<Terminal className='size-4' />
							</div>
							<div className='flex aspect-square items-center justify-center rounded-xl border border-border bg-bg-secondary/60 text-text-muted'>
								<Layers className='size-4' />
							</div>
							<div className='flex aspect-square items-center justify-center rounded-xl border border-border bg-bg-secondary/60 text-text-muted'>
								<Music className='size-4' />
							</div>
							<div className='flex aspect-square items-center justify-center rounded-xl border border-border bg-bg-secondary/60 text-text-muted'>
								<Cpu className='size-4' />
							</div>
							<div className='flex aspect-square items-center justify-center rounded-xl border border-border-secondary bg-bg-elevated text-text-primary shadow-[0_0_30px_rgba(255,255,255,0.06)]'>
								<Sparkles className='size-5' />
							</div>
							<div className='flex aspect-square items-center justify-center rounded-xl border border-border bg-bg-secondary/60 text-text-muted'>
								<span className='font-mono text-xs'>.js</span>
							</div>
						</div>

						<IllustrationFadeMask />
					</div>

					<div className='relative z-10 flex items-end justify-between gap-6 p-8 pt-0'>
						<p className='text-[14px] leading-snug text-text-secondary'>
							<span className='font-medium text-text-primary'>Plugins.</span> Hot-load JS extensions
							for hardware stats and SMTC media.
						</p>
						<span className='flex size-8 shrink-0 items-center justify-center rounded-full border border-border-secondary bg-bg-tertiary text-text transition-colors select-none group-hover:bg-bg-elevated group-active:scale-[0.98]'>
							<ArrowRight className='size-3.5' />
						</span>
					</div>
				</Link>

				<Link
					href='/configs'
					className='group relative flex h-[400px] flex-col justify-between overflow-hidden border-b border-border bg-bg md:border-r md:border-b-0'
				>
					<div className='relative flex-1 overflow-hidden p-8'>
						<div className='relative pt-4'>
							<div className='absolute top-2 right-3 left-3 h-24 rounded-xl border border-border bg-bg-secondary/40' />
							<div className='relative flex flex-col gap-3 rounded-xl border border-border bg-bg-secondary/80 p-4'>
								<div className='flex items-center justify-between'>
									<span className='font-mono text-xs font-medium text-text-primary'>
										cosmic-profile.json
									</span>
									<span className='font-mono text-[11px] text-text-tertiary'>30s</span>
								</div>
								<div className='flex flex-col gap-1.5 font-mono text-[11px]'>
									<div className='rounded-md bg-bg px-2.5 py-1.5 text-text-secondary'>
										8 status cycles · 8 image pairs
									</div>
									<div className='rounded-md bg-bg/60 px-2.5 py-1.5 text-text-tertiary'>
										2 custom button links
									</div>
								</div>
							</div>
						</div>

						<IllustrationFadeMask />
					</div>

					<div className='relative z-10 flex items-end justify-between gap-6 p-8 pt-0'>
						<p className='text-[14px] leading-snug text-text-secondary'>
							<span className='font-medium text-text-primary'>Profiles & Cycles.</span> Rotate
							texts, artwork, and buttons on safe intervals.
						</p>
						<span className='flex size-8 shrink-0 items-center justify-center rounded-full border border-border-secondary bg-bg-tertiary text-text transition-colors select-none group-hover:bg-bg-elevated group-active:scale-[0.98]'>
							<ArrowRight className='size-3.5' />
						</span>
					</div>
				</Link>

				<Link
					href='/docs'
					className='group relative flex h-[400px] flex-col justify-between overflow-hidden bg-bg'
				>
					<div className='relative flex-1 overflow-hidden p-8'>
						<div className='flex flex-col gap-2.5 pt-4 text-[13px]'>
							<div className='flex items-center gap-2 font-medium text-text-secondary'>
								<span className='size-2 rounded-full bg-text-tertiary' />
								<span>Presence Runtime</span>
							</div>

							<div className='ml-1 flex flex-col gap-2.5 pl-4'>
								<div className='flex items-center gap-2 text-text-secondary'>
									<svg
										width='14'
										height='14'
										viewBox='0 0 16 16'
										fill='none'
										className='shrink-0 text-border-secondary'
									>
										<path
											d='M4 0.5V4.5C4 6.7 5.8 8.5 8 8.5H15'
											stroke='currentColor'
											strokeWidth='1.2'
											strokeLinecap='round'
										/>
									</svg>
									<span className='font-medium'>Active Plugins</span>
								</div>

								<div className='ml-3 flex flex-col gap-2 font-mono text-xs'>
									<div className='flex items-center gap-2'>
										<span className='size-2.5 rounded-full border border-border-secondary' />
										<span className='text-text-tertiary'>P-70</span>
										<span className='text-text-secondary'>smtc-media</span>
									</div>
									<div className='flex items-center gap-2'>
										<span className='size-2.5 rounded-full bg-yellow' />
										<span className='text-text-tertiary'>P-50</span>
										<span className='text-text-primary'>hardware-stats</span>
									</div>
									<div className='flex items-center gap-2'>
										<span className='size-2.5 rounded-full bg-green' />
										<span className='text-text-tertiary'>P-00</span>
										<span className='text-text-secondary'>default-cycles</span>
									</div>
								</div>

								<div className='flex items-center gap-2 pt-0.5 text-text-tertiary'>
									<svg
										width='14'
										height='14'
										viewBox='0 0 16 16'
										fill='none'
										className='shrink-0 text-border-secondary'
									>
										<path
											d='M4 0.5V4.5C4 6.7 5.8 8.5 8 8.5H15'
											stroke='currentColor'
											strokeWidth='1.2'
											strokeLinecap='round'
										/>
									</svg>
									<span>Fallback Idle</span>
								</div>
							</div>
						</div>

						<IllustrationFadeMask />
					</div>

					<div className='relative z-10 flex items-end justify-between gap-6 p-8 pt-0'>
						<p className='text-[14px] leading-snug text-text-secondary'>
							<span className='font-medium text-text-primary'>Smart Priorities.</span> Automatic
							fallback between music, hardware, and idle.
						</p>
						<span className='flex size-8 shrink-0 items-center justify-center rounded-full border border-border-secondary bg-bg-tertiary text-text transition-colors select-none group-hover:bg-bg-elevated group-active:scale-[0.98]'>
							<ArrowRight className='size-3.5' />
						</span>
					</div>
				</Link>
			</div>
		</section>
	)
}
