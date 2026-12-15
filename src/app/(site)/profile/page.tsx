import { auth } from '@api/auth/[...nextauth]/route'
import Page from '@/components/page'
import PageHeader from '@components/page-header'
import type { Metadata } from 'next'
import { ProfileContainerClient } from './profile-container-client'
import { SaveUserOnMount } from './save-user-on-mount'

export const metadata: Metadata = {
  title: 'Your profile',
  description: 'View your Void Presence profile, session details, and all configs linked to your Author ID.',
  openGraph: {
    title: 'Void Presence – Profile',
    description: 'Manage your Discord Rich Presence configs, view your Author ID, and access your saved profiles.',
    url: '/profile',
  },
  alternates: { canonical: '/profile' },
}

type AuthorConfigsResponse = {
  user: {
    id: string
    name: string | null
    avatar: string | null
    provider: string | null
    createdAt: number | null
    lastSeen: number | null
  } | null
  presenceConfigs: any[]
  statusConfigs: any[]
}

async function fetchSelfConfigs(userId: string): Promise<AuthorConfigsResponse | null> {
  if (!userId) return null
  const res = await fetch(
    `${process.env.NEXTAUTH_URL}/api/v1/authors/${encodeURIComponent(userId)}/configs`,
    { method: 'GET', cache: 'no-store', headers: { 'Content-Type': 'application/json' } }
  )
  if (!res.ok) return null
  return (await res.json()) as AuthorConfigsResponse
}

export default async function ProfilePage() {
  const session = await auth()

  if (!session || !session.user) {
    return (
      <Page>
        <PageHeader title='Not signed in' subtitle='You need to sign in to view your profile.' />
        <div className='mx-auto w-full max-w-[var(--homepage-max-width)] px-5 pb-24 sm:px-[var(--homepage-padding-inset)]'>
          <div className='flex flex-col items-center gap-4 py-16 text-center'>
            <p className='text-[14px] text-text-secondary'>Sign in to access your profile and configs.</p>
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

  const user = session.user
  const userId = String(user.id ?? '')
  const configsData = await fetchSelfConfigs(userId)

  return (
    <Page>
      <PageHeader title='Your profile' subtitle='Session data and your configs.' />
      <SaveUserOnMount />
      <ProfileContainerClient
        initialConfigs={configsData?.presenceConfigs ?? []}
        initialStatuses={configsData?.statusConfigs ?? []}
        user={user}
        session={session}
        userId={userId}
      />
    </Page>
  )
}
