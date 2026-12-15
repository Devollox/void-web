import { getSystemStatus, type SystemStatusState } from '@/lib/status'
import Link from 'next/link'

type FooterLink = {
	label: string
	href: string
	external?: boolean
	isNew?: boolean
}

type FooterSection = {
	title: string
	links: FooterLink[]
}

const FOOTER_SECTIONS: FooterSection[] = [
	{
		title: 'Product',
		links: [
			{ label: 'Download', href: '/download' },
			{ label: 'Configs', href: '/configs' },
			{ label: 'Plugins', href: '/plugins', isNew: true },
			{ label: 'Schedule', href: '/schedule' },
			{ label: 'Changelogs', href: '/changelogs' },
		],
	},
	{
		title: 'Plugins',
		links: [{ label: 'Plugin API', href: '/docs/plugins' }],
	},
	{
		title: 'Resources',
		links: [
			{ label: 'Documentation', href: '/docs' },
			{ label: 'Status', href: '/status' },
			{ label: 'API', href: '/api' },
			{ label: 'Webhooks', href: '/webhooks' },
			{ label: 'Releases', href: 'https://github.com', external: true },
		],
	},
	{
		title: 'Connect',
		links: [
			{ label: 'Discord', href: 'https://discord.gg', external: true },
			{ label: 'GitHub', href: 'https://github.com', external: true },
			{ label: 'Email', href: 'mailto:me@voidpresence.com', external: true },
			{ label: 'Devollox', href: 'https://devollox.com', external: true },
		],
	},
]

const STATUS_DOT_STYLES: Record<SystemStatusState, string> = {
	operational: 'bg-[var(--logs-success-indicator)]',
	degraded: 'bg-[var(--logs-warn-indicator)]',
	down: 'bg-[var(--logs-error-indicator)]',
}

export default async function Footer() {
	const year = new Date().getFullYear()
	const status = await getSystemStatus()

	return (
		<footer className='relative mt-32 bg-bg'>
			<div
				aria-hidden='true'
				className='pointer-events-none absolute top-0 left-1/2 w-screen -translate-x-1/2 border-t border-border'
			/>

			<div className='mx-auto flex w-full max-w-[var(--homepage-max-width)] flex-col gap-16 px-5 pt-16 pb-12 sm:px-[var(--homepage-padding-inset)]'>
				<div className='grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4 lg:grid-cols-6'>
					<div className='col-span-2 flex items-start'>
						<Link
							href='/'
							aria-label='Void Presence Home'
							className='inline-flex items-center gap-2.5 text-text-primary transition-opacity duration-[var(--speed-fast)] hover:opacity-80'
						>
							<img src='/welcome.svg' alt='Void Presence' className='h-[32px] w-auto' />
						</Link>
					</div>

					{FOOTER_SECTIONS.map(section => (
						<div key={section.title} className='flex flex-col gap-3.5'>
							<h4 className='text-[13px] font-medium text-text-primary'>{section.title}</h4>

							<ul className='flex flex-col gap-2.5'>
								{section.links.map(link => {
									const content = (
										<>
											<span>{link.label}</span>
											{link.isNew && (
												<span className='rounded-[3px] border border-border-secondary bg-bg-tertiary px-1 py-0.5 text-[9px] leading-none font-semibold tracking-wider text-text-secondary uppercase'>
													New
												</span>
											)}
										</>
									)

									const linkClass =
										'text-text-tertiary hover:text-text-primary inline-flex items-center gap-1.5 text-[13px] transition-colors duration-[var(--speed-fast)]'

									return (
										<li key={link.label}>
											{link.external ? (
												<a href={link.href} target='_blank' rel='noreferrer' className={linkClass}>
													{content}
												</a>
											) : (
												<Link href={link.href} className={linkClass}>
													{content}
												</Link>
											)}
										</li>
									)
								})}
							</ul>
						</div>
					))}
				</div>

				<div className='flex flex-col justify-between gap-4 pt-4 sm:flex-row sm:items-center'>
					<div className='flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-text-tertiary'>
						<Link
							href='/status'
							className='inline-flex items-center gap-2 transition-colors duration-[var(--speed-fast)] hover:text-text-primary'
						>
							<span className={`size-1.5 rounded-full ${STATUS_DOT_STYLES[status.state]}`} />
							<span>{status.label}</span>
						</Link>

						<Link
							href='/privacy'
							className='transition-colors duration-[var(--speed-fast)] hover:text-text-primary'
						>
							Privacy
						</Link>

						<Link
							href='/terms'
							className='transition-colors duration-[var(--speed-fast)] hover:text-text-primary'
						>
							Terms
						</Link>
					</div>

					<p className='text-xs text-text-tertiary'>Void Presence © {year}</p>
				</div>
			</div>
		</footer>
	)
}
