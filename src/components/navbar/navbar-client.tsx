'use client'

import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

import { ConfigsDropdown } from './configs-dropdown'

const navLinks = [
	{ href: '/download', label: 'Download' },
	{ href: '/docs', label: 'Docs' },
	{ href: '/changelog', label: 'Changelog' },
]

const rightLinks = [
	{ href: 'https://discord.gg/9FEkxGPPmu', label: 'Discord' },
	{ href: 'https://github.com/Devollox/void-presence', label: 'GitHub' },
]

const linkCls = cn(
	'flex h-8 items-center rounded-lg px-3',
	'text-[13px] text-text-secondary',
	'transition-colors duration-100',
	'hover:bg-[rgba(255,255,255,0.08)] hover:text-gray-94'
)

export function NavbarClient() {
	const { data: session, status } = useSession()
	const isLoading = status === 'loading'
	const isAuth = status === 'authenticated' && !!session?.user

	const [isOpen, setIsOpen] = useState(false)
	const [scrolled, setScrolled] = useState(false)

	const authHref = isAuth ? '/profile' : '/signin'
	const authLabel = isAuth ? (session.user.name ?? session.user.email ?? 'Profile') : 'Sign In'

	useEffect(() => {
		const main = document.querySelector('main')

		const onScroll = () => {
			const top = Math.max(window.scrollY, main?.scrollTop ?? 0)

			setScrolled(top > 10)
		}

		window.addEventListener('scroll', onScroll, { passive: true })
		main?.addEventListener('scroll', onScroll, { passive: true })
		const id = requestAnimationFrame(onScroll)

		return () => {
			cancelAnimationFrame(id)
			window.removeEventListener('scroll', onScroll)
			main?.removeEventListener('scroll', onScroll)
		}
	}, [])

	useEffect(() => {
		const onResize = () => {
			if (window.innerWidth >= 768) setIsOpen(false)
		}

		window.addEventListener('resize', onResize)

		return () => window.removeEventListener('resize', onResize)
	}, [])

	return (
		<>
			<header
				className={cn(
					'fixed inset-x-0 top-0 z-50 h-16',
					'border-b border-[#ffffff14]',
					'transition-[background] duration-100',
					scrolled || isOpen ? 'bg-bg/80 [backdrop-filter:blur(20px)]' : 'bg-transparent'
				)}
			>
				<nav
					aria-label='Main'
					className='mx-auto flex h-full w-full max-w-[1436px] items-center px-4 sm:px-6 lg:px-12 2xl:px-[77px]'
				>
					<Link
						href='/'
						aria-label='Navigate to home'
						className='-ml-2 flex shrink-0 items-center rounded-lg px-2 transition-opacity duration-100 hover:opacity-60'
					>
						<img src='https://voidpresence.com/welcome.svg' alt='Void Presence' className='h-[26px] w-auto' />
					</Link>

					<ul className='ml-2 hidden items-center gap-0.5 md:flex'>
						{navLinks.map(({ href, label }) => (
							<li key={href}>
								<Link href={href} className={linkCls}>
									{label}
								</Link>
							</li>
						))}
						<li>
							<ConfigsDropdown />
						</li>
					</ul>

					<div className='flex-1' />

					<div className='hidden items-center gap-1 md:flex'>
						{rightLinks.map(({ href, label }) => (
							<Link key={href} href={href} className={linkCls}>
								{label}
							</Link>
						))}

						<div className='mx-1 h-4 w-px bg-[rgba(255,255,255,0.08)]' />

						{isLoading ? (
							<div className='h-8 w-16 animate-pulse rounded-lg bg-[rgba(255,255,255,0.08)]' />
						) : (
							<Button href={authHref} variant='primary' size='sm' className='max-w-[120px]'>
								<span className='truncate'>{authLabel}</span>
							</Button>
						)}
					</div>

					<button
						type='button'
						onClick={() => setIsOpen(o => !o)}
						className='-mr-2 flex h-16 w-10 items-center justify-center outline-none md:hidden'
						aria-expanded={isOpen}
						aria-label='Toggle menu'
					>
						<svg width='16' height='16' viewBox='0 0 16 16' fill='currentColor'>
							<rect
								x='1'
								y='7.5'
								width='14'
								height='1'
								rx='0.5'
								style={{
									transformOrigin: 'center',
									transition: '160ms cubic-bezier(0.25, 0.46, 0.45, 0.94)',
									transform: isOpen ? 'rotate(45deg)' : 'translateY(-3.5px)',
								}}
							/>
							<rect
								x='1'
								y='7.5'
								width='14'
								height='1'
								rx='0.5'
								style={{
									transformOrigin: 'center',
									transition: '160ms cubic-bezier(0.25, 0.46, 0.45, 0.94)',
									transform: isOpen ? 'rotate(-45deg)' : 'translateY(3.5px)',
								}}
							/>
						</svg>
					</button>
				</nav>
			</header>

			{isOpen && (
				<div
					className={cn(
						'fixed inset-x-0 top-16 bottom-0 z-40',
						'flex flex-col',
						'overflow-hidden',
						'bg-bg/95 [backdrop-filter:blur(20px)]',
						'px-6 pt-8 pb-8 md:hidden'
					)}
					style={{ animation: 'navMenuIn 0.18s both' }}
				>
					<nav>
						<ul className='flex flex-col gap-4'>
							{[...navLinks, ...rightLinks].map(({ href, label }) => (
								<li key={href}>
									<Link
										href={href}
										onClick={() => setIsOpen(false)}
										className='text-[18px] font-medium text-gray-94 transition-colors duration-100 active:text-text-secondary'
									>
										{label}
									</Link>
								</li>
							))}
						</ul>
					</nav>

					<div className='mt-auto flex flex-col gap-2 border-t border-[rgba(255,255,255,0.08)] pt-6'>
						<Button
							href={authHref}
							variant='primary'
							size='md'
							className='w-full'
							onClick={() => setIsOpen(false)}
						>
							{authLabel}
						</Button>
					</div>
				</div>
			)}
		</>
	)
}
