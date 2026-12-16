import Page from '@/components/page'
import { PageHero } from '@/components/ui/page-hero'
import { scanApiEndpoints } from '@/lib/api-scanner'
import type { Metadata } from 'next'
import { ApiDocsClient } from './api-docs-client'

export const metadata: Metadata = {
	title: 'API',
	description: 'HTTP endpoints for Void Presence.',
	openGraph: {
		title: 'Void Presence - API',
		description: 'Browse the HTTP API endpoints for Void Presence.',
		url: '/api',
	},
	alternates: { canonical: '/api' },
}

export default function ApiDocsPage() {
	const endpoints = scanApiEndpoints()

	return (
		<Page isApiHost={true}>
			<PageHero
				title='API'
				description='HTTP endpoints for Void Presence. Scanned automatically from route files.'
			/>
			<div className='mx-auto w-full max-w-[var(--homepage-max-width)] px-5 pb-24 sm:px-[var(--homepage-padding-inset)]'>
				<ApiDocsClient initialEndpoints={endpoints} />
			</div>
		</Page>
	)
}
