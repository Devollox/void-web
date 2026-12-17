import { admin } from '@/services/firebase-admin'
import { type Config, mapRawToConfig, mapRawToStatus, type Status } from '@/services/firebase'
import { redis } from '@/services/redis'

const db = admin.database()

const USER_CACHE_TTL = 60 * 60
const CONFIG_CACHE_TTL = 10 * 60
const USERNAME_INDEX_TTL = 30 * 60

interface UserRaw {
	name?: string | null
	avatar?: string | null
	image?: string | null
	tag?: string | null
	authorTag?: string | null
	provider?: string | null
	createdAt?: number | null
	lastSeen?: number | null
	configs?: {
		presence?: Record<string, boolean>
		status?: Record<string, boolean>
	} | null
}

export interface AuthorUser {
	id?: string
	name: string | null
	avatar: string | null
	tag: string | null
	provider: string | null
	createdAt: number | null
	lastSeen: number | null
	configs?: {
		presence: Record<string, boolean>
		status: Record<string, boolean>
	}
}

export interface AuthorConfigsResult {
	user: AuthorUser | null
	presenceConfigs: Config[]
	statusConfigs: Status[]
}

async function getConfigCached(ref: string, id: string): Promise<unknown | null> {
	const key = `cache:config:${ref}:${id}`
	const cached = await redis.get<string>(key)
	if (cached) {
		try {
			return typeof cached === 'object' ? cached : JSON.parse(cached)
		} catch {}
	}
	const snap = await db.ref(`${ref}/${id}`).get()
	if (!snap.exists()) return null
	const val = snap.val()
	await redis.set(key, JSON.stringify(val), { ex: CONFIG_CACHE_TTL })
	return val
}

async function resolveUserIdByUsername(username: string, tag: string): Promise<string | null> {
	const indexKey = `idx:username:${username.toLowerCase()}:${tag.padStart(4, '0')}`
	const cached = await redis.get<string>(indexKey)
	if (cached) return cached

	const snap = await db.ref('users').get()
	if (!snap.exists()) return null

	const users = snap.val() as Record<string, any>
	const entry = Object.entries(users).find(
		([, u]) =>
			u.name === username &&
			(!tag || String(u.tag ?? '').padStart(4, '0') === String(tag).padStart(4, '0'))
	)

	if (!entry) return null

	const [authorId, userRaw] = entry

	await Promise.all([
		redis.set(indexKey, authorId, { ex: USERNAME_INDEX_TTL }),
		redis.set(
			`cache:user:${authorId}`,
			JSON.stringify({
				name: userRaw.name ?? null,
				avatar: userRaw.avatar ?? userRaw.image ?? null,
				provider: userRaw.provider ?? null,
				tag: userRaw.tag ?? null,
				createdAt: userRaw.createdAt ?? null,
				lastSeen: userRaw.lastSeen ?? null,
			}),
			{ ex: USER_CACHE_TTL }
		),
	])

	return authorId
}

async function fetchUserRaw(authorId: string): Promise<UserRaw | null> {
	const key = `cache:user:${authorId}`
	const cached = await redis.get<string>(key)
	if (cached) {
		try {
			return typeof cached === 'object' ? (cached as UserRaw) : (JSON.parse(cached) as UserRaw)
		} catch {}
	}
	const snap = await db.ref(`users/${authorId}`).get()
	if (!snap.exists()) return null
	const raw = snap.val() as UserRaw
	await redis.set(key, JSON.stringify(raw), { ex: USER_CACHE_TTL })
	return raw
}

async function loadConfigs(
	userRaw: UserRaw
): Promise<{ presenceConfigs: Config[]; statusConfigs: Status[] }> {
	const presenceMap = userRaw.configs?.presence || {}
	const statusMap = userRaw.configs?.status || {}
	const presenceIds = Object.keys(presenceMap).filter(id => presenceMap[id])
	const statusIds = Object.keys(statusMap).filter(id => statusMap[id])

	const avatarFromUser = userRaw.avatar || userRaw.image || '/logo.png'
	const tagFromUser = userRaw.tag || userRaw.authorTag || null
	const authorName = userRaw.name || 'Unknown User'
	const formattedTag = tagFromUser ? String(tagFromUser).padStart(4, '0') : undefined

	const [presenceRaws, statusRaws] = await Promise.all([
		Promise.all(presenceIds.map(id => getConfigCached('presence-configs', id))),
		Promise.all(statusIds.map(id => getConfigCached('status-configs', id))),
	])

	const presenceConfigs: Config[] = presenceRaws
		.map((raw, idx) => {
			if (!raw) return null
			return mapRawToConfig(presenceIds[idx]!, raw, avatarFromUser, authorName)
		})
		.filter((c): c is Config => c !== null)
		.map(c => ({ ...c, authorTag: formattedTag }))

	const statusConfigs: Status[] = statusRaws
		.map((raw, idx) => {
			if (!raw) return null
			return mapRawToStatus(statusIds[idx]!, raw, avatarFromUser, authorName)
		})
		.filter((c): c is Status => c !== null)
		.map(c => ({ ...c, authorTag: formattedTag }))

	return { presenceConfigs, statusConfigs }
}

export async function loadAuthorConfigs(authorId: string): Promise<AuthorConfigsResult | null> {
	const userRaw = await fetchUserRaw(authorId)
	if (!userRaw) return null

	const { presenceConfigs, statusConfigs } = await loadConfigs(userRaw)

	const avatarFromUser = userRaw.avatar || userRaw.image || '/logo.png'
	const tagFromUser = userRaw.tag || userRaw.authorTag || null
	const formattedTag = tagFromUser ? String(tagFromUser).padStart(4, '0') : null

	return {
		user: {
			id: authorId,
			name: userRaw.name || null,
			avatar: avatarFromUser,
			tag: formattedTag,
			provider: userRaw.provider || null,
			createdAt: userRaw.createdAt || null,
			lastSeen: userRaw.lastSeen || null,
			configs: {
				presence: Object.fromEntries(presenceConfigs.map(c => [c.id, true])),
				status: Object.fromEntries(statusConfigs.map(c => [c.id, true])),
			},
		},
		presenceConfigs,
		statusConfigs,
	}
}

export async function resolveAuthorByUsername(
	username: string,
	tag: string
): Promise<AuthorConfigsResult | null> {
	if (!username) return null

	const authorId = await resolveUserIdByUsername(username, tag)
	if (!authorId) return null

	return loadAuthorConfigs(authorId)
}
