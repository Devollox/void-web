import { fetchConfigs } from '@/services/configs'
import type { Status } from '@/services/firebase'
import type { Metadata } from 'next'
import { StatusSection } from './statuses-section'

type SearchParams = {
	q?: string
}

type PageProps = {
	searchParams: Promise<SearchParams> | SearchParams
}

export const metadata: Metadata = {
	title: 'Statuses',
	description: 'Browse and search shared Void Presence statuses.',
	openGraph: {
		title: 'Void Presence - Statuses',
		description: 'Discover ready-to-use Void Presence statuses and import them into your setup.',
		url: '/statuses',
	},
	alternates: {
		canonical: '/statuses',
	},
}

const INITIAL_LIMIT = 12

export default async function StatusPage(props: PageProps) {
	const { q = '' } = await props.searchParams

	const initial = await fetchConfigs('status', 0, INITIAL_LIMIT)

	return (
		<StatusSection
			initialSearchTerm={q || ''}
			initialStatuses={initial.items as Status[]}
			initialTotal={initial.total}
			initialLimit={initial.limit}
		/>
	)
}
