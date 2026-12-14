export type LegalSection = {
	title: string
	items: string[]
}

interface LegalDocumentProps {
	updatedAt: string
	title: string
	description: string
	sections: LegalSection[]
}

export default function LegalDocument({
	updatedAt,
	title,
	description,
	sections,
}: LegalDocumentProps) {
	return (
		<article className='mx-auto flex w-full max-w-[var(--homepage-max-width)] flex-col gap-12 pt-28 pb-16 sm:pt-32'>
			<header className='flex flex-col gap-4 px-5 pb-8 sm:px-[var(--homepage-padding-inset)]'>
				<p className='font-mono text-xs tracking-wider text-text-tertiary uppercase'>
					Last updated · {updatedAt}
				</p>

				<h1 className='text-[32px] leading-[1.1] font-semibold tracking-[-0.015em] text-text-primary sm:text-[40px]'>
					{title}
				</h1>

				<p className='max-w-[620px] text-[15px] leading-relaxed text-text-secondary'>
					{description}
				</p>
			</header>

			<div className='flex max-w-[720px] flex-col gap-10'>
				{sections.map(section => (
					<section key={section.title} className='flex flex-col gap-3'>
						<h2 className='text-[16px] font-semibold tracking-tight text-text-primary'>
							{section.title}
						</h2>

						<ul className='flex flex-col gap-2.5'>
							{section.items.map(item => (
								<li key={item} className='text-[14px] leading-relaxed text-text-secondary'>
									{item}
								</li>
							))}
						</ul>
					</section>
				))}
			</div>
		</article>
	)
}
