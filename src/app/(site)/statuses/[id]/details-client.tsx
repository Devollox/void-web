'use client'

import StatusPreview from '@/components/statuses-preview/status-user'
import type { Status } from '@/services/firebase'
import { db } from '@/services/firebase'
import { onValue, ref } from 'firebase/database'
import { useSession } from 'next-auth/react'
import { useEffect, useMemo, useState } from 'react'
import styles from '../../presence/[id]/config-details.module.scss'
import { CopyJsonButton } from './copy-button'
import { DownloadJsonButton } from './download-button'
import { StatusStructure } from './structure'

type Props = {
	statusId: string
	initialPreviewTick: number
}

function getNextTick(prev: number) {
	return prev + 1
}

export function StatusDetailsClient({ statusId, initialPreviewTick }: Props) {
	const [status, setStatus] = useState<Status | null>(null)
	const [previewTick, setPreviewTick] = useState(initialPreviewTick)
	const [loading, setLoading] = useState(true)
	const [deleting, setDeleting] = useState(false)
	const [deleted, setDeleted] = useState(false)

	const { data: session } = useSession()

	const [openInAppState, setOpenInAppState] = useState<'idle' | 'loading' | 'ready' | 'error'>(
		'idle'
	)
	const [openInAppError, setOpenInAppError] = useState('')
	const [openInAppLink, setOpenInAppLink] = useState('')
	const [openInAppExpiresAt, setOpenInAppExpiresAt] = useState(0)

	useEffect(() => {
		if (!openInAppLink || !openInAppExpiresAt) return

		const timer = window.setTimeout(
			() => {
				setOpenInAppLink('')
				setOpenInAppExpiresAt(0)
				setOpenInAppState('idle')
			},
			Math.max(0, openInAppExpiresAt - Date.now())
		)

		return () => window.clearTimeout(timer)
	}, [openInAppLink, openInAppExpiresAt])

	useEffect(() => {
		let cancelled = false

		async function loadInitialStatus() {
			try {
				const res = await fetch(`/api/v1/configs/${statusId}?kind=status`, {
					method: 'GET',
				})

				if (!res.ok) {
					if (!cancelled) {
						setStatus(null)
						setDeleted(res.status === 404)
					}

					return
				}

				const data = (await res.json()) as Status

				if (!cancelled) setStatus(data)
			} finally {
				if (!cancelled) setLoading(false)
			}
		}

		async function refetchStatus() {
			try {
				const res = await fetch(`/api/v1/configs/${statusId}?kind=status`, { method: 'GET' })

				if (!res.ok) {
					if (res.status === 404 && !cancelled) {
						setStatus(null)
						setDeleted(true)
					}

					return
				}

				const data = (await res.json()) as Status

				if (!cancelled) setStatus(data)
			} catch {}
		}

		loadInitialStatus()

		const activityRef = ref(db, 'activity')
		const unsubscribe = onValue(activityRef, snapshot => {
			if (cancelled) return

			const val = snapshot.val() as {
				configs?: { ts: number; kind: string; configId: string; type: string }
				downloads?: { ts: number; kind: string; configId: string; downloads: number }
				profiles?: { ts: number; kind: string; configId?: string }
			} | null

			if (!val) return

			const now = Date.now()

			const configsPing = val.configs
			const downloadsPing = val.downloads

			const isFresh = (ts?: number) => typeof ts === 'number' && now - ts <= 10000

			const pingId = downloadsPing?.configId || configsPing?.configId || undefined
			const configsKind = configsPing?.kind
			const configsType = configsPing?.type
			const downloadsKind = downloadsPing?.kind

			const sameId = !!pingId && pingId === statusId

			const isStatusDeleted =
				configsPing &&
				isFresh(configsPing.ts) &&
				configsKind === 'deleted' &&
				configsType === 'status' &&
				sameId

			const isStatusCreatedOrUpdated =
				configsPing &&
				isFresh(configsPing.ts) &&
				configsKind === 'created' &&
				configsType === 'status' &&
				sameId

			const isStatusDownload =
				downloadsPing && isFresh(downloadsPing.ts) && downloadsKind === 'status_download' && sameId

			if (!isStatusDeleted && !isStatusCreatedOrUpdated && !isStatusDownload) {
				return
			}

			if (isStatusDeleted) {
				setStatus(null)
				setDeleted(true)

				return
			}

			if (isStatusCreatedOrUpdated || isStatusDownload) {
				refetchStatus()
			}
		})

		const interval = setInterval(() => {
			setPreviewTick(prev => getNextTick(prev))
		}, 3000)

		return () => {
			cancelled = true
			clearInterval(interval)
			unsubscribe()
		}
	}, [statusId])

	const isOwnerClient = useMemo(() => {
		if (!status) return false

		if (!session?.user?.id || !session.user.name) return false

		const tag = String(status.authorTag ?? '').padStart(4, '0')
		const sessionIdStartsWithTag = session.user.id.startsWith(tag)
		const sameName = session.user.name === status.author

		return sessionIdStartsWithTag && sameName
	}, [status, session?.user?.id, session?.user?.name])

	const isOwn = !!status && ((status as any).isOwn === true || isOwnerClient)

	const handleDelete = async () => {
		if (!status) return

		if (deleting) return

		if (!isOwn) return

		setDeleting(true)

		try {
			const res = await fetch(
				`/api/v1/configs/${encodeURIComponent(String(status.id))}/delete?kind=status`,
				{
					method: 'DELETE',
				}
			)

			if (!res.ok) {
				const data = await res.json().catch(() => null)

				throw new Error(data?.message || `Failed to delete status (${res.status})`)
			}

			setDeleted(true)
			setStatus(null)
		} catch {
		} finally {
			setDeleting(false)
		}
	}

	if (loading) {
		return (
			<section id='addon-details' className={styles.page_section}>
				<div className={styles.theme_view_panel}>
					<div
						className={`${styles.addon_splitview_container_statuses} ${styles.addon_splitview_container}`}
					>
						<div className={styles.addon_details_right_column}>
							<div className={styles.addon_details_segment}>
								<div className={styles.skel_back_link} />
								<div className={styles.skel_title} />
								<div className={styles.skel_subtitle} />
								<div className={styles.skel_meta_block}>
									<div className={styles.skel_meta_row} />
								</div>
								<div style={{ height: '39px', marginTop: '20px' }} className={styles.skel_rpc} />
								<div style={{ marginTop: '16px' }} className={styles.skel_meta_block}>
									<div className={styles.skel_meta_row} />
								</div>
							</div>
						</div>
						<div style={{ height: '170px' }} className={styles.addon_details_middle_column}>
							<div style={{ height: '170px' }} className={styles.skel_rpc} />
						</div>
						<div className={styles.addon_details_middle_column}>
							<div className={styles.skel_actions_panel}>
								<div className={styles.skel_actions_title} />
								<div className={styles.skel_actions_subtitle} />
								<div className={styles.skel_actions_btns}>
									<div className={styles.skel_btn} />
									<div className={styles.skel_btn} />
									<div className={styles.skel_btn} />
									<div className={styles.skel_btn} />
								</div>
							</div>
						</div>
					</div>
					<div className={styles.addon_details_left_column}>
						<div className={styles.skel_details_toggle} />
					</div>
				</div>
			</section>
		)
	}

	if (!status || deleted) {
		return (
			<section id='status-details' className={styles.page_section}>
				<div className={styles.theme_view_panel}>
					<div className={styles.addon_splitview_container}>
						<div className={styles.addon_details_right_column}>
							<div className={styles.addon_details_segment}>
								<a href='/statuses' className={styles.back_link}>
									← Back to Statuses
								</a>
								<h1 className={styles.title}>{deleted ? 'Status deleted' : 'Status not found'}</h1>
								<div className={styles.title_description}>
									{deleted
										? 'This status was deleted.'
										: 'This status may have been removed or is not available.'}
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>
		)
	}

	const cycles = status.configData?.statusCycles ?? []
	const maxLen = cycles.length || 1
	const localIndex = maxLen ? previewTick % maxLen : 0
	const cycleIndex = localIndex % maxLen
	const currentCycle = { text: cycles[cycleIndex]?.text ?? '' }
	const avatarSrc = status.authorAvatar || '/logo.png'

	const handleOpenInApp = async () => {
		if (openInAppState === 'loading') return

		setOpenInAppState('loading')
		setOpenInAppError('')

		const controller = new AbortController()
		const timeout = window.setTimeout(() => controller.abort(), 15000)

		try {
			const res = await fetch('/api/action/ticket', {
				method: 'POST',
				credentials: 'same-origin',
				cache: 'no-store',
				headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
				body: JSON.stringify({ kind: 'import-status', id: status.id }),
				signal: controller.signal,
			})

			if (!res.ok) {
				throw new Error(
					res.status === 404
						? 'Status not found on the server.'
						: 'Could not prepare the app link. Please try again.'
				)
			}

			const data = (await res.json()) as { deepLink?: unknown; expiresIn?: unknown }

			if (
				typeof data.deepLink !== 'string' ||
				!data.deepLink.startsWith('voidpresence://action?')
			) {
				throw new Error('The server returned an invalid link.')
			}

			if (
				typeof data.expiresIn !== 'number' ||
				!Number.isFinite(data.expiresIn) ||
				data.expiresIn <= 0
			) {
				throw new Error('The server returned an invalid expiry.')
			}

			setOpenInAppLink(data.deepLink)
			setOpenInAppExpiresAt(Date.now() + data.expiresIn * 1000)
			setOpenInAppState('ready')

			window.location.assign(data.deepLink)
		} catch (err) {
			setOpenInAppError(
				err instanceof Error && err.name === 'AbortError'
					? 'The server took too long to respond. Please try again.'
					: err instanceof Error
						? err.message
						: 'Could not open in app.'
			)
			setOpenInAppState('error')
		} finally {
			window.clearTimeout(timeout)
		}

		try {
			await fetch('/api/v1/analytics/configs', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ type: 'status_download', id: status.id }),
			})
		} catch {}
	}

	return (
		<section id='status-details' className={styles.page_section}>
			<div className={styles.theme_view_panel}>
				<div>
					<div
						className={`${styles.addon_splitview_container_statuses} ${styles.addon_splitview_container}`}
					>
						<div className={styles.addon_details_right_column}>
							<div className={styles.addon_details_segment}>
								<a href='/statuses' className={styles.back_link}>
									← Back to Statuses
								</a>
								<h1 className={styles.title}>{status.title}</h1>
								<div className={styles.title_description}>{status.description}</div>
								<section className={styles.addon_actions}>
									<div className={styles.btn_container}>
										<a
											href={`/profile/${encodeURIComponent(status.author)}?tag=${encodeURIComponent(
												String(status.authorTag ?? '').padStart(4, '0')
											)}`}
											className={styles.download_btn_primary}
										>
											Open profile
										</a>
									</div>
								</section>
								<section className={styles.about_addon}>
									<span className={styles.addon_metadata_row}>
										<strong>Downloads: </strong>
										{status.downloads.toLocaleString()}
									</span>
								</section>
							</div>
						</div>

						<div className={styles.addon_details_middle_column}>
							<div className={styles.rpc_card_preview}>
								<StatusPreview
									username={status.author || 'User'}
									discriminator={`#${String(status.authorTag ?? '') || '0001'}`}
									avatarSrc={avatarSrc}
									currentStatus={currentCycle}
									currentIndex={localIndex}
									config={status.configData}
								/>
							</div>
						</div>

						<div className={styles.addon_details_middle_column}>
							<div className={styles.actions_panel}>
								<h2 className={styles.actions_title}>Config actions</h2>
								<p className={styles.actions_subtitle}>
									Export or share this Discord Rich Presence status.
								</p>
								<div className={styles.actions_buttons}>
									{openInAppState === 'ready' && openInAppLink ? (
										<a
											href={openInAppLink}
											className={styles.action_btn_primary}
											onClick={e => {
												if (Date.now() >= openInAppExpiresAt) {
													e.preventDefault()
													setOpenInAppLink('')
													setOpenInAppExpiresAt(0)
													setOpenInAppState('idle')
												}
											}}
										>
											Open Void Presence again
											<span className={styles.action_btn_hint}>import .json</span>
										</a>
									) : (
										<button
											type='button'
											className={styles.action_btn_primary}
											disabled={openInAppState === 'loading'}
											aria-busy={openInAppState === 'loading'}
											onClick={() => void handleOpenInApp()}
										>
											{openInAppState === 'loading' ? 'Preparing…' : 'Open in app'}
											<span className={styles.action_btn_hint}>import .json</span>
										</button>
									)}
									{openInAppState === 'error' && openInAppError && (
										<p className={styles.error} role='alert' style={{ marginTop: '4px' }}>
											{openInAppError}
										</p>
									)}
									<DownloadJsonButton configId={status.id} />
									<CopyJsonButton configId={status.id} />
									{isOwn && (
										<button
											className={styles.action_btn_primary}
											disabled={deleting}
											onClick={handleDelete}
										>
											{deleting ? 'Deleting…' : 'Delete config'}
											<span className={styles.action_btn_hint}>delete .json</span>
										</button>
									)}
								</div>
							</div>
						</div>
					</div>

					<div className={styles.addon_details_left_column}>
						<StatusStructure status={status} />
					</div>
				</div>
			</div>
		</section>
	)
}
