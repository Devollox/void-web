'use client'

import { PresenceGrid, StatusesGrid } from '@/components/card-grid'
import { SearchBar } from '@/components/ui/search-bar'
import { db, type AuthorConfigsResponse, type Config, type Status } from '@/services/firebase'
import { onValue, ref } from 'firebase/database'
import { useEffect, useMemo, useRef, useState } from 'react'
import { filterConfigs } from '../profile-configs-client'

type ActivitySnapshot = {
	configs?: { ts?: number; configId?: string }
	downloads?: { ts?: number; configId?: string; type?: 'presence_download' | 'status_download' }
	profiles?: { ts?: number; configId?: string }
}

type Props = {
	presenceConfigs: Config[]
	statusConfigs: Status[]
	profileTag: string
	username: string
}

function sortByDownloads<T extends { downloads: number }>(arr: T[]): T[] {
	return [...arr].sort((a, b) => (b.downloads || 0) - (a.downloads || 0))
}

export function ProfileClient({ presenceConfigs, statusConfigs, profileTag, username }: Props) {
	const [searchTerm, setSearchTerm] = useState('')
	const [liveConfigs, setLiveConfigs] = useState<Config[]>(presenceConfigs)
	const [liveStatuses, setLiveStatuses] = useState<Status[]>(statusConfigs)
	const liveConfigsRef = useRef<Config[]>(presenceConfigs)
	const liveStatusesRef = useRef<Status[]>(statusConfigs)
	const lastFetchTsRef = useRef<number>(0)

	useEffect(() => {
		liveConfigsRef.current = liveConfigs
		liveStatusesRef.current = liveStatuses
	}, [liveConfigs, liveStatuses])

	useEffect(() => {
		let cancelled = false

		const refetch = async (configId?: string, type?: 'presence_download' | 'status_download') => {
			const now = Date.now()

			if (now - lastFetchTsRef.current < 250) return

			lastFetchTsRef.current = now

			try {
				const params = new URLSearchParams({ username, tag: profileTag })

				if (configId) params.set('configId', configId)

				const res = await fetch(`/api/v1/authors/resolve?${params.toString()}`, {
					cache: 'no-store',
				})

				if (!res.ok || cancelled) return

				const next = (await res.json()) as AuthorConfigsResponse

				if (configId && type === 'presence_download') {
					setLiveConfigs(prev => [...prev.filter(c => c.id !== configId), ...next.presenceConfigs])

					return
				}

				if (configId && type === 'status_download') {
					setLiveStatuses(prev => [...prev.filter(s => s.id !== configId), ...next.statusConfigs])

					return
				}

				setLiveConfigs(next.presenceConfigs || [])
				setLiveStatuses(next.statusConfigs || [])
			} catch {}
		}

		const unsubscribe = onValue(ref(db, 'activity'), snapshot => {
			if (cancelled) return

			const val = snapshot.val() as ActivitySnapshot | null

			if (!val) return

			const now = Date.now()
			const isFresh = (ts?: number) => typeof ts === 'number' && now - ts <= 10000
			const configId =
				val.configs?.configId || val.downloads?.configId || val.profiles?.configId || undefined
			const type = val.downloads?.type

			if (!isFresh(val.configs?.ts) && !isFresh(val.downloads?.ts) && !isFresh(val.profiles?.ts))
				return

			if (configId && type === 'presence_download') void refetch(configId, 'presence_download')
			else if (configId && type === 'status_download') void refetch(configId, 'status_download')
			else void refetch()
		})

		return () => {
			cancelled = true
			unsubscribe()
		}
	}, [username, profileTag])

	const filteredConfigs = useMemo(
		() => sortByDownloads(filterConfigs(liveConfigs, searchTerm)),
		[liveConfigs, searchTerm]
	)
	const filteredStatuses = useMemo(
		() => sortByDownloads(filterConfigs(liveStatuses, searchTerm)),
		[liveStatuses, searchTerm]
	)

	const totalCount = filteredConfigs.length + filteredStatuses.length

	return (
		<div>
			<SearchBar
				value={searchTerm}
				onChange={setSearchTerm}
				placeholder='Search configs…'
				count={searchTerm ? totalCount : undefined}
				countLabel='found'
			/>

			<div>
				<div className='mb-4 flex items-center gap-3'>
					<p className='text-[11px] font-semibold tracking-widest text-text-muted uppercase'>
						Presences
					</p>
					<span className='text-[13px] text-text-tertiary'>{filteredConfigs.length}</span>
				</div>
				<PresenceGrid configs={filteredConfigs} loading={false} allowDelete={false} />
			</div>

			<div className='my-8 h-px bg-border' />

			<div>
				<div className='mb-4 flex items-center gap-3'>
					<p className='text-[11px] font-semibold tracking-widest text-text-muted uppercase'>
						Statuses
					</p>
					<span className='text-[13px] text-text-tertiary'>{filteredStatuses.length}</span>
				</div>
				<StatusesGrid configs={filteredStatuses} loading={false} allowDelete={false} />
			</div>
		</div>
	)
}
