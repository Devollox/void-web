'use client'

import { memo, useEffect, useRef } from 'react'

interface Cycle {
	details: string
	state: string
}

interface ImageCycle {
	largeImage: string
	largeText?: string
}

interface ButtonPair {
	label1: string
	url1: string
	label2?: string
	url2?: string
}

interface ConfigData {
	cycles: Cycle[]
	imageCycles: ImageCycle[]
	buttonPairs: ButtonPair[]
}

interface RpcPreviewProps {
	username?: string
	discriminator?: string
	currentCycle?: Cycle
	currentImage?: ImageCycle
	currentButtons?: ButtonPair | null
	currentIndex?: number
	config?: Partial<ConfigData>
	avatarSrc?: string
	profileHref?: string
	hideButtons?: boolean
}

const FALLBACK = '/logo.png'

export const Art = memo(
	({ src }: { src: string }) => {
		const imgRef = useRef<HTMLImageElement>(null)
		const lastRef = useRef(src || FALLBACK)

		useEffect(() => {
			const next = src || FALLBACK

			if (lastRef.current === next) return

			lastRef.current = next

			if (imgRef.current) imgRef.current.src = next
		}, [src])

		return (
			<img
				ref={imgRef}
				src={src || FALLBACK}
				alt=''
				width={56}
				height={56}
				className='size-14 rounded-xl object-cover'
				onError={e => {
					lastRef.current = FALLBACK
					;(e.target as HTMLImageElement).src = FALLBACK
				}}
			/>
		)
	},
	(p, n) => p.src === n.src
)
Art.displayName = 'Art'

export default function RpcPreview({
	currentCycle,
	currentImage,
	currentButtons,
	currentIndex = 0,
	config,
	hideButtons = false,
}: RpcPreviewProps) {
	const cycles = config?.cycles ?? []
	const maxLen = Math.max(
		cycles.length || 1,
		config?.imageCycles?.length || 1,
		config?.buttonPairs?.length || 1
	)
	const idx = ((currentIndex % maxLen) + maxLen) % maxLen
	const progress = Math.round(((idx + 1) / (cycles.length || 1)) * 100)

	const buttons: { label: string; url: string }[] = []

	if (currentButtons?.label1 && currentButtons?.url1)
		buttons.push({ label: currentButtons.label1, url: currentButtons.url1 })

	if (currentButtons?.label2 && currentButtons?.url2)
		buttons.push({ label: currentButtons.label2, url: currentButtons.url2 })

	return (
		<div className='flex flex-col gap-4'>
			<div className='flex items-start gap-3'>
				<Art src={currentImage?.largeImage || FALLBACK} />
				<div className='min-w-0 flex-1 pt-0.5'>
					<div className='truncate text-[13px] leading-snug font-semibold tracking-[-0.01em] text-text-primary'>
						{currentCycle?.details || '—'}
					</div>
					<div className='mt-0.5 truncate text-[12px] leading-snug text-text-secondary'>
						{currentCycle?.state || ''}
					</div>
					<div className='mt-3 flex items-center gap-2'>
						<div className='h-[3px] flex-1 overflow-hidden rounded-full bg-bg-elevated'>
							<div
								className='h-full rounded-full bg-text-primary transition-[width] duration-700'
								style={{ width: `${progress}%` }}
							/>
						</div>
						<span className='w-7 shrink-0 text-right font-mono text-[10px] text-text-muted tabular-nums'>
							{progress}%
						</span>
					</div>
				</div>
			</div>

			{buttons.length > 0 && !hideButtons && (
				<div className='flex flex-col gap-1.5'>
					{buttons.map((btn, i) => (
						<a
							key={i}
							href={btn.url}
							target='_blank'
							rel='noopener noreferrer'
							className='flex h-7 w-full items-center justify-center truncate rounded-md border border-border bg-bg-elevated px-3 text-[11px] font-medium text-text-secondary transition-colors hover:bg-bg-quaternary hover:text-text'
						>
							{btn.label}
						</a>
					))}
				</div>
			)}
		</div>
	)
}
