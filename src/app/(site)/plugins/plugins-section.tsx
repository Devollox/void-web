import type { Plugin } from '@/services/firebase'
import Footer from '@components/footer'
import Page from '@/components/page'
import { PageHero } from '@/components/ui/page-hero'
import { PluginsClient } from './plugins-client'

type Props = {
	initialPlugins: Plugin[]
}

export function PluginsSection({ initialPlugins }: Props) {
	return (
		<Page>
			<PageHero
				title='Community Plugins'
				description='Extend Void Presence with community-made plugins. Install in one click.'
			/>
			<PluginsClient initialPlugins={initialPlugins} />
			<Footer />
		</Page>
	)
}
