'use client'

import type { Config, Plugin, Status } from '@/services/firebase'
import { Download, Trash } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from './ui/button'
import { ProgressBar } from './ui/progress-bar'

type ItemKind = 'presence' | 'status' | 'plugin'

type CardItem = (Config | Status | Plugin) & { id: string }

function getItemData(item: CardItem, tick: number, index: number) {
	const data: any = (item as any).configData || {}

	if ('averageColor' in item || data.cycles) {
		const cycles = data.cycles ?? []
		const images = data.imageCycles ?? []
		const btns = data.buttonPairs ?? []
		const maxLen = Math.max(cycles.length || 1, images.length || 1, btns.length || 1)
		const idx = maxLen ? (tick + index) % maxLen : 0
		const cycle = cycles[idx % (cycles.length || 1)] as
			{ details?: string; state?: string } | undefined
		const imgSrc = images.length ? images[idx % images.length]?.largeImage : undefined
		const perColors: string[] = Array.isArray((item as any).averageColors)
			? (item as any).averageColors
			: []
		const imagesLen = images.length || 1
		const imgIdx = imagesLen ? idx % imagesLen : 0
		const accent = perColors[imgIdx % perColors.length] || (item as any).averageColor
		const progress = Math.round(((idx + 1) / (cycles.length || 1)) * 100)

		return {
			iconSrc: imgSrc || item.authorAvatar || '/logo.png',
			title: cycle?.details ?? '',
			subtitle: cycle?.state ?? '',
			progress,
			accent,
			tags: [] as string[],
			preloadImgs: images.map((img: any) => img.largeImage as string),
		}
	}

	if (data.statusCycles) {
		const cycles = data.statusCycles as { text?: string; state?: string }[]
		const maxLen = cycles.length || 1
		const idx = maxLen ? (tick + index) % maxLen : 0
		const cycle = cycles[idx] ?? {}
		const progress = Math.round(((idx + 1) / maxLen) * 100)

		return {
			iconSrc: item.authorAvatar || '/logo.png',
			title: cycle.text ?? '',
			subtitle: cycle.state ?? '',
			progress,
			accent: undefined,
			tags: [] as string[],
			preloadImgs: [] as string[],
		}
	}

	const plugin = item as Plugin
	const slides: string[] = plugin.preview?.slides?.length
		? plugin.preview.slides
		: ([plugin.preview?.details, plugin.preview?.state].filter(Boolean) as string[])
	const maxLen = slides.length || 1
	const idx = maxLen ? (tick + index) % maxLen : 0
	const progress = Math.round(((idx + 1) / maxLen) * 100)

	return {
		iconSrc: (plugin as any).iconUrl || item.authorAvatar || '/logo.png',
		title: slides[idx] ?? plugin.description ?? '',
		subtitle: '',
		progress: slides.length > 1 ? progress : 0,
		accent: undefined,
		tags: ((plugin as any).tags as string[]) ?? [],
		preloadImgs: [] as string[],
	}
}

function getActionKind(kind: ItemKind) {
	if (kind === 'presence') return 'import-config'

	if (kind === 'status') return 'import-status'

	return 'install-plugin'
}

function getAnalyticsType(kind: ItemKind) {
	if (kind === 'presence') return 'presence_download'

	if (kind === 'status') return 'status_download'

	return 'plugin_download'
}

function getDetailHref(kind: ItemKind, id: string) {
	if (kind === 'presence') return `/presence/${id}`

	if (kind === 'status') return `/statuses/${id}`

	return null as unknown as string
}

function getDeleteKind(kind: ItemKind) {
	if (kind === 'presence') return 'presence'

	if (kind === 'status') return 'status'

	return null
}

function SkeletonCard() {
	return (
		<div className='flex flex-col gap-3 overflow-hidden rounded-xl border border-border bg-bg-secondary p-5'>
			<div className='flex items-start gap-3'>
				<div className='size-14 shrink-0 animate-pulse rounded-xl bg-bg-tertiary' />
				<div className='flex flex-1 flex-col gap-2 pt-1'>
					<div className='h-4 w-2/3 animate-pulse rounded bg-bg-tertiary' />
					<div className='h-3 w-1/3 animate-pulse rounded bg-bg-tertiary' />
				</div>
				<div className='h-6 w-10 shrink-0 animate-pulse rounded-md bg-bg-tertiary' />
			</div>
			<div className='flex flex-col gap-2'>
				<div className='h-3 w-full animate-pulse rounded bg-bg-tertiary' />
				<div className='h-[3px] w-full animate-pulse rounded-full bg-bg-tertiary' />
			</div>
			<div className='flex gap-2 pt-1'>
				<div className='h-8 w-24 animate-pulse rounded-lg bg-bg-tertiary' />
				<div className='h-8 w-16 animate-pulse rounded-lg bg-bg-tertiary' />
			</div>
		</div>
	)
}

type CardGridProps = {
	kind: ItemKind
	items: CardItem[]
	loading?: boolean
	hasMore?: boolean
	loadingMore?: boolean
	allowDelete?: boolean
	ownIds?: Set<string>
	forceOwnerMode?: boolean
	emptyText?: string
	onDeleteStart?: (title?: string) => void
	onDeleteSuccess?: (title?: string) => void
	onDeleteError?: (message?: string) => void
}

export function CardGrid({
	kind,
	items,
	loading,
	hasMore,
	loadingMore,
	allowDelete,
	ownIds,
	forceOwnerMode,
	emptyText = 'Nothing found.',
	onDeleteStart,
	onDeleteSuccess,
	onDeleteError,
}: CardGridProps) {
	const [tick, setTick] = useState(0)
	const [mounted, setMounted] = useState(false)
	const [accentReady, setAccentReady] = useState(false)
	const [local, setLocal] = useState<CardItem[]>(items)
	const [deletingId, setDeletingId] = useState<string | null>(null)
	const [showEmpty, setShowEmpty] = useState(false)
	const [openState, setOpenState] = useState<
		Record<string, 'idle' | 'loading' | 'ready' | 'error'>
	>({})
	const [openLinks, setOpenLinks] = useState<Record<string, string>>({})

	useEffect(() => {
		setMounted(true)
	}, [])
	useEffect(() => {
		setLocal(items)
	}, [items])
	useEffect(() => {
		const t = setTimeout(() => setAccentReady(true), 100)
		const i = setInterval(() => setTick(p => p + 1), 3000)

		return () => {
			clearTimeout(t)
			clearInterval(i)
		}
	}, [])
	useEffect(() => {
		if (loading || local.length) {
			setShowEmpty(false)

			return
		}

		const t = setTimeout(() => setShowEmpty(true), 500)

		return () => clearTimeout(t)
	}, [loading, local.length])

	const handleAction = async (item: CardItem) => {
		const id = item.id

		if ((openState[id] ?? 'idle') === 'loading') return

		setOpenState(s => ({ ...s, [id]: 'loading' }))
		const ctrl = new AbortController()
		const timeout = window.setTimeout(() => ctrl.abort(), 15000)

		try {
			const res = await fetch('/api/action/ticket', {
				method: 'POST',
				credentials: 'same-origin',
				cache: 'no-store',
				headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
				body: JSON.stringify({ kind: getActionKind(kind), id }),
				signal: ctrl.signal,
			})

			if (!res.ok) throw new Error()

			const data = (await res.json()) as { deepLink?: unknown; expiresIn?: unknown }

			if (typeof data.deepLink !== 'string' || !data.deepLink.startsWith('voidpresence://action?'))
				throw new Error()

			if (typeof data.expiresIn !== 'number' || data.expiresIn <= 0) throw new Error()

			const expiry = Date.now() + (data.expiresIn as number) * 1000

			setOpenLinks(l => ({ ...l, [id]: data.deepLink as string }))
			setOpenState(s => ({ ...s, [id]: 'ready' }))
			window.location.assign(data.deepLink as string)
			window.setTimeout(
				() => {
					setOpenLinks(l => ({ ...l, [id]: '' }))
					setOpenState(s => ({ ...s, [id]: 'idle' }))
				},
				Math.max(0, expiry - Date.now())
			)
		} catch {
			setOpenState(s => ({ ...s, [id]: 'error' }))
			window.setTimeout(() => setOpenState(s => ({ ...s, [id]: 'idle' })), 3000)
		} finally {
			window.clearTimeout(timeout)
		}

		try {
			await fetch('/api/v1/analytics/configs', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ type: getAnalyticsType(kind), id }),
			})
		} catch {}
	}

	const handleDelete = async (item: CardItem) => {
		const deleteKind = getDeleteKind(kind)

		if (!allowDelete || !deleteKind) return

		const isOwn =
			forceOwnerMode || (item as any).isOwn === true || (!!ownIds && ownIds.has(String(item.id)))

		if (!isOwn) return

		setDeletingId(item.id)
		onDeleteStart?.(item.title)

		try {
			const res = await fetch(
				`/api/v1/configs/${encodeURIComponent(String(item.id))}/delete?kind=${deleteKind}`,
				{ method: 'DELETE' }
			)

			if (!res.ok) {
				const d = await res.json().catch(() => null)

				throw new Error(d?.message || `Failed (${res.status})`)
			}

			setLocal(prev => prev.filter(c => c.id !== item.id))
			onDeleteSuccess?.(item.title)
		} catch (err: any) {
			onDeleteError?.(err?.message)
		} finally {
			setDeletingId(null)
		}
	}

	const unique = Array.from(new Map(local.map(c => [String(c.id), c])).values())

	if (loading && !local.length) {
		return (
			<div className='grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
				{Array.from({ length: 6 }).map((_, i) => (
					<SkeletonCard key={i} />
				))}
			</div>
		)
	}

	if (showEmpty) {
		return (
			<div className='flex h-72 items-center justify-center text-[14px] text-text-tertiary'>
				{emptyText}
			</div>
		)
	}

	return (
		<div className='grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
			{unique.map((item, index) => {
				const d = getItemData(item, mounted ? tick : 0, index)
				const accent = accentReady ? d.accent : undefined
				const downloads =
					typeof item.downloads === 'number'
						? item.downloads
						: parseInt(String((item as any).downloads ?? '0')) || 0
				const canDelete = !!(
					allowDelete &&
					getDeleteKind(kind) &&
					(forceOwnerMode ||
						(item as any).isOwn === true ||
						(!!ownIds && ownIds.has(String(item.id))))
				)
				const st = openState[item.id] ?? 'idle'
				const detailHref =
					kind === 'plugin' ? (item as Plugin).sourceUrl : getDetailHref(kind, item.id)
				const actionLabel =
					kind === 'plugin'
						? st === 'loading'
							? 'Preparing…'
							: openLinks[item.id]
								? 'Open again'
								: 'Install in app'
						: st === 'loading'
							? 'Preparing…'
							: st === 'error'
								? 'Try again'
								: openLinks[item.id]
									? 'Open again'
									: 'Open in app'

				return (
					<div
						key={item.id}
						className='group relative flex flex-col overflow-hidden rounded-xl border border-border bg-bg-secondary transition-colors duration-[var(--speed-fast)] hover:bg-bg-tertiary'
					>
						{accent && (
							<div
								aria-hidden
								className='pointer-events-none absolute inset-0 z-0'
								style={{
									background: `radial-gradient(ellipse 100% 60% at 50% 0%, color-mix(in srgb, ${accent} 10%, transparent), transparent)`,
								}}
							/>
						)}

						<div className='relative z-10 flex flex-1 flex-col gap-3 p-5'>
							<div className='flex items-start gap-3'>
								<div className='size-14 shrink-0 overflow-hidden rounded-xl border border-border bg-bg-elevated'>
									<img
										src={d.iconSrc}
										alt=''
										width={56}
										height={56}
										className='size-full object-cover'
										onError={e => {
											;(e.target as HTMLImageElement).src = '/logo.png'
										}}
									/>
								</div>
								<div className='min-w-0 flex-1 pt-1'>
									<div className='truncate text-[15px] leading-tight font-semibold tracking-[-0.015em] text-text-primary'>
										{item.title}
									</div>
									{item.author && (
										<div className='mt-0.5 text-[13px] text-text-tertiary'>by {item.author}</div>
									)}
								</div>
								<span className='inline-flex shrink-0 items-center gap-1 rounded-md border border-border-secondary bg-bg-quaternary px-2 py-1 font-mono text-[11px] text-text-secondary select-none'>
									<Download size={10} className='text-text-tertiary' />
									{downloads.toLocaleString()}
								</span>
							</div>

							{d.title && (
								<div className='flex flex-col gap-2'>
									<p className='text-[13px] leading-relaxed text-text-secondary'>
										{d.title}
										{d.subtitle ? (
											<span className='text-text-tertiary'> · {d.subtitle}</span>
										) : null}
									</p>
									{d.progress > 0 && <ProgressBar value={d.progress} />}
								</div>
							)}

							{d.tags.length > 0 && (
								<div className='flex flex-wrap gap-1.5'>
									{d.tags.slice(0, 4).map(tag => (
										<span
											key={tag}
											className='rounded-md border border-border bg-bg-elevated px-2 py-0.5 text-[11px] text-text-tertiary'
										>
											{tag}
										</span>
									))}
								</div>
							)}

							<div className='mt-auto flex items-center gap-2 pt-2'>
								<Button
									variant='primary'
									size='sm'
									disabled={st === 'loading'}
									onClick={() => void handleAction(item)}
								>
									{actionLabel}
								</Button>
								{detailHref && (
									<Button
										variant='secondary'
										size='sm'
										href={detailHref}
										{...(kind === 'plugin' ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
									>
										{kind === 'plugin' ? 'Source' : 'Details'}
									</Button>
								)}
								{canDelete && (
									<button
										type='button'
										disabled={deletingId === item.id}
										onClick={() => handleDelete(item)}
										className='ml-auto flex size-8 items-center justify-center rounded-lg border border-border bg-bg-elevated text-text-muted transition-colors hover:border-[color-mix(in_srgb,var(--color-red)_35%,transparent)] hover:text-[var(--color-red)] disabled:opacity-40'
									>
										<Trash size={12} />
									</button>
								)}
							</div>
						</div>

						{d.preloadImgs.length > 0 && (
							<div aria-hidden className='hidden'>
								{d.preloadImgs.map((src: string, i: number) => (
									<img key={i} src={src} alt='' />
								))}
							</div>
						)}
					</div>
				)
			})}

			{hasMore &&
				loadingMore &&
				Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={`m${i}`} />)}
		</div>
	)
}

export function PresenceGrid(props: {
	configs: Config[]
	loading?: boolean
	hasMore?: boolean
	loadingMore?: boolean
	allowDelete?: boolean
	ownConfigIds?: Set<string>
	forceOwnerMode?: boolean
	onDeleteStart?: (t?: string) => void
	onDeleteSuccess?: (t?: string) => void
	onDeleteError?: (m?: string) => void
}) {
	const { configs, ownConfigIds, ...rest } = props

	return (
		<CardGrid
			kind='presence'
			items={configs}
			ownIds={ownConfigIds}
			emptyText='No presences found.'
			{...rest}
		/>
	)
}

export function StatusesGrid(props: {
	configs: Status[]
	loading?: boolean
	hasMore?: boolean
	loadingMore?: boolean
	allowDelete?: boolean
	ownStatusIds?: Set<string>
	forceOwnerMode?: boolean
	onDeleteStart?: (t?: string) => void
	onDeleteSuccess?: (t?: string) => void
	onDeleteError?: (m?: string) => void
}) {
	const { configs, ownStatusIds, ...rest } = props

	return (
		<CardGrid
			kind='status'
			items={configs}
			ownIds={ownStatusIds}
			emptyText='No statuses found.'
			{...rest}
		/>
	)
}

export function PluginsGrid(props: { plugins: Plugin[] }) {
	return <CardGrid kind='plugin' items={props.plugins} emptyText='No plugins found.' />
}
