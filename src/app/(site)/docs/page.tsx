import Page from '@/components/page'
import { cn } from '@/lib/cn'
import { DOCS_NAV } from '@/lib/docs-nav'
import {
	BookOpen,
	Box,
	Code2,
	Cpu,
	Download,
	FileJson,
	Layers,
	Music,
	Puzzle,
	Settings,
	Terminal,
	Zap,
} from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { DocsSidebar } from './[slug]/docs-sidebar'

export const metadata: Metadata = {
	title: 'Docs',
	description: 'Void Presence documentation — setup, configuration, plugin API and more.',
	openGraph: { title: 'Void Presence Docs', url: '/docs' },
	alternates: { canonical: '/docs' },
}

const POPULAR = [
	{
		icon: <Download size={15} />,
		title: 'Getting started',
		description: 'Install the app, connect Discord and set up your first Rich Presence.',
		href: '/docs/getting-started',
	},
	{
		icon: <Settings size={15} />,
		title: 'Configuration',
		description: 'Cycles, images, button pairs, client ID and update intervals.',
		href: '/docs/getting-started',
	},
	{
		icon: <Puzzle size={15} />,
		title: 'Plugins',
		description: 'Install community plugins or write your own.',
		href: '/docs/plugins-overview',
	},
	{
		icon: <Zap size={15} />,
		title: 'Plugin API',
		description: 'Full reference: VoidPlugin, PluginContext, PresencePayload.',
		href: '/docs/plugin-api',
	},
]

const EXPLORE = [
	{
		icon: <Layers size={15} />,
		title: 'Cycles & rotation',
		description: 'How text, image and button cycles interleave on each tick.',
		href: '/docs/cycles',
	},
	{
		icon: <FileJson size={15} />,
		title: 'Payload & logs',
		description: 'What gets sent to Discord and how to read in-app logs.',
		href: '/docs/payload',
	},
	{
		icon: <Terminal size={15} />,
		title: 'Minimal plugin',
		description: 'Drop a single .js file and start publishing to Discord.',
		href: '/docs/plugin-api',
	},
	{
		icon: <Cpu size={15} />,
		title: 'Worker threads',
		description: 'CPU-heavy plugins with worker.js and native npm modules.',
		href: '/docs/plugin-api',
	},
	{
		icon: <Code2 size={15} />,
		title: 'Plugin controls',
		description: 'Toggle, select and input controls on the plugin card.',
		href: '/docs/plugin-api',
	},
	{
		icon: <Music size={15} />,
		title: 'SMTC & hardware',
		description: 'Built-in plugins for media sessions and hardware stats.',
		href: '/docs/plugins-overview',
	},
	{
		icon: <Box size={15} />,
		title: 'Payload reference',
		description: 'Every field in PresencePayload and how Discord renders them.',
		href: '/docs/payload',
	},
	{
		icon: <BookOpen size={15} />,
		title: 'Profiles & sync',
		description: 'Save, load, export and cloud-sync presence presets.',
		href: '/docs/profiles',
	},
]

function DocCard({
	icon,
	title,
	description,
	href,
}: {
	icon: React.ReactNode
	title: string
	description: string
	href: string
}) {
	return (
		<Link
			href={href}
			className={cn(
				'group flex flex-col justify-between gap-10 bg-bg p-5 transition-colors hover:bg-bg-secondary'
			)}
		>
			<div className='text-text-muted transition-colors group-hover:text-text-secondary'>
				{icon}
			</div>
			<div>
				<div className='text-[14px] font-medium text-text-primary'>{title}</div>
				<div className='mt-1 text-[13px] leading-relaxed text-text-tertiary'>{description}</div>
			</div>
		</Link>
	)
}

function DocGrid({ cards }: { cards: typeof POPULAR }) {
	return (
		<div className='overflow-hidden rounded-lg border border-border bg-border'>
			<div className='grid grid-cols-2 gap-px sm:grid-cols-4'>
				{cards.map(c => (
					<DocCard key={`${c.href}-${c.title}`} {...c} />
				))}
			</div>
		</div>
	)
}

export default function DocsPage() {
	return (
		<Page>
			<div className='relative mx-auto flex w-full max-w-[var(--homepage-max-width)] px-5 sm:px-[var(--homepage-padding-inset)]'>
				<aside className='hidden w-48 shrink-0 lg:block'>
					<DocsSidebar />
				</aside>

				<div className='min-w-0 flex-1 py-32 lg:pl-8'>
					<h1 className='text-[48px] leading-[1.05] font-semibold tracking-[-0.03em] text-text-primary'>
						Void Presence Docs
					</h1>
					<p className='mt-3 max-w-[500px] text-[14px] leading-relaxed text-text-secondary'>
						Learn how to configure, automate and extend Void Presence.
					</p>

					<div className='mt-10 flex flex-col gap-10'>
						<div>
							<h2 className='mb-4 text-[16px] font-semibold tracking-[-0.01em] text-text-primary'>
								Popular
							</h2>
							<DocGrid cards={POPULAR} />
						</div>

						<div>
							<h2 className='mb-4 text-[16px] font-semibold tracking-[-0.01em] text-text-primary'>
								Explore
							</h2>
							<DocGrid cards={EXPLORE} />
						</div>
					</div>

					<div className='mt-16 h-px bg-border' />

					<div className='mt-10 flex flex-wrap gap-2'>
						{DOCS_NAV.flatMap(s => s.items).map(item => (
							<Link
								key={item.slug}
								href={`/docs/${item.slug}`}
								className={cn(
									'inline-flex h-8 items-center rounded-lg border border-border bg-bg-secondary px-3 text-[13px] text-text-secondary transition-colors hover:bg-bg-tertiary hover:text-text-primary'
								)}
							>
								{item.title}
							</Link>
						))}
					</div>
				</div>
			</div>
		</Page>
	)
}
