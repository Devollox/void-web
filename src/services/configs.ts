import { type Config, mapRawToConfig, mapRawToStatus, type Status } from '@/services/firebase'
import { admin } from '@/services/firebase-admin'
import { redis } from '@/services/redis'
import { getCachedUser, getCachedUsers } from '@/services/user-cache'
import { type DataSnapshot } from 'firebase/database'

export type ConfigKind = 'presence' | 'status'

export type AnyConfigKind = ConfigKind | 'plugin'

const db = admin.database()

export function configRefBase(kind: AnyConfigKind): string {
	switch (kind) {
		case 'presence':
			return 'presence-configs'
		case 'status':
			return 'status-configs'
		default:
			return 'plugin-configs'
	}
}

export function statsKeyFor(kind: AnyConfigKind): string {
	switch (kind) {
		case 'presence':
			return 'stats:presence-downloads'
		case 'status':
			return 'stats:status-downloads'
		default:
			return 'stats:plugin-downloads'
	}
}

export async function getConfigRaw(kind: AnyConfigKind, id: string): Promise<any | null> {
	const snap = await db.ref(`${configRefBase(kind)}/${id}`).get()

	if (!snap.exists()) return null

	return snap.val()
}

export async function loadUser(authorId: string) {
	return getCachedUser(authorId)
}

async function resolveUsers(authorIds: Set<string>) {
	return getCachedUsers(Array.from(authorIds))
}

export function resolveAuthorFields(
	user: any,
	raw: any
): { avatar: string; name: string; tag: string | undefined } {
	const avatar = user?.avatar || user?.image || raw?.authorAvatar || '/logo.png'
	const name = user?.name || raw?.author || 'Unknown User'
	const tag = user?.tag != null ? String(user.tag).padStart(4, '0') : (raw?.authorTag ?? undefined)

	return { avatar, name, tag }
}

export function buildItemFromUser(
	id: string,
	raw: any,
	user: any,
	kind: ConfigKind
): Config | Status {
	const { avatar, name, tag } = resolveAuthorFields(user, raw)

	if (kind === 'presence') {
		const cfg = mapRawToConfig(id, raw, avatar, name)

		cfg.authorTag = tag

		return cfg
	}

	const st = mapRawToStatus(id, raw, avatar, name)

	st.authorTag = tag

	return st
}

function buildItem(
	id: string,
	raw: any,
	usersMap: Record<string, any>,
	kind: ConfigKind
): Config | Status {
	const authorId = raw.authorId ? String(raw.authorId) : null
	const user = authorId ? usersMap[authorId] : null

	return buildItemFromUser(id, raw, user, kind)
}

export async function incrementConfigDownloads(kind: AnyConfigKind, id: string): Promise<number> {
	let downloads = 0

	await db.ref(`${configRefBase(kind)}/${id}/downloads`).transaction((current: any) => {
		downloads = (Number(current) || 0) + 1

		return downloads
	})

	return downloads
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
	const zKey = statsKeyFor(kind)
	const refBase = configRefBase(kind)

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
		const snap = await db.ref(`${configRefBase('plugin')}/${id}`).get()

		if (!snap.exists()) return 0

		const raw = snap.val()

		return typeof raw.downloads === 'number'
			? raw.downloads
			: parseInt(String(raw.downloads ?? '0')) || 0
	} catch {
		return 0
	}
}
