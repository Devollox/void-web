import Page from '@/components/page'
import type { Metadata } from 'next'

export const metadata: Metadata = {
	title: 'Page not found',
	description: 'The page you requested does not exist or is no longer available.',
	openGraph: {
		title: 'Void Presence – Page not found',
		description: 'The page you requested does not exist or is no longer available.',
		url: '/not-found',
	},
	alternates: {
		canonical: '/not-found',
	},
}

export default async function NotFound() {
	return <Page>dsadsd</Page>
}
