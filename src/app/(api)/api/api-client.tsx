'use client'

import ChangelogClient from '@/app/(site)/download/changelog-client'
import { InfoBox } from '@/components/status-info/info-box'
import { PanelLayout } from '@components/panel-layout'
import { Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import styles from '../../(site)/presence/presence.module.scss'
import apiStyles from './api.module.scss'

export type ApiGroupType =
	| 'presence'
	| 'statuses'
	| 'auth'
	| 'internal'
	| 'authors'
	| 'configs'
	| 'github'
	| 'users'
	| 'analytics'
	| 'status'

export interface ApiEndpoint {
	id: string
	method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
	path: string
	title: string
	description: string
	group: ApiGroupType
	authRequired?: boolean
	hasExample?: boolean
	hasChangelog?: boolean
	samplePayload?: unknown
	fetchPayload?: string
}

interface ApiSectionBaseProps {
	left: React.ReactNode
	right: React.ReactNode
	endpoints: ApiEndpoint[]
	basePath: string
	title: string
}

type DocsClientProps = {
	initialEndpoints: ApiEndpoint[]
}

function filterEndpoints(list: ApiEndpoint[], term: string) {
	const q = term.toLowerCase()

	if (!q) return list

	return list.filter(endpoint => {
		const path = endpoint.path.toLowerCase()
		const title = endpoint.title.toLowerCase()
		const desc = endpoint.description.toLowerCase()
		const method = endpoint.method.toLowerCase()

		return path.includes(q) || title.includes(q) || desc.includes(q) || method.includes(q)
	})
}

export function ApiDocsClient({ initialEndpoints }: DocsClientProps) {
	const [searchTerm, setSearchTerm] = useState('')

	const filteredEndpoints = useMemo(
		() => filterEndpoints(initialEndpoints, searchTerm),
		[initialEndpoints, searchTerm]
	)

	const totalCount = initialEndpoints.length

	const left = (
		<>
			<InfoBox
				title='API overview'
				lines={[
					'Use these HTTP endpoints to fetch presence configs and status cycles directly from Void Presence.',
					'All responses are JSON and designed to be copy-pastable into your own tools or scripts.',
				]}
			/>
			<InfoBox
				variant='secondary'
				title='API resources'
				lines={[
					'Endpoints cover presence configs, status cycles and authentication helpers.',
					'Use them from your own tools or backend services to integrate with Void Presence.',
				]}
			/>
			<InfoBox
				variant='secondary'
				title='Authentication'
				lines={[
					'Most public endpoints do not require authentication.',
					'You can inspect all HTTP API references directly in the web source.',
				]}
				linkHref='https://github.com/Devollox/void-web/tree/main/src/app/(api)/api'
				linkLabel='View API references on GitHub'
			/>
			<InfoBox
				variant='muted'
				title='Rate limits & usage'
				lines={[
					'Avoid polling these endpoints aggressively from public clients.',
					'Prefer calling them from your own backend or tools when possible.',
				]}
			/>
		</>
	)

	const right = (
		<>
			<div className={styles.themes_left_side}>
				<form className={styles.search_container} onSubmit={e => e.preventDefault()}>
					<Search className={styles.search_icon} />
					<input
						className={styles.search}
						type='text'
						placeholder='Search by path, title or description...'
						name='q'
						value={searchTerm}
						onChange={e => setSearchTerm(e.target.value)}
					/>
					{searchTerm && (
						<button
							type='button'
							className={styles.search_clear_btn}
							onClick={() => setSearchTerm('')}
						>
							<X size={16} />
						</button>
					)}
				</form>

				<div className={styles.stats_summary}>
					<span>
						{filteredEndpoints.length} endpoints found
						{searchTerm && ` (of ${totalCount})`}
					</span>
				</div>
			</div>
		</>
	)

	return (
		<>
			<div className={styles.themes_right_side}>
				<ApiSectionBase
					left={left}
					right={right}
					title='API endpoints'
					basePath='/api'
					endpoints={filteredEndpoints}
				/>
			</div>
		</>
	)
}

const methodStyles: Record<ApiEndpoint['method'], string | undefined> = {
	POST: apiStyles.dot_nightly,
	GET: apiStyles.dot_stable,
	DELETE: apiStyles.dot_broken,
	PUT: apiStyles.dot_prerelease,
	PATCH: apiStyles.dot_alpha,
}

function getDotClass(method: ApiEndpoint['method']): string {
	return methodStyles[method] ?? apiStyles.dot_eol ?? ''
}

function ApiCardItem({ endpoint }: { endpoint: ApiEndpoint }) {
	const [open, setOpen] = useState(false)
	const [copied, setCopied] = useState(false)
	const dotClass = getDotClass(endpoint.method)

	const API_ORIGIN_V0 = 'https://voidpresence.com'
	const API_ORIGIN_VX = 'https://api.voidpresence.com'

	function getApiOrigin(path: string) {
		const match = path.match(/^\/v(\d+)\//)

		if (match && match[1] && match[1] !== '0') {
			return API_ORIGIN_VX
		}

		return API_ORIGIN_V0
	}

	const origin = getApiOrigin(endpoint.path)
	const fullUrl = `${origin}${endpoint.path}`

	const handleCardToggle = () => {
		setOpen(prev => !prev)
	}

	const handleCopyUrl = async (e: React.MouseEvent) => {
		e.preventDefault()
		e.stopPropagation()

		try {
			await navigator.clipboard.writeText(fullUrl)
			setCopied(true)
			setTimeout(() => setCopied(false), 2000)
		} catch {}
	}

	const resultNotes =
		endpoint.samplePayload != null
			? '```json\n' + JSON.stringify(endpoint.samplePayload, null, 2) + '\n```'
			: ''

	const fetchNotes =
		endpoint.fetchPayload != null ? '```ts\n' + endpoint.fetchPayload + '\n```' : ''

	return (
		<li className={apiStyles.api_item}>
			<div className={apiStyles.api_card} onClick={handleCardToggle} style={{ cursor: 'pointer' }}>
				<div className={apiStyles.api_card_top}>
					<div className={apiStyles.api_card_left}>
						<div className={apiStyles.api_row}>
							<span className={apiStyles.api_path}>{endpoint.path}</span>
							<span className={apiStyles.api_method_badge}>{endpoint.method}</span>
						</div>
					</div>

					<div className={apiStyles.api_row}>
						<span className={apiStyles.api_card_date}>
							{endpoint.authRequired ? 'Auth required' : 'Public'}
						</span>
					</div>
				</div>

				<div className={apiStyles.api_card_meta}>
					<div className={apiStyles.electron_row}>
						<div className={apiStyles.dot_wrap}>
							<span className={`${apiStyles.dot} ${dotClass}`} />
						</div>
						<span className={apiStyles.electron_versions}>{endpoint.title}</span>
					</div>
					<span className={apiStyles.api_card_meta_item}>{endpoint.description}</span>
				</div>

				<div
					className={
						open
							? `${apiStyles.api_card_details} ${apiStyles.api_card_details_open}`
							: apiStyles.api_card_details
					}
				>
					<div className={apiStyles.api_card_meta}>
						<div className={apiStyles.api_row} style={{ justifyContent: 'v-between' }}>
							<div style={{ minWidth: 0 }}>
								<div
									onClick={handleCopyUrl}
									className={apiStyles.api_card_meta_item}
									style={{ fontFamily: 'monospace' }}
								>
									{fullUrl} {copied ? 'Copied!' : 'Copy URL'}
								</div>
							</div>
						</div>

						<div className={apiStyles.api_row}>
							<span className={apiStyles.api_card_meta_item}>JSON response</span>
							{endpoint.hasExample && (
								<span className={apiStyles.api_card_meta_item}>Has example</span>
							)}
						</div>
					</div>

					{(fetchNotes || resultNotes) && (
						<div className={apiStyles.release_card_changelog} onClick={e => e.stopPropagation()}>
							{fetchNotes && (
								<>
									<ChangelogClient
										release={{
											version: '',
											date: '',
											notes: fetchNotes,
											assets: [],
											versionType: 'apiBody',
										}}
									/>
									<div style={{ marginTop: 8, fontSize: 12, color: '#888' }} />
								</>
							)}
							{resultNotes && (
								<ChangelogClient
									release={{
										version: '',
										date: '',
										notes: resultNotes,
										assets: [],
										versionType: 'api',
									}}
								/>
							)}
						</div>
					)}
				</div>
			</div>
		</li>
	)
}

function renderGroupedEndpoints(list: ApiEndpoint[]) {
	const groups: Record<ApiGroupType, ApiEndpoint[]> = {
		presence: [],
		statuses: [],
		auth: [],
		internal: [],
		authors: [],
		configs: [],
		github: [],
		users: [],
		analytics: [],
		status: [],
	}

	for (const ep of list) {
		groups[ep.group].push(ep)
	}

	const entries = Object.entries(groups).filter(([, items]) => items.length > 0)

	return entries.map(([groupKey, items], idx) => {
		const group = groupKey as ApiGroupType
		const isLast = idx === entries.length - 1

		return (
			<div key={group} style={{ marginBottom: isLast ? 0 : 16 }}>
				<ul className={apiStyles.api_list}>
					{items.map(endpoint => (
						<ApiCardItem key={endpoint.id} endpoint={endpoint} />
					))}
				</ul>
			</div>
		)
	})
}

export function ApiSectionBase({ left, right, endpoints, title }: ApiSectionBaseProps) {
	const v3Endpoints = endpoints.filter(ep => ep.path.startsWith('/v3/'))
	const v2Endpoints = endpoints.filter(ep => ep.path.startsWith('/v2/'))
	const v1Endpoints = endpoints.filter(ep => ep.path.startsWith('/v1/'))
	const legacyEndpoints = endpoints.filter(ep => !ep.path.match(/^\/v\d+\//))

	return (
		<PanelLayout
			left={left}
			right={
				<section className={apiStyles.page_section}>
					{right}
					<div className='overflow-hidden rounded-lg border border-border bg-bg-secondary'>
						<div className='flex flex-col gap-4 p-5'>
							{v3Endpoints.length > 0 && (
								<>
									<div className='flex items-center justify-between'>
										<h3 className={apiStyles.preview_title}>{title}</h3>
										<div className='inline-flex items-center rounded-full border border-border bg-bg-elevated px-3 py-0.5'>
											<span className='font-mono text-[12px] text-text-secondary'>v3</span>
										</div>
									</div>
									{renderGroupedEndpoints(v3Endpoints)}
								</>
							)}

							{v2Endpoints.length > 0 && (
								<>
									<div className='flex items-center justify-between'>
										<h3 className={apiStyles.preview_title}>{title}</h3>
										<div className='inline-flex items-center rounded-full border border-border bg-bg-elevated px-3 py-0.5'>
											<span className='font-mono text-[12px] text-text-secondary'>v2</span>
										</div>
									</div>
									{renderGroupedEndpoints(v2Endpoints)}
								</>
							)}

							{v1Endpoints.length > 0 && (
								<>
									<div className='flex items-center justify-between'>
										<h3 className={apiStyles.preview_title} />
										<div className='inline-flex items-center rounded-full border border-border bg-bg-elevated px-3 py-0.5'>
											<span className='font-mono text-[12px] text-text-secondary'>v1</span>
										</div>
									</div>
									{renderGroupedEndpoints(v1Endpoints)}
								</>
							)}

							{legacyEndpoints.length > 0 && (
								<>
									<div className='flex items-center justify-between'>
										<h3 className={apiStyles.preview_title} />
										<div className='inline-flex items-center rounded-full border border-border bg-bg-elevated px-3 py-0.5'>
											<span className='font-mono text-[12px] text-text-secondary'>v0</span>
										</div>
									</div>
									{renderGroupedEndpoints(legacyEndpoints)}
								</>
							)}

							<p className={apiStyles.release_footer_note}>
								All endpoints respond with JSON and follow the same structure as your presence and
								status configs.
							</p>
						</div>
					</div>
				</section>
			}
		/>
	)
}
