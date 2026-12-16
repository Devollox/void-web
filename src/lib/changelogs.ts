import fs from 'fs'
import matter from 'gray-matter'
import path from 'path'

const CHANGELOGS_DIR = path.join(process.cwd(), 'src/content/changelog')

export type ChangelogMeta = {
	slug: string
	title: string
	date: string
	description: string
	image?: string
	version?: string
}

export type Changelog = ChangelogMeta & {
	content: string
}

export function getChangelogSlugs(): string[] {
	try {
		return fs
			.readdirSync(CHANGELOGS_DIR)
			.filter(f => f.endsWith('.mdx') || f.endsWith('.md'))
			.map(f => f.replace(/\.mdx?$/, ''))
	} catch {
		return []
	}
}

export function getChangelog(slug: string): Changelog | null {
	const tryExt = ['.mdx', '.md']

	for (const ext of tryExt) {
		const filePath = path.join(CHANGELOGS_DIR, `${slug}${ext}`)

		if (!fs.existsSync(filePath)) continue

		const raw = fs.readFileSync(filePath, 'utf-8')
		const { data, content } = matter(raw)

		return {
			slug,
			title: (data.title as string) || slug,
			date: (data.date as string) || '',
			description: (data.description as string) || '',
			image: (data.image as string) || undefined,
			version: (data.version as string) || undefined,
			content,
		}
	}

	return null
}

export function getAllChangelogs(): Changelog[] {
	return getChangelogSlugs()
		.map(slug => getChangelog(slug))
		.filter(Boolean)
		.sort((a, b) => {
			return new Date(b!.date).getTime() - new Date(a!.date).getTime()
		}) as Changelog[]
}

export function formatChangelogDate(dateStr: string): string {
	try {
		return new Date(dateStr).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'long',
			day: 'numeric',
		})
	} catch {
		return dateStr
	}
}
