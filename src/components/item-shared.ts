'use client'

import type { Config, Plugin, Status } from '@/services/firebase'
import { useCallback, useRef, useState } from 'react'

export type ItemKind = 'presence' | 'status' | 'plugin'

export type CardItem = (Config | Status | Plugin) & { id: string }

export type OpenState = 'idle' | 'loading' | 'ready' | 'error'

export function getItemData(item: CardItem, tick: number, index: number) {
	const data: any = (item as any).configData || {}

	if ('averageColor' in item || data.cycles) {
		const cycles = data.cycles ?? []
		const images = data.imageCycles ?? []
		const btns = data.buttonPairs ?? []
		const maxLen = Math.max(cycles.length || 1, images.length || 1, btns.length || 1)
		const idx = maxLen ? (tick + index) % maxLen : 0
		const cycle = cycles[idx % (cycles.length || 1)] as
			{ details?: string; state?: string } | undefined
		const imgSrc = images.length ? images[idx % images.length]?.largeImage : undefined
		const perColors: string[] = Array.isArray((item as any).averageColors)
			? (item as any).averageColors
			: []
		const imagesLen = images.length || 1
		const imgIdx = imagesLen ? idx % imagesLen : 0
		const accent = perColors[imgIdx % (perColors.length || 1)] || (item as any).averageColor
		const progress = Math.round(((idx + 1) / (cycles.length || 1)) * 100)

		return {
			iconSrc: imgSrc || item.authorAvatar || '/logo.png',
			title: cycle?.details ?? '',
			subtitle: cycle?.state ?? '',
			progress,
			accent: accent as string | undefined,
			tags: [] as string[],
			preloadImgs: images.map((img: any) => img.largeImage as string),
		}
	}

	if (data.statusCycles) {
		const cycles = data.statusCycles as { text?: string; state?: string }[]
		const maxLen = cycles.length || 1
		const idx = maxLen ? (tick + index) % maxLen : 0
		const cycle = cycles[idx] ?? {}
		const progress = Math.round(((idx + 1) / maxLen) * 100)

		return {
			iconSrc: item.authorAvatar || '/logo.png',
			title: cycle.text ?? '',
			subtitle: cycle.state ?? '',
			progress,
			accent: undefined as string | undefined,
			tags: [] as string[],
			preloadImgs: [] as string[],
		}
	}

	const plugin = item as Plugin
	const slides: string[] = plugin.preview?.slides?.length
		? plugin.preview.slides
		: ([plugin.preview?.details, plugin.preview?.state].filter(Boolean) as string[])
	const maxLen = slides.length || 1
	const idx = maxLen ? (tick + index) % maxLen : 0
	const progress = Math.round(((idx + 1) / maxLen) * 100)

	return {
		iconSrc: (plugin as any).iconUrl || item.authorAvatar || '/logo.png',
		title: slides[idx] ?? plugin.description ?? '',
		subtitle: '',
		progress: slides.length > 1 ? progress : 0,
		accent: undefined as string | undefined,
		tags: ((plugin as any).tags as string[]) ?? [],
		preloadImgs: [] as string[],
	}
}

export function getDownloads(item: { downloads?: unknown }) {
	return typeof item.downloads === 'number'
		? item.downloads
		: parseInt(String(item.downloads ?? '0')) || 0
}

export function getActionKind(kind: ItemKind) {
	if (kind === 'presence') return 'import-config'

	if (kind === 'status') return 'import-status'

	return 'install-plugin'
}

export function getAnalyticsType(kind: ItemKind) {
	if (kind === 'presence') return 'presence_download'

	if (kind === 'status') return 'status_download'

	return 'plugin_download'
}

export function getDetailHref(kind: ItemKind, id: string) {
	if (kind === 'presence') return `/presence/${id}`

	if (kind === 'status') return `/statuses/${id}`

	return null as unknown as string
}

export function getDeleteKind(kind: ItemKind) {
	if (kind === 'presence') return 'presence'

	if (kind === 'status') return 'status'

	return null
}

export function trackDownload(kind: ItemKind, id: string) {
	fetch('/api/v1/analytics/configs', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ type: getAnalyticsType(kind), id }),
	}).catch(() => {})
}

export async function deleteItemRequest(kind: ItemKind, id: string) {
	const deleteKind = getDeleteKind(kind)

	if (!deleteKind) throw new Error('Not deletable')

	const res = await fetch(`/api/v1/configs/${encodeURIComponent(id)}/delete?kind=${deleteKind}`, {
		method: 'DELETE',
	})

	if (!res.ok) {
		const d = await res.json().catch(() => null)

		throw new Error(d?.message || `Failed (${res.status})`)
	}
}

export function useOpenInApp(kind: ItemKind) {
	const [states, setStates] = useState<Record<string, OpenState>>({})
	const [links, setLinks] = useState<Record<string, string>>({})
	const [errors, setErrors] = useState<Record<string, string>>({})
	const busy = useRef<Set<string>>(new Set())

	const open = useCallback(
		async (id: string) => {
			if (busy.current.has(id)) return

			busy.current.add(id)
			setStates(s => ({ ...s, [id]: 'loading' }))
			setErrors(e => ({ ...e, [id]: '' }))
			const ctrl = new AbortController()
			const timeout = window.setTimeout(() => ctrl.abort(), 15000)

			try {
				const res = await fetch('/api/v1/auth/desktop/action/ticket', {
					method: 'POST',
					credentials: 'same-origin',
					cache: 'no-store',
					headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
					body: JSON.stringify({ kind: getActionKind(kind), id }),
					signal: ctrl.signal,
				})

				if (!res.ok) throw new Error(res.status === 404 ? 'Not found.' : 'Could not prepare link.')

				const data = (await res.json()) as { deepLink?: unknown; expiresIn?: unknown }

				if (
					typeof data.deepLink !== 'string' ||
					!data.deepLink.startsWith('voidpresence://action?')
				)
					throw new Error('Invalid link.')

				if (typeof data.expiresIn !== 'number' || data.expiresIn <= 0)
					throw new Error('Invalid expiry.')

				const deepLink = data.deepLink
				const expiresIn = data.expiresIn

				setLinks(l => ({ ...l, [id]: deepLink }))
				setStates(s => ({ ...s, [id]: 'ready' }))
				window.location.assign(deepLink)
				window.setTimeout(() => {
					setLinks(l => ({ ...l, [id]: '' }))
					setStates(s => ({ ...s, [id]: 'idle' }))
				}, expiresIn * 1000)
			} catch (err) {
				const message =
					err instanceof Error && err.name === 'AbortError'
						? 'Timed out.'
						: err instanceof Error && err.message
							? err.message
							: 'Failed.'

				setErrors(e => ({ ...e, [id]: message }))
				setStates(s => ({ ...s, [id]: 'error' }))
				window.setTimeout(() => {
					setStates(s => ({ ...s, [id]: 'idle' }))
					setErrors(e => ({ ...e, [id]: '' }))
				}, 3000)
			} finally {
				window.clearTimeout(timeout)
				busy.current.delete(id)
			}

			trackDownload(kind, id)
		},
		[kind]
	)

	return {
		open,
		getState: (id: string): OpenState => states[id] ?? 'idle',
		getLink: (id: string) => links[id] ?? '',
		getError: (id: string) => errors[id] ?? '',
	}
}
