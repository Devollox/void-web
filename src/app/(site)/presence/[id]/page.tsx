import { ItemDetails } from '@/components/item-details'
import Page from '@/components/page'
import type { Metadata } from 'next'

type Props = { params: Promise<{ id: string }> | { id: string } }

export async function generateMetadata(props: Props): Promise<Metadata> {
	const { id } = await props.params

	return {
		title: 'Presence details',
		description: 'Inspect and use a community Void Presence Discord Rich Presence profile.',
		openGraph: {
			title: 'Presence details',
			description: 'Inspect and use a community Void Presence Discord Rich Presence profile.',
			url: `/presence/${id}`,
		},
		alternates: { canonical: `/presence/${id}` },
	}
}

export default async function PresenceDetailsPage(props: Props) {
	const { id } = await props.params

	return (
		<Page>
			<ItemDetails kind='presence' itemId={id} />
		</Page>
	)
}
