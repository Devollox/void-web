import { ItemDetails } from '@/components/item-details'
import Page from '@/components/page'
import type { Metadata } from 'next'

type Props = { params: Promise<{ id: string }> | { id: string } }

export async function generateMetadata(props: Props): Promise<Metadata> {
	const { id } = await props.params

	return {
		title: 'Status details',
		description: 'Inspect and use a community Void Presence Discord custom status preset.',
		openGraph: {
			title: 'Status details',
			description: 'Inspect and use a community Void Presence Discord custom status preset.',
			url: `/statuses/${id}`,
		},
		alternates: { canonical: `/statuses/${id}` },
	}
}

export default async function StatusDetailsPage(props: Props) {
	const { id } = await props.params

	return (
		<Page>
			<ItemDetails kind='status' itemId={id} />
		</Page>
	)
}
