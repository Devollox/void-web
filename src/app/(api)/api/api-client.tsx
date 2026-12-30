'use client'

import { SearchBar } from '@/components/ui/search-bar'
import type { ScannedEndpoint } from '@/lib/api-scanner'
import { Check, ChevronDown, Copy } from 'lucide-react'
import { useMemo, useState } from 'react'

export type ApiEndpoint = ScannedEndpoint

const API_ORIGIN_V0 = 'https://voidpresence.com'
const API_ORIGIN_VX = 'https://api.voidpresence.com'

function getApiOrigin(p: string) {
	const m = p.match(/^\/v(\d+)\//)

	return m && m[1] && m[1] !== '0' ? API_ORIGIN_VX : API_ORIGIN_V0
}

const methodStyles: Record<ApiEndpoint['method'], string> = {
	GET: 'text-[var(--color-green)] border-[color-mix(in_srgb,var(--color-green)_20%,transparent)] bg-[color-mix(in_srgb,var(--color-green)_8%,transparent)]',
	POST: 'text-[var(--color-accent)] border-[color-mix(in_srgb,var(--color-accent)_20%,transparent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,transparent)]',
	DELETE:
		'text-[var(--color-red)] border-[color-mix(in_srgb,var(--color-red)_20%,transparent)] bg-[color-mix(in_srgb,var(--color-red)_8%,transparent)]',
	PATCH:
		'text-[var(--color-warn)] border-[color-mix(in_srgb,var(--color-warn)_20%,transparent)] bg-[color-mix(in_srgb,var(--color-warn)_8%,transparent)]',
	PUT: 'text-text-secondary border-border bg-bg-tertiary',
}

function filter(list: ApiEndpoint[], term: string) {
	const q = term.toLowerCase()

	if (!q) return list

	return list.filter(e => e.path.toLowerCase().includes(q) || e.method.toLowerCase().includes(q))
}

function CopyButton({ url }: { url: string }) {
	const [copied, setCopied] = useState(false)

	return (
		<button
			type='button'
			className='inline-flex items-center gap-1.5 rounded-lg border border-border bg-bg-tertiary px-2.5 py-1 font-mono text-[11px] text-text-tertiary transition-colors hover:border-border-secondary hover:text-text-secondary'
			onClick={async e => {
				e.stopPropagation()

				try {
					await navigator.clipboard.writeText(url)
					setCopied(true)
					setTimeout(() => setCopied(false), 2000)
				} catch {}
			}}
		>
			{copied ? <Check size={12} /> : <Copy size={12} />}
			{copied ? 'Copied' : 'Copy URL'}
		</button>
	)
}

function ApiCard({ endpoint }: { endpoint: ApiEndpoint }) {
	const [open, setOpen] = useState(false)
	const fullUrl = `${getApiOrigin(endpoint.path)}${endpoint.path}`

	return (
		<div className='overflow-hidden rounded-lg border border-border bg-bg-secondary transition-colors hover:border-border-secondary'>
			<button
				type='button'
				className='flex w-full items-center gap-3 px-4 py-3 text-left'
				onClick={() => setOpen(p => !p)}
				aria-expanded={open}
			>
				<span
					className={`inline-flex h-5 shrink-0 items-center rounded border px-1.5 font-mono text-[10px] font-semibold tracking-wide ${methodStyles[endpoint.method]}`}
				>
					{endpoint.method}
				</span>

				<span className='min-w-0 flex-1 font-mono text-[13px] break-all text-text-primary'>
					{endpoint.path}
				</span>

				<span
					className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] ${
						endpoint.authRequired
							? 'border-[color-mix(in_srgb,var(--color-warn)_25%,transparent)] bg-[color-mix(in_srgb,var(--color-warn)_8%,transparent)] text-[var(--color-warn)]'
							: 'border-[color-mix(in_srgb,var(--color-green)_25%,transparent)] bg-[color-mix(in_srgb,var(--color-green)_8%,transparent)] text-[var(--color-green)]'
					}`}
				>
					{endpoint.authRequired ? 'Auth' : 'Public'}
				</span>

				<ChevronDown
					size={13}
					className={`shrink-0 text-text-muted transition-transform ${open ? 'rotate-180' : ''}`}
				/>
			</button>

			{open && (
				<div className='flex items-center justify-between gap-3 border-t border-border bg-bg px-4 py-3'>
					<span className='font-mono text-[12px] break-all text-text-tertiary'>{fullUrl}</span>
					<CopyButton url={fullUrl} />
				</div>
			)}
		</div>
	)
}

function VersionSection({ label, endpoints }: { label: string; endpoints: ApiEndpoint[] }) {
	if (!endpoints.length) return null

	return (
		<div className='flex flex-col gap-2'>
			<div className='flex items-center gap-3'>
				<span className='font-mono text-[11px] font-semibold tracking-widest text-text-muted uppercase'>
					{label}
				</span>
				<div className='h-px flex-1 bg-border' />
			</div>
			{endpoints.map(e => (
				<ApiCard key={e.id} endpoint={e} />
			))}
		</div>
	)
}

export function ApiDocsClient({ initialEndpoints }: { initialEndpoints: ApiEndpoint[] }) {
	const [searchTerm, setSearchTerm] = useState('')
	const filtered = useMemo(
		() => filter(initialEndpoints, searchTerm),
		[initialEndpoints, searchTerm]
	)

	const v3 = filtered.filter(e => e.path.startsWith('/v3/'))
	const v2 = filtered.filter(e => e.path.startsWith('/v2/'))
	const v1 = filtered.filter(e => e.path.startsWith('/v1/'))
	const v0 = filtered.filter(e => !e.path.match(/^\/v\d+\//))

	return (
		<>
			<SearchBar
				value={searchTerm}
				onChange={setSearchTerm}
				placeholder='Search by path or method…'
				count={filtered.length}
				countLabel={searchTerm ? `of ${initialEndpoints.length}` : 'endpoints'}
			/>
			<div className='flex flex-col gap-6'>
				<VersionSection label='v3' endpoints={v3} />
				<VersionSection label='v2' endpoints={v2} />
				<VersionSection label='v1' endpoints={v1} />
				<VersionSection label='v0 / other' endpoints={v0} />
				<p className='text-[13px] text-text-muted'>
					Endpoints scanned automatically from route files. All responses are JSON.
				</p>
			</div>
		</>
	)
}
