'use client'

import { cn } from '@/lib/cn'
import { useEffect, useRef, useState } from 'react'

export type TocItem = {
	id: string
	text: string
	level: number
}

export function DocsToc({ items }: { items: TocItem[] }) {
	const [activeId, setActiveId] = useState<string>(items[0]?.id ?? '')
	const indicatorRef = useRef<HTMLDivElement>(null)
	const listRef = useRef<HTMLUListElement>(null)

	useEffect(() => {
		if (!items.length) return

		const callback = (entries: IntersectionObserverEntry[]) => {
			for (const entry of entries) {
				if (entry.isIntersecting) {
					setActiveId(entry.target.id)
				}
			}
		}

		const observer = new IntersectionObserver(callback, {
			rootMargin: '-80px 0px -60% 0px',
			threshold: 0,
		})

		items.forEach(item => {
			const el = document.getElementById(item.id)

			if (el) observer.observe(el)
		})

		return () => observer.disconnect()
	}, [items])

	useEffect(() => {
		if (!indicatorRef.current || !listRef.current) return

		const activeIdx = items.findIndex(i => i.id === activeId)

		if (activeIdx === -1) return

		const li = listRef.current.querySelectorAll('li')[activeIdx]

		if (!li) return

		indicatorRef.current.style.transform = `translateY(${li.offsetTop}px)`
		indicatorRef.current.style.height = `${li.offsetHeight}px`
	}, [activeId, items])

	if (!items.length) return null

	return (
		<div className='sticky top-24 w-[180px] shrink-0 pt-32 pb-24 pl-8'>
			<p className='mb-2.5 text-[11px] font-semibold tracking-widest text-text-muted uppercase'>
				On this page
			</p>

			<div className='relative'>
				<div className='absolute inset-y-0 left-0 w-px bg-border' />

				<div
					ref={indicatorRef}
					className='absolute left-0 h-5 w-px translate-y-0 bg-text-primary transition-[transform,height] duration-200 ease-out'
				/>

				<ul ref={listRef} className='m-0 list-none p-0'>
					{items.map(item => {
						const active = item.id === activeId

						return (
							<li key={item.id} className='py-[3px]'>
								<a
									href={`#${item.id}`}
									className={cn(
										'block text-[13px] leading-[1.4] transition-colors',
										item.level === 3 ? 'pl-5' : 'pl-3',
										active
											? 'font-medium text-text-primary'
											: 'text-text-tertiary hover:text-text-secondary'
									)}
								>
									{item.text}
								</a>
							</li>
						)
					})}
				</ul>
			</div>
		</div>
	)
}
