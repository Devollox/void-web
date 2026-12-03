'use client'

import { useState, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '@lib/cn'
import { ArrowRight } from 'lucide-react'

const cols = [
	[
		{ href: '/presence', label: 'Presence', description: 'Community Rich Presence profiles' },
	],
	[
		{ href: '/statuses', label: 'Statuses', description: 'Custom Discord status presets'    },
	],
	[
		{ href: '/plugins',  label: 'Plugins',  description: 'Extend Void in one click'         },
	],
]

export function ConfigsDropdown() {
	const [open, setOpen] = useState(false)
	const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

	const handleEnter = () => {
		if (closeTimer.current) clearTimeout(closeTimer.current)
		setOpen(true)
	}

	const handleLeave = () => {
		closeTimer.current = setTimeout(() => setOpen(false), 80)
	}

	return (
		<div className='relative' onMouseEnter={handleEnter} onMouseLeave={handleLeave}>
			<button
				type='button'
				className={cn(
					'flex h-8 items-center rounded-lg px-3 text-[13px] transition-colors duration-100',
					open
						? 'bg-[rgba(255,255,255,0.08)] text-gray-94'
						: 'text-text-secondary hover:bg-[rgba(255,255,255,0.08)] hover:text-gray-94',
				)}
			>
				Configs
			</button>

			<AnimatePresence>
				{open && (
					<motion.div
						initial={{ opacity: 0, scale: 0.98, y: -4 }}
						animate={{ opacity: 1, scale: 1,    y: 0  }}
						exit={{    opacity: 0, scale: 0.98, y: -4  }}
						transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
						style={{ transformOrigin: 'top center' }}
						className={cn(
							'absolute -left-32 top-full mt-2 z-50',
							'bg-bg',
							'[backdrop-filter:blur(32px)]',
							'border border-border',
							'rounded-xl',
							'shadow-[0_8px_32px_rgba(0,0,0,0.6)]',
							'overflow-hidden',
							'p-2',
						)}
					>
						<div className='flex rounded-lg border border-border-secondary bg-bg-secondary'>
							{cols.map((col, ci) => (
								<div key={ci} className='flex'>

									{ci > 0 && (
										<div className='flex items-stretch py-3'>
											<div className='w-px bg-[#ffffff0a]' />
										</div>
									)}

									<ul className='flex flex-col w-[220px] p-3'>
										{col.map(({ href, label, description }) => (
											<li key={href} className='h-[95px]'>
												<a
													href={href}
													className='group block h-full rounded-md px-4 py-[14px] transition-[background] duration-[150ms] ease-out hover:bg-[rgba(255,255,255,0.05)] hover:duration-[0ms]'
												>
													<span className='block text-[13px] font-medium leading-[1.5] tracking-[-0.01em] text-gray-94 transition-colors duration-[150ms] ease-out group-hover:text-white group-hover:duration-[0ms]'>
														{label}
													</span>
													<span className='mt-1 block text-[12px] leading-[1.4] tracking-[0em] text-text-tertiary transition-colors duration-[150ms] ease-out group-hover:text-text-secondary group-hover:duration-[0ms]'>
														{description}
													</span>
												</a>
											</li>
										))}
									</ul>

								</div>
							))}
						</div>

						<a
							href='/guide'
							className='mt-2 flex items-center gap-3 rounded-md px-7 py-4 text-[12px] text-text-secondary transition-[background-color] duration-[150ms] ease-out hover:bg-bg-secondary hover:duration-[0ms]'
						>
							<span className='flex-1'>
								Guide how to create your own configs and share them with the community.
							</span>
							<div className='ml-auto flex shrink-0 items-center gap-1.5 text-[12px] font-medium text-text-tertiary'>
								Read more
								<ArrowRight size={12} className='opacity-50' />
							</div>
						</a>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	)
}
