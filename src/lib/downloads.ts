import { unstable_cache } from 'next/cache'
import { get, ref } from 'firebase/database'
import { db } from '@/services/firebase'

export const getTotalDownloads = unstable_cache(
	async (): Promise<number> => {
		try {
			const snap = await get(ref(db, 'stats/downloads/count'))
			const count: unknown = snap.val()

			return typeof count === 'number' && count > 0 ? count : 684
		} catch {
			return 684
		}
	},
	['total-downloads'],
	{ revalidate: 300 }
)
