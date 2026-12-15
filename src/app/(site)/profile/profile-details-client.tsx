'use client'

import type { Config } from '@/services/firebase';
import { Check, Copy, ExternalLink, LogOut, Zap } from 'lucide-react';
import type { Session } from 'next-auth';
import { signOut } from 'next-auth/react';
import { useState } from 'react';
import { normalizeTag } from './save-user-on-mount';

type Props = {
	user: any
	authorID: number | string
	session: Session
	lastConfig: Config | null
}

export function ProfileDetailsClient({ user, lastConfig, authorID }: Props) {
	const [copied, setCopied] = useState(false)

	const handleCopyUserId = async () => {
		if (!user?.id) return

		try {
			await navigator.clipboard.writeText(String(user.id))
			setCopied(true)
			setTimeout(() => setCopied(false), 1500)
		} catch {}
	}

	const tag = normalizeTag(user.id ?? '') || '0001'

	return (
		<div className='grid grid-cols-1 gap-6 lg:grid-cols-[1fr_272px]'>
			<div className='flex flex-col gap-4'>
				<div className='flex items-center gap-3'>
					{user.image && (
						<img
							src={user.image}
							alt=''
							width={48}
							height={48}
							className='size-12 rounded-full border border-border object-cover'
						/>
					)}
					<div>
						<div className='text-[16px] font-semibold text-text-primary'>{user.name || 'User'}</div>
						<div className='font-mono text-[12px] text-text-muted'>#{tag}</div>
					</div>
				</div>

				<div className='divide-y divide-border rounded-lglg border border-border bg-bg-secondary'>
					<div className='flex items-center justify-between px-4 py-3'>
						<span className='text-[13px] text-text-tertiary'>Email</span>
						<span className='text-[13px] text-text-secondary'>{user.email || '—'}</span>
					</div>
					<div className='flex items-center justify-between px-4 py-3'>
						<span className='text-[13px] text-text-tertiary'>Provider</span>
						<span className='font-mono text-[13px] text-text-secondary'>
							{user.provider || '—'}
						</span>
					</div>
					<div className='flex items-center justify-between px-4 py-3'>
						<span className='text-[13px] text-text-tertiary'>Author ID</span>
						<span className='font-mono text-[13px] text-text-secondary'>{String(authorID)}</span>
					</div>
				</div>
			</div>

			<aside className='flex flex-col gap-2'>
				<a
					href={`voidpresence://auth?authorId=${encodeURIComponent(String(authorID))}&name=${encodeURIComponent(user.name || '')}&provider=${encodeURIComponent(user.provider || '')}&avatar=${encodeURIComponent(user.image || '')}`}
					className='inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-[#e5e5e6] px-4 text-[13px] font-semibold text-[#09090a] transition-colors hover:bg-white'
				>
					<Zap size={13} />
					Connect in app
				</a>

				<button
					type='button'
					onClick={handleCopyUserId}
					className='group inline-flex h-9 w-full items-center justify-between gap-2 rounded-lg border border-border bg-bg-secondary px-3 text-[13px] font-medium text-text-secondary transition-all hover:bg-bg-tertiary hover:text-text'
				>
					<span>{copied ? 'Copied!' : 'Copy author ID'}</span>
					{copied ? (
						<Check size={13} className='text-[var(--color-green)]' />
					) : (
						<Copy size={13} className='text-text-muted' />
					)}
				</button>

				<a
					href='/download'
					className='inline-flex h-9 w-full items-center justify-between gap-2 rounded-lg border border-border bg-bg-secondary px-3 text-[13px] font-medium text-text-secondary transition-all hover:bg-bg-tertiary hover:text-text'
				>
					<span>Download app</span>
					<ExternalLink size={13} className='text-text-muted' />
				</a>

				<div className='h-px bg-border' />

				<button
					type='button'
					onClick={() => signOut({ callbackUrl: '/' })}
					className='inline-flex h-9 w-full items-center justify-between gap-2 rounded-lg border border-[color-mix(in_srgb,var(--color-red)_25%,transparent)] bg-bg-secondary px-3 text-[13px] font-medium text-[var(--color-red)] transition-all hover:bg-[color-mix(in_srgb,var(--color-red)_6%,var(--color-bg-secondary))]'
				>
					<span>Sign out</span>
					<LogOut size={13} />
				</button>
			</aside>
		</div>
	)
}
