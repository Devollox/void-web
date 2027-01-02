'use client'

import { type Session } from 'next-auth'
import { useSession } from 'next-auth/react'
import { useEffect, useRef } from 'react'

export function normalizeTag(tag?: string): string | null {
	if (!tag) return null

	const digitsOnly = tag.replace(/\D/g, '')
	const head = digitsOnly.slice(0, 4)

	return head.padStart(4, '0')
}

export function SaveUserOnMount() {
	const { data: session, status } = useSession()
	const user = session?.user as Session['user'] & { provider?: string; tag?: string | null }
	const sentRef = useRef(false)

	useEffect(() => {
		if (status !== 'authenticated') return

		if (!user?.id) return

		if (sentRef.current) return

		sentRef.current = true

		fetch('/api/v1/auth/users/sync', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				userId: String(user.id),
				name: user.name,
				avatar: user.image,
				tag: user.tag ?? undefined,
				provider: user.provider ?? null,
			}),
		}).catch(() => {
			sentRef.current = false
		})
	}, [status, user?.id, user?.name, user?.image, user?.provider])

	return null
}
