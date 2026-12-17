import { githubHeaders } from '@/lib/github-headers'
import { fetchPluginDownloads } from '@/services/configs'
import type { Plugin } from '@/services/firebase'
import type { Metadata } from 'next'
import { PluginsSection } from './plugins-section'

export const metadata: Metadata = {
	title: 'Plugins',
	description: 'Browse and install Void Presence community plugins.',
	openGraph: {
		title: 'Void Presence - Plugins',
		description: 'Discover community plugins for Void Presence and install them in one click.',
		url: '/plugins',
	},
	alternates: {
		canonical: '/plugins',
	},
}

const MANIFEST_URL =
	'https://raw.githubusercontent.com/Devollox/void-web/main/plugins/plugins-manifest.json'

async function fetchManifestPlugins(): Promise<Plugin[]> {
	try {
		const res = await fetch(MANIFEST_URL, {
			next: { revalidate: 300 },
			headers: githubHeaders(),
		})

		if (!res.ok) return []

		const data = await res.json()

		return Array.isArray(data) ? (data as Plugin[]) : []
	} catch {
		return []
	}
}

const githubAvatarCache = new Map<string, string>()

async function fetchGithubAvatar(username: string): Promise<string | null> {
	if (githubAvatarCache.has(username)) return githubAvatarCache.get(username)!

	try {
		const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
			headers: githubHeaders(),
			next: { revalidate: 86400 },
		})

		if (!res.ok) return null

		const data = await res.json()
		const url = (data.avatar_url as string) || null

		if (url) githubAvatarCache.set(username, url)

		return url
	} catch {
		return null
	}
}

export default async function PluginsPage() {
	const manifestPlugins = await fetchManifestPlugins()

	const uniqueAuthors = [...new Set(manifestPlugins.map(p => p.author).filter(Boolean))]

	const [avatarResults, downloadsResults] = await Promise.all([
		Promise.all(
			uniqueAuthors.map(async author => ({ author, avatar: await fetchGithubAvatar(author) }))
		),
		Promise.all(
			manifestPlugins.map(async p => ({ id: p.id, downloads: await fetchPluginDownloads(p.id) }))
		),
	])

	const avatarMap = new Map(avatarResults.map(r => [r.author, r.avatar]))
	const downloadsMap = new Map(downloadsResults.map(r => [r.id, r.downloads]))

	const merged: Plugin[] = manifestPlugins.map(p => ({
		...p,
		downloads: downloadsMap.get(p.id) ?? (typeof p.downloads === 'number' ? p.downloads : 0),
		authorAvatar: avatarMap.get(p.author) ?? p.authorAvatar ?? null,
	}))

	return <PluginsSection initialPlugins={merged} />
}
