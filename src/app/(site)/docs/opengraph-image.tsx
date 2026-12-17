import { generateOgImage, OG_CONTENT_TYPE, OG_SIZE } from '@/lib/og-image'

export const runtime = 'nodejs'
export const alt = 'Docs – Void Presence'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
	return generateOgImage({
		title: 'Docs',
		description: 'Setup, configuration, plugin API and more.',
	})
}
