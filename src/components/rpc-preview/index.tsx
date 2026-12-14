'use client'

import Logo from '@public/logo.png'
import Image from 'next/image'
import { memo, useEffect, useRef } from 'react'
import RpcLabel from '../label'

type Cycle = {
	details: string
	state: string
}

type ImageCycle = {
	largeImage: string
	largeText?: string
}

type ButtonPair = {
	label1: string
	url1: string
	label2?: string
	url2?: string
}

export type ConfigData = {
	cycles: Array<{ details: string; state: string }>
	imageCycles: Array<{ largeImage: string; largeText?: string }>
	buttonPairs: Array<{ label1: string; url1: string; label2?: string; url2?: string }>
}

type Props = {
	currentCycle: Cycle
	currentImage: ImageCycle
	currentButtons?: ButtonPair
	currentIndex: number
	config: ConfigData
	username?: string
	discriminator?: string
	activityType?: string
	avatarSrc?: string
}

const FALLBACK_ART = '/logo.png'

const RpcActivityArt = memo(
	({ src }: { src: string }) => {
		const imgRef = useRef<HTMLImageElement>(null)
		const lastSrcRef = useRef<string>('')

		useEffect(() => {
			const nextSrc = src || FALLBACK_ART

			if (lastSrcRef.current === nextSrc) return

			lastSrcRef.current = nextSrc

			if (imgRef.current) {
				imgRef.current.src = nextSrc
			}
		}, [src])

		return (
			<div className='relative size-16 shrink-0'>
				<div className='size-16 overflow-hidden rounded-lg border border-border bg-bg-tertiary'>
					<img
						ref={imgRef}
						width={64}
						height={64}
						src={src || FALLBACK_ART}
						alt='Activity art'
						className='size-full object-cover'
						onError={e => {
							lastSrcRef.current = FALLBACK_ART
							;(e.target as HTMLImageElement).src = FALLBACK_ART
						}}
					/>
				</div>
				<div className='absolute -right-1 -bottom-1 size-5 rounded-md border-2 border-bg-secondary bg-gray-94' />
			</div>
		)
	},
	(prevProps, nextProps) => prevProps.src === nextProps.src
)

RpcActivityArt.displayName = 'RpcActivityArt'

const RpcPreviewSection = memo(function RpcPreviewSection({
	currentCycle,
	currentImage,
	currentButtons,
	currentIndex,
	config,
	username = 'Devollox',
	discriminator = '#0001',
	activityType = 'Void Presence',
	avatarSrc,
}: Props) {
	const buttons: Array<{ label: string; url: string }> = []

	if (currentButtons?.label1 && currentButtons?.url1) {
		buttons.push({ label: currentButtons.label1, url: currentButtons.url1 })
	}

	if (currentButtons?.label2 && currentButtons?.url2) {
		buttons.push({ label: currentButtons.label2, url: currentButtons.url2 })
	}

	const cyclesLen = config.cycles?.length || 1
	const normalizedIndex = (((currentIndex % cyclesLen) + cyclesLen) % cyclesLen) + 1
	const progress = Math.round((normalizedIndex / cyclesLen) * 100)
	const safeAvatarSrc = avatarSrc || Logo
	const imageSrc = currentImage?.largeImage || FALLBACK_ART

	return (
		<section
			id='rpc-preview-section'
			className='mx-auto flex w-full max-w-[var(--homepage-max-width)] flex-col items-center justify-center gap-6 px-5 py-24 sm:px-[var(--homepage-padding-inset)] sm:py-32'
		>
			<RpcLabel text='LIVE PRESENCE' />

			<div className='flex w-full max-w-[440px] flex-col gap-5 rounded-xl border border-border bg-bg-secondary p-5 sm:p-6'>
				<div className='flex items-center gap-3.5'>
					<div className='relative size-12 shrink-0'>
						<div className='size-12 overflow-hidden rounded-full border border-border bg-bg-tertiary'>
							<Image
								src={safeAvatarSrc}
								alt='Avatar'
								width={48}
								height={48}
								unoptimized
								className='size-full object-cover'
							/>
						</div>
						<div className='absolute right-0 bottom-0 size-3 rounded-full border-2 border-bg-secondary bg-green' />
					</div>

					<div className='min-w-0 flex-1'>
						<div className='truncate text-[15px] font-semibold text-text-primary'>{username}</div>
						<div className='font-mono text-xs text-text-tertiary'>{discriminator}</div>
					</div>
				</div>

				<div className='flex flex-col gap-3'>
					<div className='font-mono text-[11px] font-semibold tracking-wider text-text-tertiary uppercase'>
						{activityType}
					</div>

					<div className='flex items-center gap-3.5'>
						<RpcActivityArt src={imageSrc} />

						<div className='flex min-w-0 flex-1 flex-col gap-1'>
							<div className='truncate text-[14px] font-semibold text-text-primary'>
								{currentCycle.details}
							</div>
							<div className='truncate text-xs text-text-secondary'>{currentCycle.state}</div>

							<div className='mt-2 flex items-center gap-2.5'>
								<div className='h-1 flex-1 overflow-hidden rounded-full bg-bg-elevated'>
									<div
										style={{ width: `${progress}%` }}
										className='h-full rounded-full bg-text-primary transition-all duration-700 ease-out'
									/>
								</div>
								<span className='min-w-8 text-right font-mono text-[11px] text-text-tertiary tabular-nums'>
									{progress}%
								</span>
							</div>
						</div>
					</div>

					{buttons.length > 0 && (
						<div className='mt-1 flex flex-col gap-2'>
							{buttons.map((button, index) => (
								<a
									key={index}
									href={button.url}
									target='_blank'
									rel='noopener noreferrer'
									className='flex h-9 w-full items-center justify-center rounded-md border border-border-secondary bg-bg-tertiary px-4 text-[13px] font-medium text-text transition-colors duration-[var(--speed-fast)] hover:bg-bg-elevated active:scale-[0.98]'
								>
									{button.label}
								</a>
							))}
						</div>
					)}
				</div>
			</div>
		</section>
	)
})

export default RpcPreviewSection
