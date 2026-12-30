import type { TocItem } from '@/app/(site)/docs/[slug]/docs-toc'

export function extractHeadings(mdxContent: string): TocItem[] {
	const lines = mdxContent.split('\n')
	const items: TocItem[] = []

	for (const line of lines) {
		const m = line.match(/^(#{2,3})\s+(.+)$/)

		if (!m?.[1] || !m[2]) continue

		const level = m[1].length
		const text = m[2].trim()
		const id = text
			.toLowerCase()
			.replace(/[^a-z0-9\s-]/g, '')
			.replace(/\s+/g, '-')
			.replace(/-+/g, '-')

		items.push({ id, text, level })
	}

	return items
}
