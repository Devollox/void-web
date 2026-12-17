'use client'

import {
	db,
	type AuthorConfigsResponse,
	type Config,
	type Status,
} from '@/services/firebase'
import { onValue, ref } from 'firebase/database'
import type { Session } from 'next-auth'
import { useEffect, useMemo, useState } from 'react'
import { ProfileConfigsClient } from './profile-configs-client'
import { ProfileDetailsClient } from './profile-details-client'

type ActivitySnapshot = {
	configs?: { ts: number }
	downloads?: { ts: number }
	profiles?: { ts: number }
}

type Props = {
	initialConfigs: Config[]
	initialStatuses: Status[]
	user: Session['user']
	session: Session
	userId: string
	tag?: string | null
}

export function ProfileContainerClient({
	initialConfigs,
	initialStatuses,
	user,
	session,
	userId,
	tag,
}: Props) {
	const [configs, setConfigs] = useState<Config[]>(initialConfigs)
	const [statuses, setStatuses] = useState<Status[]>(initialStatuses)
	const [loaded, setLoaded] = useState(initialConfigs.length > 0 || initialStatuses.length > 0)

	useEffect(() => {
		let cancelled = false

		const fetchConfigs = async () => {
			if (cancelled) return

			try {
				const res = await fetch(`/api/v1/authors/${encodeURIComponent(String(userId))}/configs`, {
					method: 'GET',
					cache: 'no-store',
				})

				if (!res.ok) return

				const next = (await res.json()) as AuthorConfigsResponse

				if (cancelled) return

				setConfigs(next.presenceConfigs || [])
				setStatuses(next.statusConfigs || [])
				setLoaded(true)
			} catch {}
		}

		const activityRef = ref(db, 'activity')
		const unsubscribe = onValue(activityRef, snapshot => {
			if (cancelled) return

			const val = snapshot.val() as ActivitySnapshot | null

			if (!val) return

			const now = Date.now()
			const shouldHandle =
				(val.configs && now - val.configs.ts <= 10000) ||
				(val.downloads && now - val.downloads.ts <= 10000) ||
				(val.profiles && now - val.profiles.ts <= 10000)

			if (shouldHandle) void fetchConfigs()
		})

		return () => {
			cancelled = true
			unsubscribe()
		}
	}, [userId])

	const lastConfig = useMemo<Config | null>(() => configs.at(-1) ?? null, [configs])

	return (
		<div className='mx-auto w-full max-w-[var(--homepage-max-width)] px-5 pb-24 sm:px-[var(--homepage-padding-inset)]'>
			<ProfileDetailsClient
				authorID={user.id}
				user={user}
				session={session}
				lastConfig={lastConfig}
				tag={tag}
			/>

			<div className='my-8 h-px bg-border' />

			<ProfileConfigsClient configs={configs} statuses={statuses} loading={!loaded} />
		</div>
	)
}
