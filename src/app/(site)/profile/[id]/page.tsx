import Page from '@/components/page'
import PageHeader from '@/components/page-header'
import type { AuthorConfigsResponse } from '@/services/firebase'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ProfileClient } from './profile-client'

type Props = { params: Promise<{ id: string }> | { id: string } }

export async function generateMetadata(props: Props): Promise<Metadata> {
	const { id } = await props.params

	return { title: `Profile · ${id}` }
}

async function fetchAuthorConfigs(tag: string): Promise<AuthorConfigsResponse | null> {
	const parts = tag.split('#')
	const username = parts[0] ?? ''
	const profileTag = parts[1] ?? ''
	const params = new URLSearchParams({ username, tag: profileTag })
	const res = await fetch(
		`${process.env.NEXTAUTH_URL}/api/v1/authors/resolve?${params.toString()}`,
		{ method: 'GET', cache: 'no-store' }
	)

	if (!res.ok) return null

	return (await res.json()) as AuthorConfigsResponse
}

export default async function ProfileByIdPage(props: Props) {
	const { id } = await props.params
	const decoded = decodeURIComponent(id)
	const data = await fetchAuthorConfigs(decoded)

	if (!data) notFound()

	const username = decoded.split('#')[0] ?? ''
	const profileTag = decoded.split('#')[1] ?? ''

	const displayName: string = data.user?.name || username || 'User'
	const avatarUrl = data.user?.avatar || data.user?.image || null
	const presenceCount = data.presenceConfigs.length
	const statusCount = data.statusConfigs.length

	return (
		<Page>
			<PageHeader
				title={displayName}
				subtitle=''
				rightSlot={
					<div className='flex items-center gap-2'>
						<span className='inline-flex items-center rounded-md border border-border-secondary bg-bg-tertiary px-2 py-1 text-[12px] font-medium text-text-secondary'>
							{presenceCount} presences
						</span>
						<span className='inline-flex items-center rounded-md border border-border-secondary bg-bg-tertiary px-2 py-1 text-[12px] font-medium text-text-secondary'>
							{statusCount} statuses
						</span>
					</div>
				}
			/>

			<div className='mx-auto w-full max-w-[var(--homepage-max-width)] px-5 pb-6 sm:px-[var(--homepage-padding-inset)]'>
				<div className='flex items-center gap-3'>
					{avatarUrl ? (
						<img
							src={avatarUrl}
							alt=''
							width={24}
							height={24}
							className='size-6 rounded-full border border-border object-cover'
						/>
					) : (
						<div className='flex size-6 items-center justify-center rounded-full border border-border bg-bg-tertiary text-[10px] font-semibold text-text-secondary'>
							{displayName.charAt(0).toUpperCase()}
						</div>
					)}
					<span className='text-[13px] font-medium text-text-secondary'>{displayName}</span>
					{profileTag && (
						<span className='font-mono text-[12px] text-text-muted'>#{profileTag}</span>
					)}
				</div>
			</div>

			<div className='mx-auto w-full max-w-[var(--homepage-max-width)] px-5 pb-24 sm:px-[var(--homepage-padding-inset)]'>
				<ProfileClient
					presenceConfigs={data.presenceConfigs}
					statusConfigs={data.statusConfigs}
					profileTag={profileTag}
					username={username}
				/>
			</div>
		</Page>
	)
}
