import { getDoc } from '@/lib/docs'
import { generateOgImage, OG_CONTENT_TYPE, OG_SIZE } from '@/lib/og-image'

export const runtime = 'nodejs'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

interface Props {
	params: Promise<{ slug: string }>
}

export default async function Image({ params }: Props) {
	const { slug } = await params
	const doc = getDoc(slug)

	return generateOgImage({
		title: doc?.title ?? 'Docs',
		description: doc?.description ?? 'Void Presence documentation.',
	})
}
