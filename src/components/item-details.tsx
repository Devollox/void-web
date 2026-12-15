'use client'

import type { Config, ConfigData, Status } from '@/services/firebase'
import { db } from '@/services/firebase'
import { onValue, ref } from 'firebase/database'
import { Check, ChevronDown, Copy, Download, Trash2, Zap } from 'lucide-react'
import { useSession } from 'next-auth/react'
import { useEffect, useMemo, useState } from 'react'
import { ProgressBar } from './ui/progress-bar'

type Kind = 'presence' | 'status'

function PreviewCard({
	item,
	tick,
	showDownloads = true,
	showHeader = true,
}: {
	item: Config | Status
	tick: number
	showDownloads?: boolean
	showHeader?: boolean
}) {
	const data: any = (item as any).configData || {}

	if (data.cycles || data.imageCycles) {
		const cycles = data.cycles ?? []
		const images = data.imageCycles ?? []
		const btns = data.buttonPairs ?? []
		const maxLen = Math.max(cycles.length || 1, images.length || 1, btns.length || 1)
		const idx = maxLen ? tick % maxLen : 0
		const cycle = cycles[idx % (cycles.length || 1)] as
			{ details?: string; state?: string } | undefined
		const imgSrc = images.length ? images[idx % images.length]?.largeImage : undefined
		const perColors: string[] = Array.isArray((item as any).averageColors)
			? (item as any).averageColors
			: []
		const imgIdx = images.length || 1 ? idx % (images.length || 1) : 0
		const accent = perColors[imgIdx % perColors.length] || (item as any).averageColor
		const progress = Math.round(((idx + 1) / (cycles.length || 1)) * 100)
		const downloads =
			typeof item.downloads === 'number'
				? item.downloads
				: parseInt(String((item as any).downloads ?? '0')) || 0

		return (
			<div className='group relative flex flex-col overflow-hidden rounded-xl border border-border bg-bg-secondary transition-colors duration-[var(--speed-fast)]'>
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
					<div className='flex items-center gap-3'>
						<div className='size-14 shrink-0 overflow-hidden rounded-xl border border-border bg-bg-elevated'>
							<img
								src={imgSrc || item.authorAvatar || '/logo.png'}
								alt=''
								width={56}
								height={56}
								className='size-full object-cover'
								onError={e => {
									;(e.target as HTMLImageElement).src = '/logo.png'
								}}
							/>
						</div>
						<div className='min-w-0 flex-1'>
							{showHeader && (
								<>
									<div className='truncate text-[15px] leading-tight font-semibold tracking-[-0.015em] text-text-primary'>
										{item.title}
									</div>
									{item.author && (
										<div className='mt-0.5 text-[13px] text-text-tertiary'>by {item.author}</div>
									)}
								</>
							)}
							<div className='mt-1 flex flex-col gap-2'>
								<p className='text-[13px] leading-relaxed text-text-secondary'>
									{cycle?.details || '—'}
									{cycle?.state ? (
										<span className='text-text-tertiary'> · {cycle.state}</span>
									) : null}
								</p>
								<ProgressBar value={progress} />
							</div>
						</div>
						{showHeader && showDownloads && (
							<span className='inline-flex shrink-0 items-center gap-1 rounded-md border border-border-secondary bg-bg-quaternary px-2 py-1 font-mono text-[11px] text-text-secondary select-none'>
								<Download size={10} className='text-text-tertiary' />
								{downloads.toLocaleString()}
							</span>
						)}
					</div>
				</div>
			</div>
		)
	}

	const cycles = (data.statusCycles as { text?: string; state?: string }[]) ?? []
	const maxLen = cycles.length || 1
	const idx = maxLen ? tick % maxLen : 0
	const cycle = cycles[idx] ?? {}
	const progress = Math.round(((idx + 1) / maxLen) * 100)
	const downloads =
		typeof item.downloads === 'number'
			? item.downloads
			: parseInt(String((item as any).downloads ?? '0')) || 0

	return (
		<div className='overflow-hidden rounded-xl border border-border bg-bg-secondary p-5'>
			<div className='flex items-center gap-3'>
				<div className='size-14 shrink-0 overflow-hidden rounded-xl border border-border bg-bg-elevated'>
					<img
						src={item.authorAvatar || '/logo.png'}
						alt=''
						width={56}
						height={56}
						className='size-full object-cover'
						onError={e => {
							;(e.target as HTMLImageElement).src = '/logo.png'
						}}
					/>
				</div>
				<div className='min-w-0 flex-1'>
					{showHeader && (
						<>
							<div className='truncate text-[15px] leading-tight font-semibold tracking-[-0.015em] text-text-primary'>
								{item.title}
							</div>
							{item.author && (
								<div className='mt-0.5 text-[13px] text-text-tertiary'>by {item.author}</div>
							)}
						</>
					)}
					<div className='mt-1 flex flex-col gap-2'>
						<p className='text-[13px] leading-relaxed text-text-secondary'>{cycle.text || '—'}</p>
						<ProgressBar value={progress} />
					</div>
				</div>
				{showHeader && showDownloads && (
					<span className='inline-flex shrink-0 items-center gap-1 rounded-md border border-border-secondary bg-bg-quaternary px-2 py-1 font-mono text-[11px] text-text-secondary select-none'>
						<Download size={10} className='text-text-tertiary' />
						{downloads.toLocaleString()}
					</span>
				)}
			</div>
		</div>
	)
}

function DownloadJsonButton({ id, kind }: { id: string; kind: Kind }) {
	const [st, setSt] = useState<'idle' | 'loading' | 'error'>('idle')
	const handle = async () => {
		setSt('loading')

		try {
			const res = await fetch(`/api/v1/configs/${id}/download?kind=${kind}`)

			if (!res.ok) throw new Error()

			const blob = await res.blob()
			const url = URL.createObjectURL(blob)
			const a = document.createElement('a')

			a.href = url
			a.download = `${id}.json`
			document.body.appendChild(a)
			a.click()
			a.remove()
			URL.revokeObjectURL(url)
			setSt('idle')
		} catch {
			setSt('error')
			setTimeout(() => setSt('idle'), 2000)
		}

		fetch('/api/v1/analytics/configs', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ type: `${kind}_download`, id }),
		}).catch(() => {})
	}

	return (
		<button
			type='button'
			onClick={handle}
			disabled={st === 'loading'}
			className='group inline-flex h-9 w-full items-center justify-between gap-2 rounded-lg border border-border bg-bg-secondary px-3 text-[13px] font-medium text-text-secondary transition-all duration-100 hover:border-border-secondary hover:bg-bg-tertiary hover:text-text disabled:pointer-events-none disabled:opacity-40'
		>
			<span>{st === 'loading' ? 'Downloading…' : st === 'error' ? 'Error' : 'Download JSON'}</span>
			<Download
				size={13}
				className='shrink-0 text-text-muted transition-colors duration-100 group-hover:text-text-secondary'
			/>
		</button>
	)
}

function CopyJsonButton({ id, kind }: { id: string; kind: Kind }) {
	const [st, setSt] = useState<'idle' | 'copied' | 'error'>('idle')
	const handle = async () => {
		try {
			const res = await fetch(`/api/v1/configs/${id}/copy?kind=${kind}`)

			if (!res.ok) throw new Error()

			const data = await res.json()

			await navigator.clipboard.writeText(JSON.stringify(data, null, 2))
			setSt('copied')
			setTimeout(() => setSt('idle'), 2000)
		} catch {
			setSt('error')
			setTimeout(() => setSt('idle'), 2000)
		}

		fetch('/api/v1/analytics/configs', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ type: `${kind}_download`, id }),
		}).catch(() => {})
	}

	return (
		<button
			type='button'
			onClick={handle}
			className='group inline-flex h-9 w-full items-center justify-between gap-2 rounded-lg border border-border bg-bg-secondary px-3 text-[13px] font-medium text-text-secondary transition-all duration-100 hover:border-border-secondary hover:bg-bg-tertiary hover:text-text'
		>
			<span>{st === 'copied' ? 'Copied!' : st === 'error' ? 'Error' : 'Copy JSON'}</span>
			{st === 'copied' ? (
				<Check size={13} className='shrink-0 text-[var(--color-green)]' />
			) : (
				<Copy
					size={13}
					className='shrink-0 text-text-muted transition-colors duration-100 group-hover:text-text-secondary'
				/>
			)}
		</button>
	)
}

function StructureSection({
	title,
	count,
	children,
}: {
	title: string
	count: number
	children: React.ReactNode
}) {
	const [open, setOpen] = useState(false)

	return (
		<div className='border-t border-border'>
			<button
				type='button'
				onClick={() => setOpen(o => !o)}
				className='flex w-full items-center justify-between gap-4 py-3.5 text-left transition-colors duration-100 hover:text-text'
			>
				<div className='flex items-center gap-2'>
					<ChevronDown
						size={13}
						className={`shrink-0 text-text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
					/>
					<span className='text-[13px] font-medium text-text-secondary'>{title}</span>
				</div>
				<span className='font-mono text-[11px] text-text-muted tabular-nums'>{count}</span>
			</button>
			{open && <div className='pb-4'>{children}</div>}
		</div>
	)
}

function CycleRow({
	badge,
	primary,
	secondary,
}: {
	badge: string
	primary: string
	secondary?: string
}) {
	return (
		<div className='flex items-start gap-3 py-2'>
			<span className='shrink-0 rounded border border-border bg-bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-text-muted'>
				{badge}
			</span>
			<div className='min-w-0'>
				<div className='truncate text-[13px] text-text'>{primary || '—'}</div>
				{secondary && (
					<div className='mt-0.5 truncate text-[11px] text-text-tertiary'>{secondary}</div>
				)}
			</div>
		</div>
	)
}

function PresenceStructure({ data }: { data: ConfigData }) {
	const cycles = data.cycles ?? []
	const images = data.imageCycles ?? []
	const buttons = data.buttonPairs ?? []

	return (
		<>
			<StructureSection title='Cycles' count={cycles.length}>
				{cycles.length ? (
					<div className='divide-y divide-border'>
						{cycles.map((c, i) => (
							<CycleRow
								key={i}
								badge={`${i + 1}/${cycles.length}`}
								primary={c.details}
								secondary={c.state}
							/>
						))}
					</div>
				) : (
					<p className='py-2 text-[13px] text-text-tertiary'>No cycles</p>
				)}
			</StructureSection>
			<StructureSection title='Images' count={images.length}>
				{images.length ? (
					<div className='divide-y divide-border'>
						{images.map((img, i) => (
							<CycleRow key={i} badge={`${i + 1}/${images.length}`} primary={img.largeImage} />
						))}
					</div>
				) : (
					<p className='py-2 text-[13px] text-text-tertiary'>No images</p>
				)}
			</StructureSection>
			<StructureSection title='Buttons' count={buttons.length}>
				{buttons.length ? (
					<div className='divide-y divide-border'>
						{buttons.map((b, i) => (
							<div key={i}>
								<CycleRow
									badge={`${i + 1}/${buttons.length}`}
									primary={b.label1}
									secondary={b.url1}
								/>
								{b.label2 && b.url2 && <CycleRow badge='2' primary={b.label2} secondary={b.url2} />}
							</div>
						))}
					</div>
				) : (
					<p className='py-2 text-[13px] text-text-tertiary'>No buttons</p>
				)}
			</StructureSection>
		</>
	)
}

function StatusStructureSec({ cycles }: { cycles: { text?: string; state?: string }[] }) {
	return (
		<StructureSection title='Status cycles' count={cycles.length}>
			{cycles.length ? (
				<div className='divide-y divide-border'>
					{cycles.map((c, i) => (
						<CycleRow
							key={i}
							badge={`${i + 1}/${cycles.length}`}
							primary={c.text ?? ''}
							secondary={c.state}
						/>
					))}
				</div>
			) : (
				<p className='py-2 text-[13px] text-text-tertiary'>No cycles</p>
			)}
		</StructureSection>
	)
}

function MetaRow({ label, value }: { label: string; value: string }) {
	return (
		<div className='flex items-center justify-between gap-4 py-2.5'>
			<span className='text-[13px] text-text-tertiary'>{label}</span>
			<span className='font-mono text-[13px] font-medium text-text-secondary tabular-nums'>
				{value}
			</span>
		</div>
	)
}

function DetailSkeleton() {
	return (
		<div className='mx-auto w-full max-w-[var(--homepage-max-width)] px-5 pt-28 pb-24 sm:px-[var(--homepage-padding-inset)] sm:pt-32'>
			<div className='mb-5 h-3 w-28 animate-pulse rounded bg-bg-tertiary' />
			<div className='flex items-start gap-4'>
				<div className='size-14 shrink-0 animate-pulse rounded-xl bg-bg-tertiary' />
				<div className='flex-1'>
					<div className='h-8 w-2/3 animate-pulse rounded bg-bg-tertiary' />
					<div className='mt-2 h-3.5 w-1/3 animate-pulse rounded bg-bg-tertiary' />
				</div>
			</div>
			<div className='my-8 h-px bg-border' />
			<div className='grid grid-cols-1 gap-8 lg:grid-cols-[1fr_272px]'>
				<div className='flex flex-col gap-5'>
					<div className='h-[140px] animate-pulse rounded-xl bg-bg-tertiary' />
					<div className='h-32 animate-pulse rounded-xl bg-bg-tertiary' />
				</div>
				<div className='flex flex-col gap-3'>
					{Array.from({ length: 4 }).map((_, i) => (
						<div key={i} className='h-9 animate-pulse rounded-lg bg-bg-tertiary' />
					))}
				</div>
			</div>
		</div>
	)
}

type Props = { kind: 'presence'; itemId: string } | { kind: 'status'; itemId: string }

export function ItemDetails({ kind, itemId }: Props) {
	const [item, setItem] = useState<Config | Status | null>(null)
	const [tick, setTick] = useState(0)
	const [loading, setLoading] = useState(true)
	const [deleted, setDeleted] = useState(false)
	const [deleting, setDeleting] = useState(false)
	const [openState, setOpenState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
	const [openLink, setOpenLink] = useState('')
	const [openExpiry, setOpenExpiry] = useState(0)
	const [openError, setOpenError] = useState('')

	const { data: session } = useSession()

	useEffect(() => {
		if (!openLink || !openExpiry) return

		const t = window.setTimeout(
			() => {
				setOpenLink('')
				setOpenExpiry(0)
				setOpenState('idle')
			},
			Math.max(0, openExpiry - Date.now())
		)

		return () => window.clearTimeout(t)
	}, [openLink, openExpiry])

	useEffect(() => {
		let cancelled = false

		const load = async () => {
			try {
				const res = await fetch(`/api/v1/configs/${itemId}?kind=${kind}`)

				if (!res.ok) {
					if (!cancelled) {
						setItem(null)
						setDeleted(res.status === 404)
					}

					return
				}

				if (!cancelled) setItem(await res.json())
			} finally {
				if (!cancelled) setLoading(false)
			}
		}

		const refetch = async () => {
			try {
				const res = await fetch(`/api/v1/configs/${itemId}?kind=${kind}`)

				if (!res.ok) {
					if (!cancelled && res.status === 404) {
						setItem(null)
						setDeleted(true)
					}

					return
				}

				if (!cancelled) setItem(await res.json())
			} catch {}
		}

		load()

		const dlKind = kind === 'presence' ? 'presence_download' : 'status_download'
		const unsub = onValue(ref(db, 'activity'), snapshot => {
			if (cancelled) return

			const val = snapshot.val() as {
				configs?: { ts: number; kind: string; configId: string; type: string }
				downloads?: { ts: number; kind: string; configId: string }
			} | null

			if (!val) return

			const now = Date.now()
			const fresh = (ts?: number) => typeof ts === 'number' && now - ts <= 10000
			const cp = val.configs
			const dp = val.downloads
			const pid = dp?.configId || cp?.configId

			if (!pid || pid !== itemId) return

			if (cp && fresh(cp.ts) && cp.kind === 'deleted' && cp.type === kind) {
				setItem(null)
				setDeleted(true)

				return
			}

			if (
				(cp && fresh(cp.ts) && cp.kind === 'created' && cp.type === kind) ||
				(dp && fresh(dp.ts) && dp.kind === dlKind)
			)
				refetch()
		})

		const interval = setInterval(() => setTick(p => p + 1), 3000)

		return () => {
			cancelled = true
			unsub()
			clearInterval(interval)
		}
	}, [itemId, kind])

	const isOwn = useMemo(() => {
		if (!item || !session?.user?.id || !session.user.name) return false

		if ((item as any).isOwn === true) return true

		const tag = String(item.authorTag ?? '').padStart(4, '0')

		return session.user.id.startsWith(tag) && session.user.name === item.author
	}, [item, session?.user?.id, session?.user?.name])

	const handleOpenInApp = async () => {
		if (!item || openState === 'loading') return

		setOpenState('loading')
		setOpenError('')
		const ctrl = new AbortController()
		const timeout = window.setTimeout(() => ctrl.abort(), 15000)

		try {
			const res = await fetch('/api/action/ticket', {
				method: 'POST',
				credentials: 'same-origin',
				cache: 'no-store',
				headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
				body: JSON.stringify({
					kind: kind === 'presence' ? 'import-config' : 'import-status',
					id: item.id,
				}),
				signal: ctrl.signal,
			})

			if (!res.ok) throw new Error(res.status === 404 ? 'Not found.' : 'Could not prepare link.')

			const data = (await res.json()) as { deepLink?: unknown; expiresIn?: unknown }

			if (typeof data.deepLink !== 'string' || !data.deepLink.startsWith('voidpresence://action?'))
				throw new Error('Invalid link.')

			if (typeof data.expiresIn !== 'number' || data.expiresIn <= 0)
				throw new Error('Invalid expiry.')

			setOpenLink(data.deepLink)
			setOpenExpiry(Date.now() + data.expiresIn * 1000)
			setOpenState('ready')
			window.location.assign(data.deepLink)
		} catch (err) {
			setOpenError(
				err instanceof Error && err.name === 'AbortError'
					? 'Timed out.'
					: err instanceof Error
						? err.message
						: 'Failed.'
			)
			setOpenState('error')
		} finally {
			window.clearTimeout(timeout)
		}

		fetch('/api/v1/analytics/configs', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ type: `${kind}_download`, id: item.id }),
		}).catch(() => {})
	}

	const handleDelete = async () => {
		if (!item || !isOwn || deleting) return

		setDeleting(true)

		try {
			const res = await fetch(
				`/api/v1/configs/${encodeURIComponent(String(item.id))}/delete?kind=${kind}`,
				{ method: 'DELETE' }
			)

			if (!res.ok) {
				const d = await res.json().catch(() => null)

				throw new Error(d?.message || 'Failed')
			}

			setDeleted(true)
			setItem(null)
		} catch {
		} finally {
			setDeleting(false)
		}
	}

	const backHref = kind === 'presence' ? '/presence' : '/statuses'
	const backLabel = kind === 'presence' ? 'Presences' : 'Statuses'

	if (loading) return <DetailSkeleton />

	if (!item || deleted) {
		return (
			<div className='mx-auto w-full max-w-[var(--homepage-max-width)] px-5 pt-28 pb-24 sm:px-[var(--homepage-padding-inset)] sm:pt-32'>
				<a
					href={backHref}
					className='inline-flex items-center gap-1.5 text-[13px] text-text-tertiary transition-colors duration-100 hover:text-text'
				>
					<span>←</span>
					<span>{backLabel}</span>
				</a>
				<h1 className='mt-5 text-[28px] font-semibold tracking-[-0.015em] text-text-primary sm:text-[36px]'>
					{deleted ? 'Deleted' : 'Not found'}
				</h1>
				<p className='mt-2 text-[14px] text-text-secondary'>
					{deleted ? 'This item was deleted.' : 'This item may have been removed.'}
				</p>
			</div>
		)
	}

	const profileHref = `/profile/${encodeURIComponent(item.author)}?tag=${encodeURIComponent(String(item.authorTag ?? '').padStart(4, '0'))}`
	const openLabel =
		openState === 'loading'
			? 'Preparing…'
			: openState === 'error'
				? 'Try again'
				: openLink
					? 'Open again'
					: 'Open in app'

	return (
		<div className='mx-auto w-full max-w-[var(--homepage-max-width)] px-5 pt-28 pb-24 sm:px-[var(--homepage-padding-inset)] sm:pt-32'>
			<nav className='flex items-center gap-2 text-[13px] text-text-muted'>
				<a href={backHref} className='transition-colors duration-100 hover:text-text-secondary'>
					{backLabel}
				</a>
				<span>/</span>
				<span className='truncate text-text-tertiary'>{item.title}</span>
			</nav>

			<div className='mt-5 flex items-start gap-4'>
				<div className='size-14 shrink-0 overflow-hidden rounded-xl border border-border bg-bg-elevated'>
					<img
						src={item.authorAvatar || '/logo.png'}
						alt=''
						width={56}
						height={56}
						className='size-full object-cover'
						onError={e => {
							;(e.target as HTMLImageElement).src = '/logo.png'
						}}
					/>
				</div>
				<div>
					<h1 className='text-[26px] leading-tight font-semibold tracking-[-0.02em] text-text-primary sm:text-[32px]'>
						{item.title}
					</h1>
					<a
						href={profileHref}
						className='mt-1 inline-block text-[13px] text-text-tertiary transition-colors duration-100 hover:text-text-secondary'
					>
						by {item.author}
						<span className='ml-1 font-mono text-text-muted'>
							#{String(item.authorTag ?? '').padStart(4, '0')}
						</span>
					</a>
				</div>
			</div>

			<div className='my-8 h-px bg-border' />

			<div className='grid grid-cols-1 gap-8 lg:grid-cols-[1fr_272px]'>
				<div className='flex flex-col gap-8'>
					<PreviewCard item={item} tick={tick} showDownloads={false} showHeader={false} />

					<div>
						<p className='mb-3 text-[11px] font-semibold tracking-widest text-text-muted uppercase'>
							Config structure
						</p>
						{kind === 'presence' ? (
							<PresenceStructure data={(item as Config).configData} />
						) : (
							<StatusStructureSec cycles={(item as Status).configData?.statusCycles ?? []} />
						)}
						<div className='border-t border-border' />
					</div>
				</div>

				<aside className='flex flex-col gap-4'>
					<div className='flex flex-col gap-2'>
						<button
							type='button'
							disabled={openState === 'loading'}
							onClick={() => void handleOpenInApp()}
							className='inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-[#e5e5e6] px-4 text-[13px] font-semibold text-[#09090a] transition-all duration-100 hover:bg-white active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50'
						>
							{openState !== 'loading' && <Zap size={13} className='shrink-0' />}
							{openLabel}
						</button>
						{openState === 'error' && openError && (
							<p className='text-[11px] text-[var(--color-red)]'>{openError}</p>
						)}
					</div>

					<div className='flex flex-col gap-1.5'>
						<DownloadJsonButton id={item.id} kind={kind} />
						<CopyJsonButton id={item.id} kind={kind} />
					</div>

					<div className='h-px bg-border' />

					<div>
						<p className='mb-1 text-[11px] font-semibold tracking-widest text-text-muted uppercase'>
							Details
						</p>
						<div className='divide-y divide-border'>
							<MetaRow label='Downloads' value={item.downloads.toLocaleString()} />
							{kind === 'presence' && (
								<>
									<MetaRow
										label='Images'
										value={String((item as Config).configData?.imageCycles?.length ?? 0)}
									/>
									<MetaRow
										label='Cycles'
										value={String((item as Config).configData?.cycles?.length ?? 0)}
									/>
									<MetaRow
										label='Buttons'
										value={String((item as Config).configData?.buttonPairs?.length ?? 0)}
									/>
								</>
							)}
						</div>
					</div>

					{isOwn && (
						<>
							<div className='h-px bg-border' />
							<button
								type='button'
								onClick={handleDelete}
								disabled={deleting}
								className='inline-flex h-9 w-full items-center justify-between rounded-lg border border-[color-mix(in_srgb,var(--color-red)_25%,transparent)] bg-bg-secondary px-3 text-[13px] font-medium text-[var(--color-red)] transition-all duration-100 hover:border-[color-mix(in_srgb,var(--color-red)_40%,transparent)] hover:bg-[color-mix(in_srgb,var(--color-red)_6%,var(--color-bg-secondary))] disabled:pointer-events-none disabled:opacity-50'
							>
								<span>{deleting ? 'Deleting…' : 'Delete'}</span>
								<Trash2 size={13} />
							</button>
						</>
					)}
				</aside>
			</div>
		</div>
	)
}
