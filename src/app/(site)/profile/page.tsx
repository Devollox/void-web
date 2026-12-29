import Page from '@/components/page'
import { PageHero } from '@/components/ui/page-hero'
import { loadAuthorConfigs } from '@/services/authors'
import { auth } from '@api/v1/auth/[...nextauth]/route'
import type { Metadata } from 'next'
import { ProfileContainerClient } from './profile-container-client'
import { SaveUserOnMount } from './save-user-on-mount'

export const metadata: Metadata = {
	title: 'Your profile',
	description:
		'View your Void Presence profile, session details, and all configs linked to your Author ID.',
}

export default async function ProfilePage() {
	const session = await auth()

	if (!session || !session.user) {
		return (
			<Page>
				<PageHero title='Not signed in' description='Sign in to view your profile.' />
				<div className='mx-auto w-full max-w-[var(--homepage-max-width)] px-5 pb-24 sm:px-[var(--homepage-padding-inset)]'>
					<div className='flex flex-col items-center gap-4 py-16 text-center'>
						<p className='text-[14px] text-text-secondary'>
							Sign in to access your profile and configs.
						</p>
						<a
							href='/signin'
							className='inline-flex h-9 items-center justify-center rounded-lg bg-[#e5e5e6] px-4 text-[13px] font-semibold text-[#09090a] transition-colors hover:bg-white'
						>
							Sign in
						</a>
					</div>
				</div>
			</Page>
		)
	}

	const userId = String(session.user.id ?? '')
	const configsData = await loadAuthorConfigs(userId)

	return (
		<Page>
			<PageHero title='Your profile' description='Session data and your configs.' />
			<SaveUserOnMount />
			<ProfileContainerClient
				initialConfigs={configsData?.presenceConfigs ?? []}
				initialStatuses={configsData?.statusConfigs ?? []}
				user={session.user}
				session={session}
				userId={userId}
				tag={configsData?.user?.tag ?? null}
			/>
		</Page>
	)
}
