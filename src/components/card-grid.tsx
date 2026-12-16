'use client'

import type { Config, Plugin, Status } from '@/services/firebase'
import { Download, Trash } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import {
	deleteItemRequest,
	getDeleteKind,
	getDetailHref,
	getDownloads,
	getItemData,
	useOpenInApp,
	type CardItem,
	type ItemKind,
} from './item-shared'
import { Button } from './ui/button'
import { ProgressBar } from './ui/progress-bar'

function SkeletonCard() {
	return (
		<div className='flex flex-col gap-3 overflow-hidden rounded-lg border border-border bg-bg-secondary p-5'>
			<div className='flex items-start gap-3'>
				<div className='size-14 shrink-0 animate-pulse rounded-lg bg-bg-tertiary' />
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
	const [accentReady, setAccentReady] = useState(false)
	const [deletedIds, setDeletedIds] = useState<Set<string>>(() => new Set())
	const [deletingId, setDeletingId] = useState<string | null>(null)
	const [emptyElapsed, setEmptyElapsed] = useState(false)
	const { open, getState, getLink } = useOpenInApp(kind)

	const unique = useMemo(() => {
		const visible = items.filter(c => !deletedIds.has(String(c.id)))

		return Array.from(new Map(visible.map(c => [String(c.id), c])).values())
	}, [items, deletedIds])

	const showEmpty = !loading && unique.length === 0 && emptyElapsed

	useEffect(() => {
		const t = setTimeout(() => setAccentReady(true), 100)
		const i = setInterval(() => setTick(p => p + 1), 3000)

		return () => {
			clearTimeout(t)
			clearInterval(i)
		}
	}, [])

	useEffect(() => {
		if (loading || unique.length) return

		const t = setTimeout(() => setEmptyElapsed(true), 500)

		return () => {
			clearTimeout(t)
			setEmptyElapsed(false)
		}
	}, [loading, unique.length])

	const isOwnItem = (item: CardItem) =>
		!!(forceOwnerMode || (item as any).isOwn === true || (!!ownIds && ownIds.has(String(item.id))))

	const handleDelete = async (item: CardItem) => {
		if (!allowDelete || !getDeleteKind(kind) || !isOwnItem(item)) return

		setDeletingId(item.id)
		onDeleteStart?.(item.title)

		try {
			await deleteItemRequest(kind, String(item.id))
			setDeletedIds(prev => new Set(prev).add(String(item.id)))
			onDeleteSuccess?.(item.title)
		} catch (err: any) {
			onDeleteError?.(err?.message)
		} finally {
			setDeletingId(null)
		}
	}

	if (loading && !unique.length) {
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
				const d = getItemData(item, tick, index)
				const accent = accentReady ? d.accent : undefined
				const downloads = getDownloads(item)
				const canDelete = !!(allowDelete && getDeleteKind(kind) && isOwnItem(item))
				const st = getState(item.id)
				const link = getLink(item.id)
				const detailHref =
					kind === 'plugin' ? (item as Plugin).sourceUrl : getDetailHref(kind, item.id)
				const actionLabel =
					st === 'loading'
						? 'Preparing…'
						: st === 'error' && kind !== 'plugin'
							? 'Try again'
							: link
								? 'Open again'
								: kind === 'plugin'
									? 'Install in app'
									: 'Open in app'

				return (
					<div
						key={item.id}
						className='group relative flex flex-col overflow-hidden rounded-lg border border-border bg-bg-secondary transition-colors duration-[var(--speed-fast)] hover:bg-bg-tertiary'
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

						<div className='relative z-10 flex min-h-[225px] flex-1 flex-col gap-3 p-5'>
							<div className='flex items-start gap-3'>
								<div className='size-14 shrink-0 overflow-hidden rounded-lg border border-border bg-bg-elevated'>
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
									onClick={() => void open(item.id)}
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
										onClick={() => void handleDelete(item)}
										className='ml-auto flex size-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-bg-elevated text-text-muted transition-colors hover:border-[color-mix(in_srgb,var(--color-red)_35%,transparent)] hover:text-[var(--color-red)] disabled:opacity-40'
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
