'use client'

import { cn } from '@/lib/cn'
import { DOCS_NAV } from '@/lib/docs-nav'
import Link from 'next/link'

const RESOURCES = [
	{ title: 'Download', href: '/download' },
	{ title: 'Plugins', href: '/plugins' },
	{ title: 'Status', href: '/status' },
	{ title: 'GitHub', href: 'https://github.com', external: true },
]

export function DocsSidebar({ slug }: { slug?: string }) {
	return (
		<div className='sticky top-24 flex flex-col gap-6 py-32 pr-6'>
			{DOCS_NAV.map(section => (
				<div key={section.label}>
					<p className='mb-1.5 text-[11px] font-semibold tracking-widest text-text-muted uppercase'>
						{section.label}
					</p>
					<div className='flex flex-col'>
						{section.items.map(item => {
							const active = item.slug === slug

							return (
								<Link
									key={item.slug}
									href={`/docs/${item.slug}`}
									className={cn(
										'flex items-center border-l py-1 pl-3 text-[13px] transition-colors',
										active
											? 'border-text-primary font-medium text-text-primary'
											: 'border-transparent text-text-tertiary hover:text-text-secondary'
									)}
								>
									{item.title}
								</Link>
							)
						})}
					</div>
				</div>
			))}

			<div className='border-t border-border pt-4'>
				<p className='mb-1.5 text-[11px] font-semibold tracking-widest text-text-muted uppercase'>
					Resources
				</p>
				<div className='flex flex-col'>
					{RESOURCES.map(item =>
						item.external ? (
							<a
								key={item.href}
								href={item.href}
								target='_blank'
								rel='noreferrer'
								className='flex items-center border-l border-transparent py-1 pl-3 text-[13px] text-text-tertiary transition-colors hover:text-text-secondary'
							>
								{item.title}
							</a>
						) : (
							<Link
								key={item.href}
								href={item.href}
								className='flex items-center border-l border-transparent py-1 pl-3 text-[13px] text-text-tertiary transition-colors hover:text-text-secondary'
							>
								{item.title}
							</Link>
						)
					)}
				</div>
			</div>
		</div>
	)
}
