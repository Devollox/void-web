import { type ReactNode } from 'react'

interface PageHeaderProps {
	title: string
	subtitle: string
	rightSlot?: ReactNode
}

export default function PageHeader({ title, subtitle, rightSlot }: PageHeaderProps) {
	return (
		<section className='mx-auto w-full max-w-[var(--homepage-max-width)] px-5 pt-32 pb-8 sm:px-[var(--homepage-padding-inset)]'>
			<div className='flex items-start justify-between gap-4'>
				<div className='flex flex-col gap-2'>
					<h1 className='text-[32px] font-semibold tracking-[-0.02em] text-text-primary sm:text-[40px]'>
						{title}
					</h1>
					<p className='max-w-[520px] text-[15px] leading-relaxed text-text-secondary'>
						{subtitle}
					</p>
				</div>
				{rightSlot && <div className='flex shrink-0 items-center gap-2'>{rightSlot}</div>}
			</div>
		</section>
	)
}
