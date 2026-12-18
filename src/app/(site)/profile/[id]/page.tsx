import Page from '@/components/page'
import { PageHero } from '@/components/ui/page-hero'
import { resolveAuthorByUsername } from '@/services/authors'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ProfileClient } from './profile-client'

type Props = {
	params: Promise<{ id: string }> | { id: string }
	searchParams:
		| Promise<Record<string, string | string[] | undefined>>
		| Record<string, string | string[] | undefined>
}

export async function generateMetadata(props: Props): Promise<Metadata> {
	const { id } = await props.params

	return { title: `Profile · ${decodeURIComponent(id)}` }
}

export default async function ProfileByIdPage(props: Props) {
	const { id } = await props.params
	const sp = await props.searchParams

	const username = decodeURIComponent(id)

	let profileTag = ''

	if (typeof sp.tag === 'string') {
		profileTag = sp.tag
	} else if (username.includes('#')) {
		profileTag = username.split('#')[1] ?? ''
	}

	const cleanUsername = username.split('#')[0] ?? username

	const data = await resolveAuthorByUsername(cleanUsername, profileTag)

	if (!data) notFound()

	const displayName = data.user?.name || cleanUsername || 'User'
	const avatarUrl = data.user?.avatar || null

	return (
		<Page>
			<PageHero title={displayName} description='' />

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
					username={cleanUsername}
				/>
			</div>
		</Page>
	)
}
