import { type Config } from '@/services/firebase'
import Footer from '@components/footer'
import Page from '@/components/page'
import { PageHero } from '@/components/ui/page-hero'
import { ConfigsClient } from './presence-client'

type Props = {
	initialSearchTerm: string
	initialConfigs: Config[]
	initialTotal: number
	initialLimit: number
}

export function ConfigsSection({ initialSearchTerm, initialConfigs, initialTotal, initialLimit }: Props) {
	return (
		<Page>
			<PageHero
				title='Community Presences'
				description='Browse and import ready-made Discord Rich Presence profiles shared by the community.'
			/>
			<ConfigsClient
				initialConfigs={initialConfigs}
				initialSearchTerm={initialSearchTerm}
				initialTotal={initialTotal}
				initialLimit={initialLimit}
			/>
			<Footer />
		</Page>
	)
}
