import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { ImageResponse } from 'next/og'

export const OG_SIZE = { width: 1200, height: 630 }
export const OG_CONTENT_TYPE = 'image/png'

export interface OgOptions {
	title: string
	description: string
}

export async function generateOgImage({ title, description }: OgOptions) {
	const fontsDir = path.join(process.cwd(), 'public', 'fonts')
	const imagesDir = path.join(process.cwd(), 'public')

	const [interRegular, interSemiBold, logoData] = await Promise.all([
		readFile(path.join(fontsDir, 'Inter-Regular.ttf')),
		readFile(path.join(fontsDir, 'Inter-SemiBold.ttf')),
		readFile(path.join(imagesDir, 'logo.png')),
	])

	const logoBase64 = `data:image/png;base64,${logoData.toString('base64')}`

	return new ImageResponse(
		(
			<div
				style={{
					display: 'flex',
					flexDirection: 'column',
					justifyContent: 'space-between',
					width: '1200px',
					height: '630px',
					background: '#09090a',
					padding: '72px 80px',
					fontFamily: '"Inter"',
				}}
			>
				<img
					src={logoBase64}
					width={44}
					height={44}
					style={{ objectFit: 'contain' }}
				/>

				<div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
					<div
						style={{
							fontSize: '72px',
							fontWeight: 600,
							color: '#f7f8f8',
							letterSpacing: '-2.5px',
							lineHeight: 1,
							display: 'flex',
						}}
					>
						{title}
					</div>

					<div
						style={{
							fontSize: '28px',
							fontWeight: 400,
							color: '#4a4c52',
							letterSpacing: '-0.3px',
							lineHeight: 1.4,
							display: 'flex',
						}}
					>
						{description}
					</div>
				</div>
			</div>
		),
		{
			...OG_SIZE,
			fonts: [
				{ name: 'Inter', data: interRegular, style: 'normal', weight: 400 },
				{ name: 'Inter', data: interSemiBold, style: 'normal', weight: 600 },
			],
		},
	)
}
