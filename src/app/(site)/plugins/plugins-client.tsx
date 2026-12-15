'use client'

import { PluginsGrid } from '@/components/card-grid'
import { SearchBar } from '@/components/ui/search-bar'
import type { Plugin } from '@/services/firebase'
import { db } from '@/services/firebase'
import { onValue, ref } from 'firebase/database'
import { useEffect, useMemo, useState } from 'react'

type Props = {
	initialPlugins: Plugin[]
}

type ActivitySnapshot = {
	configs?: { ts: number; kind: string; configId: string; type: string }
	downloads?: { ts: number; kind: string; configId: string; downloads: number }
	profiles?: { ts: number; kind: string; configId?: string }
} | null

export function PluginsClient({ initialPlugins }: Props) {
	const [plugins, setPlugins] = useState<Plugin[]>(initialPlugins)
	const [searchTerm, setSearchTerm] = useState('')

	useEffect(() => {
		let cancelled = false

		const activityRef = ref(db, 'activity')
		const unsubscribe = onValue(activityRef, snapshot => {
			if (cancelled) return

			const val = snapshot.val() as ActivitySnapshot

			if (!val) return

			const now = Date.now()
			const downloadsPing = val.downloads

			const isFresh = (ts?: number) => typeof ts === 'number' && now - ts <= 10000

			if (
				!downloadsPing ||
				!isFresh(downloadsPing.ts) ||
				downloadsPing.kind !== 'plugin_download'
			) {
				return
			}

			const pingId = downloadsPing.configId

			if (!pingId) return

			setPlugins(prev =>
				prev.map(plugin =>
					plugin.id === pingId
						? {
								...plugin,
								downloads:
									typeof downloadsPing.downloads === 'number'
										? downloadsPing.downloads
										: plugin.downloads + 1,
							}
						: plugin
				)
			)
		})

		return () => {
			cancelled = true
			unsubscribe()
		}
	}, [])

	const filtered = useMemo(() => {
		const base = plugins

		if (!searchTerm) return base

		const t = searchTerm.toLowerCase()

		return base.filter(
			p =>
				p.title.toLowerCase().includes(t) ||
				p.description.toLowerCase().includes(t) ||
				p.author.toLowerCase().includes(t) ||
				(p.tags ?? []).some(tag => tag.toLowerCase().includes(t))
		)
	}, [plugins, searchTerm])

	return (
		<div className='mx-auto w-full max-w-[var(--homepage-max-width)] px-5 pb-24 sm:px-[var(--homepage-padding-inset)]'>
			<SearchBar
				value={searchTerm}
				onChange={setSearchTerm}
				placeholder='Search plugins…'
				count={filtered.length}
			/>

			<div className='-mx-5 w-auto sm:-mx-[var(--homepage-padding-inset)]'>
				<PluginsGrid plugins={filtered} />
			</div>
		</div>
	)
}
