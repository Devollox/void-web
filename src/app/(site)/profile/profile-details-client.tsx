'use client'

import type { Config } from '@/services/firebase'
import { ExternalLink, LogOut } from 'lucide-react'
import type { Session } from 'next-auth'
import { signOut } from 'next-auth/react'
import { normalizeTag } from './save-user-on-mount'

type Props = {
	user: Session['user']
	authorID: number | string
	session: Session
	lastConfig: Config | null
	tag?: string | null
}

export function ProfileDetailsClient({ user, tag: tagProp }: Props) {
	const tag = tagProp || normalizeTag(user.id ?? '') || '0001'

	return (
		<div className='grid grid-cols-1 gap-6 lg:grid-cols-[1fr_240px]'>
			<div className='flex items-center gap-4'>
				{user.image ? (
					<img
						src={user.image}
						alt=''
						width={56}
						height={56}
						className='size-14 rounded-full border border-border object-cover'
					/>
				) : (
					<div className='flex size-14 items-center justify-center rounded-full border border-border bg-bg-tertiary text-[20px] font-semibold text-text-secondary'>
						{(user.name ?? 'U').charAt(0).toUpperCase()}
					</div>
				)}
				<div className='flex flex-col gap-0.5'>
					<span className='text-[18px] leading-tight font-semibold text-text-primary'>
						{user.name || 'User'}
					</span>
					<span className='font-mono text-[12px] text-text-muted'>#{tag}</span>
				</div>
			</div>

			<aside className='flex flex-col gap-2'>
				<a
					href='/download'
					className='inline-flex h-9 w-full items-center justify-between gap-2 rounded-lg border border-border-secondary bg-bg-tertiary px-3 text-[13px] font-medium text-text-secondary transition-colors hover:bg-bg-elevated hover:text-text'
				>
					<span>Download app</span>
					<ExternalLink size={13} className='text-text-muted' />
				</a>

				<div className='h-px bg-border' />

				<button
					type='button'
					onClick={() => signOut({ callbackUrl: '/' })}
					className='inline-flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-[color-mix(in_srgb,var(--color-red)_25%,transparent)] bg-bg-secondary px-3 text-[13px] font-medium text-[var(--color-red)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-red)_6%,var(--color-bg-secondary))]'
				>
					<span>Sign out</span>
					<LogOut size={13} />
				</button>
			</aside>
		</div>
	)
}
