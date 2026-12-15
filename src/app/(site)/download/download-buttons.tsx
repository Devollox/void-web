'use client'

interface ReleaseAsset {
	name: string
	size: number
	downloadUrl: string
}

interface Props {
	assets?: ReleaseAsset[]
	platform: 'windows' | 'macos' | 'linux'
}

const EXT_ORDER = ['.exe', '.dmg', '.deb', '.rpm', '.zip']

function getAssetsForPlatform(platform: Props['platform'], assets: ReleaseAsset[]) {
	const n = (s: string) => s.toLowerCase()

	const result = assets.filter(a => {
		const name = n(a.name)

		if (platform === 'windows')
			return name.endsWith('.exe') || (name.includes('.windows.') && name.endsWith('.zip'))

		if (platform === 'macos')
			return name.endsWith('.dmg') || (name.includes('.macos.') && name.endsWith('.zip'))

		if (platform === 'linux')
			return (
				name.endsWith('.deb') ||
				name.endsWith('.rpm') ||
				(name.includes('.linux.') && name.endsWith('.zip'))
			)

		return false
	})

	return result.sort((a, b) => {
		const aExt = EXT_ORDER.findIndex(e => a.name.toLowerCase().endsWith(e))
		const bExt = EXT_ORDER.findIndex(e => b.name.toLowerCase().endsWith(e))

		return aExt - bExt
	})
}

function getLabel(name: string): string {
	const n = name.toLowerCase()

	if (n.endsWith('.exe')) return 'Setup .exe'

	if (n.endsWith('.dmg')) return 'Disk Image .dmg'

	if (n.endsWith('.deb')) return 'Debian .deb'

	if (n.endsWith('.rpm')) return 'RPM .rpm'

	if (n.endsWith('.zip')) return 'Portable .zip'

	return name
}

export default function DownloadButtons({ assets, platform }: Props) {
	const selected = assets ? getAssetsForPlatform(platform, assets) : []

	const handleDownload = async (asset: ReleaseAsset) => {
		try {
			await fetch('/api/v1/analytics/app', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ type: 'app_download', channel: 'download' }),
			})
		} catch {}

		const link = document.createElement('a')

		link.href = asset.downloadUrl
		link.download = asset.name
		document.body.appendChild(link)
		link.click()
		document.body.removeChild(link)
	}

	if (selected.length === 0) {
		return <span className='text-[13px] text-text-muted'>Coming soon</span>
	}

	return (
		<div className='flex flex-col gap-2'>
			{selected.map(asset => (
				<button
					key={asset.name}
					onClick={() => handleDownload(asset)}
					title={asset.name}
					className='group flex cursor-pointer items-center gap-1.5 text-[13px] text-text-secondary transition-colors duration-100 hover:text-text-primary'
				>
					<span>{getLabel(asset.name)}</span>
					<span className='text-text-muted transition-colors group-hover:text-text-secondary'>
						↓
					</span>
				</button>
			))}
		</div>
	)
}
