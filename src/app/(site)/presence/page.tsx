import { fetchConfigs } from '@/services/configs'
import type { Config } from '@/services/firebase'
import type { Metadata } from 'next'
import { ConfigsSection } from './presence-section'

type SearchParams = {
	q?: string
}

type PageProps = {
	searchParams: Promise<SearchParams> | SearchParams
}

export const metadata: Metadata = {
	title: 'Presence profiles',
	description:
		'Browse and search shared Void Presence profiles to quickly set up your Discord Rich Presence.',
	openGraph: {
		title: 'Void Presence - Profiles',
		description: 'Discover ready-to-use Void Presence profiles and import them into your setup.',
		url: '/presence',
	},
	alternates: {
		canonical: '/presence',
	},
}

const INITIAL_LIMIT = 12

export default async function ConfigsPage(props: PageProps) {
	const { q = '' } = await props.searchParams

	const initial = await fetchConfigs('presence', 0, INITIAL_LIMIT)

	return (
		<ConfigsSection
			initialSearchTerm={q || ''}
			initialConfigs={initial.items as Config[]}
			initialTotal={initial.total}
			initialLimit={initial.limit}
		/>
	)
}
