'use client'

import { cn } from '@/lib/cn'
import { useEffect, useRef, useState } from 'react'

interface HeroVideoProps {
	src: string
	poster?: string
}

export default function HeroVideo({ src, poster }: HeroVideoProps) {
	const videoRef = useRef<HTMLVideoElement>(null)
	const [isReady, setIsReady] = useState(false)

	useEffect(() => {
		const video = videoRef.current

		if (video && video.readyState >= 2) {
			setIsReady(true)
		}
	}, [])

	return (
		<div
			className={cn(
				'relative -mx-5 mt-6 transition-[opacity,transform,filter] duration-900 ease-(--ease-out-expo) will-change-[opacity,transform,filter] sm:-mx-(--homepage-padding-inset)',
				isReady
					? 'blur-0 translate-y-0 scale-100 opacity-100'
					: 'translate-y-4 scale-[0.98] opacity-0 blur-[6px]'
			)}
		>
			<div className='relative overflow-hidden rounded-lg'>
				<video
					ref={videoRef}
					src={src}
					poster={poster}
					autoPlay
					loop
					muted
					playsInline
					onLoadedData={() => setIsReady(true)}
					onPlaying={() => setIsReady(true)}
					className='block aspect-video w-full object-cover'
				/>
				<div
					aria-hidden='true'
					className='pointer-events-none absolute inset-0 rounded-lg ring-1 ring-white/[0.08] ring-inset'
				/>
			</div>
		</div>
	)
}
