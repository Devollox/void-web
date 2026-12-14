import BottomHighlight from '@/components/bottom-cta'
import Feature from '@/components/features'
import Footer from '@/components/footer'
import Hero from '@/components/hero/'
import Page from '@/components/page'

export default function PageHome() {
	return (
		<Page>
			<Hero />
			<Feature />
			<BottomHighlight />
			<Footer />
		</Page>
	)
}
