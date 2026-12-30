export interface ReleaseLinks {
	windows: string
	macos: string
	linux: string
}

interface ReleaseAsset {
	name: string
	browser_download_url: string
}

interface GithubRelease {
	assets?: ReleaseAsset[]
}

const FALLBACK_URL = 'https://github.com/Devollox/void-presence/releases/latest'

const REPOS = ['Devollox/void-installer', 'Devollox/void-presence']

async function fetchRelease(repo: string): Promise<GithubRelease> {
	try {
		const res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
			headers: {
				Accept: 'application/vnd.github+json',
				...(process.env.GITHUB_TOKEN
					? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
					: {}),
			},
			next: { revalidate: 3600 },
		})

		if (!res.ok) return {}

		return (await res.json()) as GithubRelease
	} catch {
		return {}
	}
}

export async function getLatestReleaseLinks(): Promise<ReleaseLinks> {
	const releases = await Promise.all(REPOS.map(fetchRelease))
	const assets = releases.flatMap(r => r.assets ?? [])

	const findAsset = (ext: string) =>
		assets.find(a => a.name.toLowerCase().endsWith(ext))?.browser_download_url ?? FALLBACK_URL

	return {
		windows: findAsset('.exe'),
		macos: findAsset('.dmg'),
		linux: findAsset('.deb'),
	}
}
