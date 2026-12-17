import type { ReactNode } from 'react'

export interface TimelineEntryProps {
	label: string
	title: string
	children: ReactNode
	last?: boolean
}

export function TimelineEntry({ label, title, children, last }: TimelineEntryProps) {
	return (
		<div className='relative flex gap-0 sm:gap-10'>
			<div className='hidden w-[140px] shrink-0 pt-[3px] sm:block'>
				<div className='sticky top-24 flex flex-col items-end pr-8'>
					<div className='absolute top-[6px] right-[-4.5px] size-2.5 rounded-full border-2 border-border bg-bg-secondary' />
					<span className='text-right text-[13px] text-text-tertiary'>{label}</span>
				</div>
			</div>

			<div className={`min-w-0 flex-1 ${last ? 'pb-0' : 'pb-16'}`}>
				<div className='mb-4 flex items-center gap-2 sm:hidden'>
					<div className='size-1.5 rounded-full bg-border' />
					<span className='text-[12px] text-text-tertiary'>{label}</span>
				</div>

				<h2 className='mb-6 text-[24px] font-semibold tracking-[-0.02em] text-text-primary sm:text-[28px]'>
					{title}
				</h2>

				{children}
			</div>
		</div>
	)
}
