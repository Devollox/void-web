import Page from '@/components/page'
import { getAllChangelogs, formatChangelogDate } from '@/lib/changelogs'
import type { Metadata } from 'next'
import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import { getChangelogMDXComponents } from './mdx-components'

export const metadata: Metadata = {
	title: 'Changelog',
	description: 'New updates and improvements to Void Presence.',
	alternates: { canonical: '/changelog' },
}

export default function ChangelogPage() {
	const changelogs = getAllChangelogs()
	const components = getChangelogMDXComponents()

	return (
		<Page>
			<section className='mx-auto w-full max-w-[var(--homepage-max-width)] px-5 pt-32 pb-16 sm:px-[var(--homepage-padding-inset)]'>
				<h1 className='text-[32px] font-semibold tracking-[-0.02em] text-text-primary sm:text-[40px]'>
					Changelog
				</h1>
				<p className='mt-3 max-w-[480px] text-[15px] leading-relaxed text-text-secondary'>
					New updates and improvements to Void Presence.
				</p>
			</section>

			<div className='mx-auto w-full max-w-[var(--homepage-max-width)] px-5 pb-32 sm:px-[var(--homepage-padding-inset)]'>
				<div className='relative'>
					<div className='absolute top-0 bottom-0 left-[140px] hidden w-px bg-border sm:block' />

					<div className='flex flex-col'>
						{changelogs.map((entry, i) => (
							<div key={entry.slug} className='relative flex gap-0 sm:gap-10'>
								<div className='hidden w-[140px] shrink-0 pt-[3px] sm:block'>
									<div className='sticky top-24 flex flex-col items-end gap-1.5 pr-8'>
										<div className='absolute top-[6px] right-[-4.5px] size-2.5 rounded-full border-2 border-border bg-bg-secondary' />
										<span className='text-right text-[13px] text-text-tertiary'>
											{formatChangelogDate(entry.date)}
										</span>
										{entry.version && (
											<span className='font-mono text-[11px] text-text-muted'>
												v{entry.version}
											</span>
										)}
									</div>
								</div>

								<div className={`min-w-0 flex-1 pb-20 ${i < changelogs.length - 1 ? '' : ''}`}>
									<div className='mb-3 flex items-center gap-2 sm:hidden'>
										<div className='size-2 rounded-full bg-border' />
										<span className='text-[12px] text-text-tertiary'>
											{formatChangelogDate(entry.date)}
										</span>
										{entry.version && (
											<span className='font-mono text-[11px] text-text-muted'>
												v{entry.version}
											</span>
										)}
									</div>

									<h2 className='mb-6 text-[24px] font-semibold tracking-[-0.02em] text-text-primary sm:text-[28px]'>
										{entry.title}
									</h2>

									{entry.image && (
										<div className='mb-6 overflow-hidden rounded-lg border border-border bg-bg-secondary'>
											<img src={entry.image} alt={entry.title} className='w-full object-cover' />
										</div>
									)}

									<div className='changelog-prose'>
										<MDXRemote
											source={entry.content}
											components={components}
											options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
										/>
									</div>
								</div>
							</div>
						))}
					</div>
				</div>
			</div>
		</Page>
	)
}
