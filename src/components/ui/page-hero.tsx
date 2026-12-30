interface PageHeroProps {
	title: string
	description: string
}

export function PageHero({ title, description }: PageHeroProps) {
	return (
		<section className='mx-auto flex w-full max-w-[var(--homepage-max-width)] flex-col gap-12 pt-28 sm:pt-32'>
			<header className='flex flex-col gap-4 px-5 pb-8 sm:px-[var(--homepage-padding-inset)]'>
				<h1 className='text-[32px] leading-[1.1] font-semibold tracking-[-0.015em] text-text-primary sm:text-[40px]'>
					{title}
				</h1>

				<p className='max-w-[620px] text-[15px] leading-relaxed text-text-secondary'>
					{description}
				</p>
			</header>
		</section>
	)
}
