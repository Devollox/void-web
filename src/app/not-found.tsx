import Page from '@/components/page'
import type { Metadata } from 'next'
import { headers } from 'next/headers'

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
	const headersList = await headers()
	const host = headersList.get('x-forwarded-host') ?? headersList.get('host') ?? ''

	const isApiHost = host.startsWith('api.')

	return <Page />
}
