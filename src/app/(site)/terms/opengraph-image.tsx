import { generateOgImage, OG_CONTENT_TYPE, OG_SIZE } from '@/lib/og-image'

export const runtime = 'nodejs'
export const alt = 'Terms of Service – Void Presence'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
	return generateOgImage({
		title: 'Terms of Service',
		description: 'Terms governing the use of Void Presence and its services.',
	})
}
