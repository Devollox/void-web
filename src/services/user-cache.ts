import { admin } from '@/services/firebase-admin'
import { redis } from '@/services/redis'

const db = admin.database()

export const USER_CACHE_TTL = 60 * 60

export interface CachedUser {
	name: string | null
	avatar: string | null
	rawAvatar: string | null
	image: string | null
	provider: string | null
	tag: string | null
	createdAt: number | null
	lastSeen: number | null
	configs?: {
		presence?: Record<string, boolean>
		status?: Record<string, boolean>
	} | null
}

function cacheKey(authorId: string): string {
	return `cache:user:${authorId}`
}

function fromRaw(raw: Record<string, any>): CachedUser {
	return {
		name: raw.name ?? null,
		avatar: raw.avatar ?? null,
		rawAvatar: raw.rawAvatar ?? null,
		image: raw.image ?? null,
		provider: raw.provider ?? null,
		tag: raw.tag ?? null,
		createdAt: raw.createdAt ?? null,
		lastSeen: raw.lastSeen ?? null,
		configs: raw.configs ?? null,
	}
}

export async function getCachedUser(authorId: string): Promise<CachedUser | null> {
	const cached = await redis.get<string>(cacheKey(authorId))

	if (cached) {
		try {
			return typeof cached === 'object'
				? (cached as CachedUser)
				: (JSON.parse(cached) as CachedUser)
		} catch {}
	}

	const snap = await db.ref(`users/${authorId}`).get()

	if (!snap.exists()) return null

	const user = fromRaw(snap.val() as Record<string, any>)

	await redis.set(cacheKey(authorId), JSON.stringify(user), { ex: USER_CACHE_TTL })

	return user
}

export async function setCachedUser(authorId: string, raw: Record<string, any>): Promise<void> {
	const user = fromRaw(raw)

	await redis.set(cacheKey(authorId), JSON.stringify(user), { ex: USER_CACHE_TTL })
}

export async function getCachedUsers(authorIds: string[]): Promise<Record<string, CachedUser>> {
	if (authorIds.length === 0) return {}

	const keys = authorIds.map(cacheKey)
	const cached = await redis.mget<string[]>(keys)

	const map: Record<string, CachedUser> = {}
	const missing: string[] = []

	cached.forEach((val, i) => {
		const id = authorIds[i]!

		if (val) {
			try {
				map[id] = typeof val === 'object' ? (val as CachedUser) : (JSON.parse(val) as CachedUser)
			} catch {
				missing.push(id)
			}
		} else {
			missing.push(id)
		}
	})

	if (missing.length === 0) return map

	if (missing.length > 5) {
		const allSnap = await db.ref('users').get()

		if (allSnap.exists()) {
			const allUsers = allSnap.val() as Record<string, any>

			await Promise.all(
				missing.map(async uid => {
					if (!allUsers[uid]) return

					const user = fromRaw(allUsers[uid])

					map[uid] = user
					await redis.set(cacheKey(uid), JSON.stringify(user), { ex: USER_CACHE_TTL })
				})
			)
		}
	} else {
		await Promise.all(
			missing.map(async uid => {
				const user = await getCachedUser(uid)

				if (user) map[uid] = user
			})
		)
	}

	return map
}
