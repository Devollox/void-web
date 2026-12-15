interface PageHeroProps {
	title: string
	description: string
}

export function PageHero({ title, description }: PageHeroProps) {
	return (
		<section className='mx-auto w-full max-w-[var(--homepage-max-width)] px-5 pt-28 pb-10 sm:px-[var(--homepage-padding-inset)] sm:pt-32'>
			<h1 className='text-[28px] leading-[1.08] font-semibold tracking-[-0.015em] text-text-primary sm:text-[36px]'>
				{title}
			</h1>
			<p className='mt-3 max-w-[480px] text-[14px] leading-relaxed text-text-secondary'>
				{description}
			</p>
		</section>
	)
}
