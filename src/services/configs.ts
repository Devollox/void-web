import { type Config, mapRawToConfig, mapRawToStatus, type Status } from '@/services/firebase'
import { admin } from '@/services/firebase-admin'
import { redis } from '@/services/redis'
import { type DataSnapshot } from 'firebase/database'

export type ConfigKind = 'presence' | 'status'

const USER_CACHE_TTL = 60 * 60

const db = admin.database()

async function loadUser(authorId: string) {
	const redisKey = `cache:user:${authorId}`
	const cached = await redis.get<string>(redisKey)

	if (cached) {
		try {
			return typeof cached === 'object' ? cached : JSON.parse(cached)
		} catch {}
	}

	const snap = await db.ref(`users/${authorId}`).get()

	if (!snap.exists()) return null

	const raw = snap.val()
	const userData = {
		name: raw.name ?? null,
		avatar: raw.avatar ?? null,
		provider: raw.provider ?? null,
		tag: raw.tag ?? null,
		createdAt: raw.createdAt ?? null,
		lastSeen: raw.lastSeen ?? null,
	}

	await redis.set(redisKey, JSON.stringify(userData), { ex: USER_CACHE_TTL })

	return userData
}

async function resolveUsers(authorIds: Set<string>): Promise<Record<string, any>> {
	if (authorIds.size === 0) return {}

	const ids = Array.from(authorIds)
	const keys = ids.map(id => `cache:user:${id}`)
	const cached = await redis.mget<string[]>(keys)

	const map: Record<string, any> = {}
	const missing: string[] = []

	cached.forEach((val, i) => {
		const id = ids[i]!

		if (val) {
			try {
				map[id] = typeof val === 'object' ? val : JSON.parse(val)
			} catch {
				missing.push(id)
			}
		} else {
			missing.push(id)
		}
	})

	if (missing.length > 5) {
		const allSnap = await db.ref('users').get()

		if (allSnap.exists()) {
			const allUsers = allSnap.val() as Record<string, any>

			await Promise.all(
				missing.map(async uid => {
					if (!allUsers[uid]) return

					const userData = {
						name: allUsers[uid].name ?? null,
						avatar: allUsers[uid].avatar ?? null,
						provider: allUsers[uid].provider ?? null,
						tag: allUsers[uid].tag ?? null,
						createdAt: allUsers[uid].createdAt ?? null,
						lastSeen: allUsers[uid].lastSeen ?? null,
					}

					map[uid] = userData
					await redis.set(`cache:user:${uid}`, JSON.stringify(userData), { ex: USER_CACHE_TTL })
				})
			)
		}
	} else if (missing.length > 0) {
		await Promise.all(
			missing.map(async uid => {
				const u = await loadUser(uid)

				if (u) map[uid] = u
			})
		)
	}

	return map
}

function buildItem(
	id: string,
	raw: any,
	usersMap: Record<string, any>,
	kind: ConfigKind
): Config | Status {
	const authorId = raw.authorId ? String(raw.authorId) : null
	const user = authorId ? usersMap[authorId] : null
	const avatar = user?.avatar ?? user?.image ?? raw?.authorAvatar ?? '/logo.png'
	const name = user?.name ?? raw?.author ?? 'Unknown User'
	const tag = user?.tag != null ? String(user.tag).padStart(4, '0') : (raw?.authorTag ?? undefined)

	if (kind === 'presence') {
		const cfg = mapRawToConfig(id, raw, avatar, name)

		cfg.authorTag = tag

		return cfg
	}

	const st = mapRawToStatus(id, raw, avatar, name)

	st.authorTag = tag

	return st
}

export type FetchConfigsResult = {
	items: Array<Config | Status>
	total: number
	offset: number
	limit: number
}

export async function fetchConfigs(
	kind: ConfigKind,
	offset = 0,
	limit = 24
): Promise<FetchConfigsResult> {
	const zKey = kind === 'presence' ? 'stats:presence-downloads' : 'stats:status-downloads'
	const refBase = kind === 'presence' ? 'presence-configs' : 'status-configs'

	const rankedIds = await redis.zrange<string[]>(zKey, 0, -1, { rev: true, offset, count: limit })

	if (rankedIds && rankedIds.length > 0) {
		const snaps = await Promise.all(rankedIds.map((id: string) => db.ref(`${refBase}/${id}`).get()))

		const valid: Array<{ id: string; raw: any }> = []

		snaps.forEach((snap: DataSnapshot, idx: number) => {
			if (snap.exists()) valid.push({ id: rankedIds[idx]!, raw: snap.val() })
		})

		const authorIds = new Set(
			valid
				.map(v => v.raw?.authorId)
				.filter(Boolean)
				.map(String)
		)
		const usersMap = await resolveUsers(authorIds)
		const items = valid.map(({ id, raw }) => buildItem(id, raw, usersMap, kind))
		const total = await redis.zcard(zKey)

		return { items, total, offset, limit }
	}

	const snap = await db.ref(refBase).get()

	if (!snap.exists()) return { items: [], total: 0, offset, limit }

	const entries = Object.entries(snap.val() as Record<string, any>)
	const authorIds = new Set(
		entries
			.map(([, raw]) => raw?.authorId)
			.filter(Boolean)
			.map(String)
	)
	const usersMap = await resolveUsers(authorIds)

	const all = entries
		.map(([id, raw]) => buildItem(id, raw, usersMap, kind))
		.sort((a, b) => {
			const ad =
				typeof a.downloads === 'number'
					? a.downloads
					: parseInt(String((a as any).downloads ?? '0')) || 0
			const bd =
				typeof b.downloads === 'number'
					? b.downloads
					: parseInt(String((b as any).downloads ?? '0')) || 0

			return bd - ad
		})

	return { items: all.slice(offset, offset + limit), total: all.length, offset, limit }
}

export async function fetchPluginDownloads(id: string): Promise<number> {
	try {
		const snap = await db.ref(`plugin-configs/${id}`).get()

		if (!snap.exists()) return 0

		const raw = snap.val()

		return typeof raw.downloads === 'number'
			? raw.downloads
			: parseInt(String(raw.downloads ?? '0')) || 0
	} catch {
		return 0
	}
}
