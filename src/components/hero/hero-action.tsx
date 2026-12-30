'use client'

import { Button } from '@/components/ui/button'
import type { ReleaseLinks } from '@/lib/releases'
import { useRouter } from 'next/navigation'
import { useState, useSyncExternalStore } from 'react'

type OsPlatform = keyof ReleaseLinks

const PLATFORM_LABELS: Record<OsPlatform, string> = {
	windows: 'Install for Windows',
	macos: 'Install for macOS',
	linux: 'Install for Linux',
}

function detectPlatform(): OsPlatform {
	const ua = navigator.userAgent.toLowerCase()

	if (ua.includes('mac os') || ua.includes('macintosh')) return 'macos'

	if (ua.includes('linux') && !ua.includes('android')) return 'linux'

	return 'windows'
}

function subscribe() {
	return () => {}
}

function usePlatform(): OsPlatform {
	return useSyncExternalStore(subscribe, detectPlatform, () => 'windows')
}

export default function HeroButtons({ links }: { links: ReleaseLinks }) {
	const platform = usePlatform()
	const [isRedirecting, setIsRedirecting] = useState(false)
	const router = useRouter()

	const downloadUrl = links[platform]

	const handleDownloadClick = () => {
		if (isRedirecting) return

		setIsRedirecting(true)

		window.dispatchEvent(new CustomEvent('void-download-click'))

		void fetch('/api/v1/analytics/app', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ type: 'app_download', channel: 'installer', platform }),
			keepalive: true,
		}).catch(() => {})

		const link = document.createElement('a')

		link.href = downloadUrl
		link.style.display = 'none'
		document.body.appendChild(link)
		link.click()
		document.body.removeChild(link)

		router.push('/docs')
	}

	return (
		<div className='flex w-full items-center justify-center gap-3 sm:w-auto'>
			<Button
				id='hero-download-button'
				variant='primary'
				disabled={isRedirecting}
				onClick={handleDownloadClick}
			>
				{PLATFORM_LABELS[platform]}
			</Button>

			<Button id='hero-community-button' variant='secondary' href='/presence'>
				Configs
			</Button>
		</div>
	)
}
