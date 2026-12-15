import type { Status } from '@/services/firebase'
import Footer from '@components/footer'
import Page from '@/components/page'
import { PageHero } from '@/components/ui/page-hero'
import { StatusClient } from './statuses-client'

type Props = {
	initialSearchTerm: string
	initialStatuses: Status[]
	initialTotal: number
	initialLimit: number
}

export function StatusSection({ initialSearchTerm, initialStatuses, initialTotal, initialLimit }: Props) {
	return (
		<Page>
			<PageHero
				title='Community Statuses'
				description='Browse and import custom Discord status presets shared by the community.'
			/>
			<StatusClient
				initialStatuses={initialStatuses}
				initialSearchTerm={initialSearchTerm}
				initialTotal={initialTotal}
				initialLimit={initialLimit}
			/>
			<Footer />
		</Page>
	)
}
