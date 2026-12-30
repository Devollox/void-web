import {
	type GithubReleasePayload,
	type OsPlatform,
	fetchLatestReleaseFromGithub,
	parseGithubApp,
	parseOsPlatform,
} from '@/services/github'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
	try {
		const body = (await req.json()) as GithubReleasePayload

		if (!body || !body.app) {
			return NextResponse.json(
				{ error: 'Invalid payload', message: 'app is required' },
				{ status: 400 }
			)
		}

		const app = parseGithubApp(body.app)

		if (!app) {
			return NextResponse.json({ error: 'Unknown app', app: body.app }, { status: 400 })
		}

		const platform: OsPlatform = parseOsPlatform(body.platform)

		const info = await fetchLatestReleaseFromGithub(app, platform)

		return NextResponse.json(info, { status: 200 })
	} catch (err) {
		const message = err instanceof Error ? err.message : JSON.stringify(err)

		return NextResponse.json({ error: 'Internal error', message }, { status: 500 })
	}
}
