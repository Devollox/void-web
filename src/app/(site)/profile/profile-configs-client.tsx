'use client'

import { PresenceGrid, StatusesGrid } from '@/components/card-grid'
import { SearchBar } from '@/components/ui/search-bar'
import type { BasicConfig, Config, Status } from '@/services/firebase'
import { useMemo, useState } from 'react'

type Props = {
	initialConfigs?: Config[]
	initialStatuses?: Status[]
	configs?: Config[]
	statuses?: Status[]
	loading?: boolean
}

export function filterConfigs<T extends BasicConfig>(configs: T[], searchTerm: string): T[] {
	const term = searchTerm.toLowerCase()

	if (!term) return configs

	return configs.filter(
		c =>
			c.title.toLowerCase().includes(term) ||
			c.author.toLowerCase().includes(term) ||
			c.description.toLowerCase().includes(term)
	)
}

export function ProfileConfigsClient({
	initialConfigs = [],
	initialStatuses = [],
	configs,
	statuses,
	loading = false,
}: Props) {
	const [searchTerm, setSearchTerm] = useState('')

	const liveConfigs = configs ?? initialConfigs
	const liveStatuses = statuses ?? initialStatuses

	const filteredConfigs = useMemo(
		() => filterConfigs(liveConfigs, searchTerm),
		[liveConfigs, searchTerm]
	)
	const filteredStatuses = useMemo(
		() => filterConfigs(liveStatuses, searchTerm),
		[liveStatuses, searchTerm]
	)

	const totalCount = filteredConfigs.length + filteredStatuses.length

	return (
		<section>
			<div className='mb-6 flex items-center justify-between gap-4'>
				<SearchBar
					value={searchTerm}
					onChange={setSearchTerm}
					placeholder='Search configs…'
					count={searchTerm ? totalCount : undefined}
					countLabel='found'
				/>
			</div>

			<div>
				<div className='mb-4 flex items-center gap-3'>
					<p className='text-[11px] font-semibold tracking-widest text-text-muted uppercase'>
						Presences
					</p>
					<span className='text-[13px] text-text-tertiary'>{filteredConfigs.length}</span>
				</div>
				<PresenceGrid
					configs={filteredConfigs}
					loading={loading}
					allowDelete={true}
					forceOwnerMode={true}
				/>
			</div>

			<div className='my-10 h-px bg-border' />

			<div>
				<div className='mb-4 flex items-center gap-3'>
					<p className='text-[11px] font-semibold tracking-widest text-text-muted uppercase'>
						Statuses
					</p>
					<span className='text-[13px] text-text-tertiary'>{filteredStatuses.length}</span>
				</div>
				<StatusesGrid
					configs={filteredStatuses}
					loading={loading}
					allowDelete={true}
					forceOwnerMode={true}
				/>
			</div>
		</section>
	)
}
