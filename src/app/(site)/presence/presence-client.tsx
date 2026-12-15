'use client'

import { PresenceGrid } from '@/components/card-grid'
import { SearchBar } from '@/components/ui/search-bar'
import { type Config, db } from '@/services/firebase'
import { onValue, ref } from 'firebase/database'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { filterConfigs } from '../profile/profile-configs-client'

export type Props = {
	initialConfigs: Config[]
	initialSearchTerm: string
	initialTotal: number
	initialLimit: number
}

export function sortConfigs(configs: Config[]) {
	return [...configs].sort((a, b) => {
		const aD =
			typeof a.downloads === 'number' ? a.downloads : parseInt(String(a.downloads ?? '0')) || 0
		const bD =
			typeof b.downloads === 'number' ? b.downloads : parseInt(String(b.downloads ?? '0')) || 0

		return bD - aD
	})
}

export function ConfigsClient({
	initialConfigs,
	initialSearchTerm,
	initialTotal,
	initialLimit,
}: Props) {
	const [configs, setConfigs] = useState<Config[]>(initialConfigs)
	const [searchTerm, setSearchTerm] = useState(initialSearchTerm ?? '')
	const [limit] = useState(initialLimit)
	const [offset, setOffset] = useState(initialConfigs.length)
	const [loadingFirst, setLoadingFirst] = useState(initialConfigs.length === 0)
	const [hasMore, setHasMore] = useState(initialConfigs.length < initialTotal)
	const [loadingMore, setLoadingMore] = useState(false)

	const sentinelRef = useRef<HTMLDivElement | null>(null)
	const isFetchingRef = useRef(false)
	const configsRef = useRef<Config[]>(initialConfigs)
	const lastFetchTsRef = useRef<number>(0)

	useEffect(() => {
		configsRef.current = configs
	}, [configs])

	const setTopConfigs = useCallback(
		(items: Config[], total: number) => {
			setConfigs(items)
			setHasMore(items.length < total && items.length > 0 && items.length >= limit)
		},
		[limit]
	)

	const mergeConfigs = useCallback(
		(items: Config[], total?: number) => {
			setConfigs(prev => {
				const map = new Map(prev.map(c => [c.id, c]))

				for (const item of items) map.set(item.id, item)

				const merged = Array.from(map.values())

				if (typeof total === 'number')
					setHasMore(merged.length < total && items.length > 0 && items.length >= limit)

				return merged
			})
		},
		[limit]
	)

	const loadMore = useCallback(async () => {
		if (!hasMore || isFetchingRef.current) return

		isFetchingRef.current = true
		setLoadingMore(true)

		try {
			const res = await fetch('/api/v1/configs', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ kind: 'presence', offset, limit }),
			})

			if (!res.ok) return

			const data = (await res.json()) as {
				items: Config[]
				total: number
				offset: number
				limit: number
			}

			if (!data.items?.length) {
				setHasMore(false)

				return
			}

			mergeConfigs(data.items, data.total)
			setOffset(p => p + data.items.length)

			if (data.items.length < limit) setHasMore(false)
		} finally {
			setLoadingMore(false)
			isFetchingRef.current = false

			if (loadingFirst) setLoadingFirst(false)
		}
	}, [offset, limit, hasMore, loadingFirst, mergeConfigs])

	useEffect(() => {
		const el = sentinelRef.current

		if (!el) return

		const obs = new IntersectionObserver(
			e => {
				if (e[0]?.isIntersecting) loadMore()
			},
			{ rootMargin: '0px 0px 50% 0px', threshold: 0 }
		)

		obs.observe(el)

		return () => obs.disconnect()
	}, [loadMore])

	useEffect(() => {
		let cancelled = false

		const refetchById = async (id: string) => {
			const now = Date.now()

			if (now - lastFetchTsRef.current < 250) return

			lastFetchTsRef.current = now

			try {
				const res = await fetch(`/api/v1/configs/${id}?kind=presence`)

				if (!res.ok || cancelled) return

				const next = (await res.json()) as Config

				setConfigs(prev =>
					prev.map(c =>
						c.id === id
							? {
									...c,
									downloads: next.downloads,
									title: next.title,
									description: next.description,
								}
							: c
					)
				)
			} catch {}
		}

		const refetchTop = async () => {
			const now = Date.now()

			if (now - lastFetchTsRef.current < 250) return

			lastFetchTsRef.current = now

			try {
				const res = await fetch('/api/v1/configs', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ kind: 'presence', offset: 0, limit }),
				})

				if (!res.ok || cancelled) return

				const data = (await res.json()) as {
					items: Config[]
					total: number
					offset: number
					limit: number
				}

				if (!data.items?.length) return

				setTopConfigs(data.items, data.total)
				setOffset(data.items.length)

				if (data.items.length < limit) setHasMore(false)

				setLoadingFirst(false)
			} catch {}
		}

		const unsubscribe = onValue(ref(db, 'activity'), snapshot => {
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
			const id = dp?.configId || cp?.configId
			const inList = !!id && configsRef.current.some(c => c.id === id)

			if (dp && fresh(dp.ts) && dp.kind === 'presence_download' && id && inList) {
				refetchById(id)

				return
			}

			if (cp && fresh(cp.ts) && cp.kind === 'created' && cp.type === 'presence') {
				refetchTop()

				return
			}

			if (cp && fresh(cp.ts) && cp.kind === 'deleted' && cp.type === 'presence' && id) {
				if (!inList) {
					refetchTop()

					return
				}

				setConfigs(prev => prev.filter(c => c.id !== id))
			}
		})

		return () => {
			cancelled = true
			unsubscribe()
		}
	}, [limit, mergeConfigs, setTopConfigs])

	const filtered = useMemo(() => filterConfigs(configs, searchTerm), [configs, searchTerm])
	const sorted = useMemo(() => sortConfigs(filtered), [filtered])

	return (
		<div className='mx-auto w-full max-w-[var(--homepage-max-width)] px-5 pb-24 sm:px-[var(--homepage-padding-inset)]'>
			<SearchBar
				value={searchTerm}
				onChange={setSearchTerm}
				placeholder='Search presences…'
				count={sorted.length}
			/>

			<div className='-mx-5 w-auto sm:-mx-[var(--homepage-padding-inset)]'>
				<PresenceGrid
					configs={sorted}
					loading={loadingFirst && !configs.length}
					hasMore={hasMore}
					loadingMore={loadingMore}
				/>
			</div>

			<div ref={sentinelRef} className='h-px' />
		</div>
	)
}
