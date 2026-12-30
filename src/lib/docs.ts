import fs from 'fs'
import matter from 'gray-matter'
import path from 'path'

const DOCS_DIR = path.join(process.cwd(), 'src/content/docs')

export type DocMeta = {
	title: string
	description: string
	slug: string
}

export type Doc = DocMeta & {
	content: string
}

export function getDocSlugs(): string[] {
	try {
		return fs
			.readdirSync(DOCS_DIR)
			.filter(f => f.endsWith('.mdx') || f.endsWith('.md'))
			.map(f => f.replace(/\.mdx?$/, ''))
	} catch {
		return []
	}
}

export function getDoc(slug: string): Doc | null {
	const tryExt = ['.mdx', '.md']

	for (const ext of tryExt) {
		const filePath = path.join(DOCS_DIR, `${slug}${ext}`)

		if (!fs.existsSync(filePath)) continue

		const raw = fs.readFileSync(filePath, 'utf-8')
		const { data, content } = matter(raw)

		return {
			slug,
			title: (data.title as string) || slug,
			description: (data.description as string) || '',
			content,
		}
	}

	return null
}

export function getAllDocs(): DocMeta[] {
	return getDocSlugs()
		.map(slug => {
			const doc = getDoc(slug)

			if (!doc) return null

			return { slug: doc.slug, title: doc.title, description: doc.description }
		})
		.filter(Boolean) as DocMeta[]
}
