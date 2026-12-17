import { generateOgImage, OG_CONTENT_TYPE, OG_SIZE } from '@/lib/og-image'

export const runtime = 'nodejs'
export const alt = 'Statuses – Void Presence'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
	return generateOgImage({
		title: 'Statuses',
		description: 'Browse and import shared Void Presence custom status presets.',
	})
}
