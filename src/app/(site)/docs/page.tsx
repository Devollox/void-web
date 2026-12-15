import Page from '@/components/page'
import PageHeader from '@components/page-header'
import { PanelLayout } from '@components/panel-layout'
import { InfoBox } from '@components/status-info/info-box'
import type { Metadata } from 'next'

export const metadata: Metadata = {
	title: 'Docs',
	description:
		'Void Presence documentation: learn how to install, configure, and debug your Discord Rich Presence.',
	openGraph: {
		title: 'Void Presence - Docs',
		description:
			'Read the full Void Presence documentation including features, setup steps, and usage tips.',
		url: '/docs',
	},
	alternates: {
		canonical: '/docs',
	},
}

const config = {
	cycles: [
		{
			details: 'DETAILS',
			state: 'STATE',
		},
	],
	imageCycles: [
		{
			largeImage:
				'https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExZGE0ZXVvY3QwbmkyN2Vkbmg3ZHo1OXZkcW13OXU4aHphaWpvbndiNSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/PkKzNQjwPy7GvxZbfe/giphy.gif',
			largeText: 'largeText',
		},
	],
	buttonPairs: [
		{
			label1: 'BUTTON 1',
			url1: 'https',
			label2: 'BUTTON 2',
			url2: 'https',
		},
	],
}

export default function DocsPage() {
	const left = (
		<>
			<InfoBox
				title='Getting started'
				lines={[
					'Install the desktop client, create a Discord application, then configure your first Rich Presence profile in the main window.',
				]}
			/>
			<InfoBox
				variant='secondary'
				title='Need the app?'
				lines={[
					'Download the latest Void Presence build on the download page and follow this guide to configure it.',
				]}
				linkHref='/download'
				linkLabel='Go to download page'
			/>
			<InfoBox
				variant='secondary'
				title='Where are my configs?'
				lines={['You can find all your saved configurations right here in your profile.']}
				linkHref='/profile'
				linkLabel='View my configs'
			/>
			<InfoBox
				variant='muted'
				lines={[
					'If buttons or images are missing in Discord, open the status page to check setup, RPC connection and common issues.',
				]}
				linkHref='/status'
				linkLabel='Read setup & troubleshooting'
			/>
		</>
	)

	const right = (
		<article className='flex flex-col gap-6'>
			<section className='flex flex-col gap-3 rounded-lg border border-border bg-bg-secondary p-5'>
				<h3 className='text-[15px] font-semibold text-text-primary'>Overview</h3>
				<p className='text-[13px] leading-relaxed text-text-secondary'>
					Void Presence is an advanced Discord Rich Presence manager with customizable button pairs,
					text cycles, image rotation and profile management via drag and drop.
				</p>
			</section>

			<section className='rounded-lglg gap-3lg flex flex-col border border-border bg-bg-secondary p-5'>
				<h3 className='text-[13px] font-semibold tracking-wider text-text-muted uppercase'>
					Quick usage
				</h3>

				<div className='rounded-lglglg border border-border bg-bg p-4'>
					<div className='mb-3 flex items-center justify-between'>
						<div className='inline-flex items-center gap-1.5 rounded-full border border-border bg-bg-elevated px-2.5 py-0.5 text-[11px] font-medium text-text-muted'>
							<span className='size-1.5 rounded-full bg-[var(--color-green)]' />
							<span>ACTIVE SESSION</span>
						</div>
						<div className='flex flex-col items-end'>
							<span className='text-[12px] font-medium text-text-secondary'>Idle</span>
							<span className='text-[11px] text-text-muted'>Waiting for Discord</span>
						</div>
					</div>

					<div className='mb-2 flex items-center gap-2'>
						<span className='w-24 shrink-0 text-[12px] text-text-muted'>client id</span>
						<input
							className='w-full rounded-lg border border-border bg-bg-elevated px-3 py-1.5 text-[13px] text-text-secondary outline-none'
							placeholder='Application ID'
							readOnly
							value='123456789012345678'
						/>
						<button className='rounded-lg border border-border bg-bg-tertiary px-3 py-1.5 text-[13px] text-text-secondary transition-colors hover:bg-bg-elevated'>
							save
						</button>
					</div>

					<div className='mb-3 flex items-center gap-2'>
						<span className='w-24 shrink-0 text-[12px] text-text-muted'>update(sec)</span>
						<input
							className='w-full rounded-lg border border-border bg-bg-elevated px-3 py-1.5 text-[13px] text-text-secondary outline-none'
							placeholder='30'
							readOnly
						/>
					</div>

					<div className='flex flex-col gap-2'>
						<div className='rounded-lg border border-border bg-bg-elevated p-3'>
							<div className='mb-1.5 flex items-center justify-between'>
								<span className='text-[12px] font-medium text-text-secondary'>
									Details &amp; State
								</span>
								<button className='rounded border border-border bg-bg-tertiary px-2 py-0.5 text-[11px] text-text-muted transition-colors hover:bg-bg-elevated'>
									+ DETAILS &amp; STATE
								</button>
							</div>
							<div className='text-[11px] text-text-muted'>left column · text rows</div>
						</div>

						<div className='rounded-lg border border-border bg-bg-elevated p-3'>
							<div className='mb-1.5 flex items-center justify-between'>
								<span className='text-[12px] font-medium text-text-secondary'>images</span>
								<button className='rounded border border-border bg-bg-tertiary px-2 py-0.5 text-[11px] text-text-muted transition-colors hover:bg-bg-elevated'>
									+ image
								</button>
							</div>
							<div className='text-[11px] text-text-muted'>
								center/right · large / small keys (small image and hover text are optional)
							</div>
						</div>

						<div className='rounded-lg border border-border bg-bg-elevated p-3'>
							<div className='mb-1.5 flex items-center justify-between'>
								<span className='text-[12px] font-medium text-text-secondary'>button pairs</span>
								<button className='rounded border border-border bg-bg-tertiary px-2 py-0.5 text-[11px] text-text-muted transition-colors hover:bg-bg-elevated'>
									+ pair
								</button>
							</div>
							<div className='text-[11px] text-text-muted'>bottom block · button 1 / button 2</div>
						</div>
					</div>
				</div>

				<ol className='flex list-decimal flex-col gap-2 pl-4'>
					<li className='text-[13px] leading-relaxed text-text-secondary'>
						Open Discord desktop and keep it running. In Void Presence, the status chip at the top
						of the main card (same as in the mini preview above) will switch from "Waiting for
						Discord" once the RPC connection is ready.
					</li>
					<li className='text-[13px] leading-relaxed text-text-secondary'>
						In the{' '}
						<a
							style={{ color: 'white', textDecoration: 'underline' }}
							href='https://discord.com/developers/applications'
							target='_blank'
							rel='noreferrer'
						>
							Discord Developer Portal
						</a>
						,{' '}
						<code className='rounded bg-bg-elevated px-1.5 py-0.5 font-mono text-[12px] text-text-secondary'>
							New Application
						</code>
						, give it a name and choose an{' '}
						<code className='rounded bg-bg-elevated px-1.5 py-0.5 font-mono text-[12px] text-text-secondary'>
							App icon
						</code>
						. This icon will be used as the avatar of your activity when you are in a Discord voice
						or text channel.
					</li>
					<li className='text-[13px] leading-relaxed text-text-secondary'>
						On the application page, copy the{' '}
						<code className='rounded bg-bg-elevated px-1.5 py-0.5 font-mono text-[12px] text-text-secondary'>
							APPLICATION ID
						</code>{' '}
						and paste it into the rounded{' '}
						<code className='rounded bg-bg-elevated px-1.5 py-0.5 font-mono text-[12px] text-text-secondary'>
							client id
						</code>{' '}
						field at the top of the main card in Void Presence (see the first row in the preview).
						Then click the{' '}
						<code className='rounded bg-bg-elevated px-1.5 py-0.5 font-mono text-[12px] text-text-secondary'>
							save
						</code>{' '}
						button on the right of this row.
					</li>
					<li className='text-[13px] leading-relaxed text-text-secondary'>
						In the row below, set{' '}
						<code className='rounded bg-bg-elevated px-1.5 py-0.5 font-mono text-[12px] text-text-secondary'>
							update(sec)
						</code>{' '}
						– this is how often Void Presence will move to the next entry in your cycles (for
						example, 30 seconds for a slow rotation).
					</li>
					<li className='text-[13px] leading-relaxed text-text-secondary'>
						In the{' '}
						<code className='rounded bg-bg-elevated px-1.5 py-0.5 font-mono text-[12px] text-text-secondary'>
							Details &amp; State
						</code>{' '}
						block on the left side of the main card (first small block in the preview), click{' '}
						<code className='rounded bg-bg-elevated px-1.5 py-0.5 font-mono text-[12px] text-text-secondary'>
							+ DETAILS &amp; STATE
						</code>
						. In each new row that appears, type the top line into the first pill input (Details)
						and the second line into the lower pill input (State).
					</li>
					<li className='text-[13px] leading-relaxed text-text-secondary'>
						In the{' '}
						<code className='rounded bg-bg-elevated px-1.5 py-0.5 font-mono text-[12px] text-text-secondary'>
							images
						</code>{' '}
						block (middle block in the preview), click{' '}
						<code className='rounded bg-bg-elevated px-1.5 py-0.5 font-mono text-[12px] text-text-secondary'>
							+ image
						</code>
						. For each row, fill the large image key, and optionally the small image key and hover
						texts – these fields can be left empty if you only need one image without captions.
					</li>
					<li className='text-[13px] leading-relaxed text-text-secondary'>
						In the{' '}
						<code className='rounded bg-bg-elevated px-1.5 py-0.5 font-mono text-[12px] text-text-secondary'>
							button pairs
						</code>{' '}
						block (bottom block in the preview), click{' '}
						<code className='rounded bg-bg-elevated px-1.5 py-0.5 font-mono text-[12px] text-text-secondary'>
							+ pair
						</code>
						. In each row, type the label and HTTPS URL for Button 1 and optionally Button 2; if
						Button 2 is empty, only the first button will appear in Discord.
					</li>
					<li className='text-[13px] leading-relaxed text-text-secondary'>
						When all fields are filled, click the{' '}
						<code className='rounded bg-bg-elevated px-1.5 py-0.5 font-mono text-[12px] text-text-secondary'>
							Save and Restart Presence
						</code>{' '}
						button under the main card in the app to apply your configuration. The current payload
						panel at the bottom of the window will show exactly what is being sent to Discord.
					</li>
				</ol>

				<p className='text-[13px] leading-relaxed text-text-secondary'>
					Click{' '}
					<code className='rounded bg-bg-elevated px-1.5 py-0.5 font-mono text-[12px] text-text-secondary'>
						Save and Restart Presence
					</code>{' '}
					after each change – the app will automatically save your configuration and restart the
					active Rich Presence session with the updated details, images and buttons.
				</p>

				<div className='flex flex-col gap-3'>
					<div className='text-center text-[11px] font-medium tracking-widest text-text-muted uppercase'>
						<span>YOUR APP NAME from Discord Developer Portal</span>
					</div>
					<div className='flex flex-col gap-1'>
						<div>
							<code className='font-mono text-[11px] text-text-secondary'>details</code> - main line
							(from Details input)
						</div>
						<div>
							<code className='font-mono text-[11px] text-text-secondary'>state</code> - subtitle
							(from State input)
						</div>
						<div>
							<code className='font-mono text-[11px] text-text-secondary'>largeImage</code> - main
							artwork (from Images block)
						</div>
						<div>
							<code className='font-mono text-[11px] text-text-secondary'>buttons</code> - clickable
							links (from Button pairs)
						</div>
					</div>
				</div>

				<p className='text-[13px] leading-relaxed text-text-secondary'>
					<strong>App icon is important:</strong> This icon appears as your activity avatar when
					you're in Discord voice/text channels. Upload a 512x512 PNG with transparent background
					for best results.
				</p>
			</section>

			<section className='rounded-lglg gap-3lg flex flex-col border border-border bg-bg-secondary p-5'>
				<h3 className='text-[13px] font-semibold tracking-wider text-text-muted uppercase'>
					How cycles work
				</h3>
				<p className='text-[13px] leading-relaxed text-text-secondary'>
					Internally, each list (text, images, buttons) is an ordered array of rows. On every tick,
					Void Presence moves an index forward and uses the row at that position for the next Rich
					Presence update.
				</p>
				<ul className='flex flex-col gap-1.5 pl-4'>
					<li className='text-[13px] leading-relaxed text-text-secondary'>
						Text cycle – rows from the Details &amp; State list are used for the main and secondary
						lines in Discord.
					</li>
					<li className='text-[13px] leading-relaxed text-text-secondary'>
						Image cycle – rows from the images list control large/small image keys and their hover
						texts.
					</li>
					<li className='text-[13px] leading-relaxed text-text-secondary'>
						Button cycle – rows from the button pairs list control the two clickable buttons;
						missing second button is simply ignored.
					</li>
					<li className='text-[13px] leading-relaxed text-text-secondary'>
						If a list has only one row, the same values repeat on every step while other lists still
						rotate through their own rows.
					</li>
				</ul>
			</section>

			<section className='rounded-lglg gap-3lg flex flex-col border border-border bg-bg-secondary p-5'>
				<h3 className='text-[13px] font-semibold tracking-wider text-text-muted uppercase'>
					Cycles UI demo
				</h3>
				<p className='text-[13px] leading-relaxed text-text-secondary'>
					This example mirrors the Details &amp; State section in the desktop app: a label row, a
					rounded "+ Details &amp; State" button and a vertical list of draggable rows inside the
					cycles-list area.
				</p>

				<div className='rounded-lglglg border border-border bg-bg p-4'>
					<div className='mb-3 flex items-center justify-between'>
						<span className='text-[13px] font-medium text-text-secondary'>Details &amp; State</span>
						<button className='rounded-lg border border-border bg-bg-tertiary px-3 py-1.5 text-[13px] text-text-secondary transition-colors hover:bg-bg-elevated'>
							+ DETAILS &amp; STATE
						</button>
					</div>
					<div className='flex flex-col gap-2' aria-label='cycles-list'>
						<div className='flex items-center gap-2 rounded-lg border border-border bg-bg-elevated p-2'>
							<div className='flex flex-1 flex-col gap-1.5'>
								<input
									className='w-full rounded border border-border bg-bg px-2.5 py-1 text-[13px] text-text-secondary outline-none'
									placeholder='Working on Void Presence'
									readOnly
									aria-label='Working on Void Presence'
								/>
								<input
									className='w-full rounded border border-border bg-bg px-2.5 py-1 text-[13px] text-text-secondary outline-none'
									placeholder='Idle · Desktop client'
									readOnly
									aria-label='Idle · Desktop client'
								/>
							</div>
							<button className='shrink-0 text-[16px] text-text-muted hover:text-text'>×</button>
						</div>
						<div className='flex items-center gap-2 rounded-lg border border-border bg-bg-elevated p-2'>
							<div className='flex flex-1 flex-col gap-1.5'>
								<input
									className='w-full rounded border border-border bg-bg px-2.5 py-1 text-[13px] text-text-secondary outline-none'
									placeholder='Playing Escape from Tarkov'
									readOnly
									aria-label='Playing Escape from Tarkov'
								/>
								<input
									className='w-full rounded border border-border bg-bg px-2.5 py-1 text-[13px] text-text-secondary outline-none'
									placeholder='Custom RPC overlay'
									readOnly
									aria-label='Custom RPC overlay'
								/>
							</div>
							<button className='shrink-0 text-[16px] text-text-muted hover:text-text'>×</button>
						</div>
						<div className='flex items-center gap-2 rounded-lg border border-border bg-bg-elevated p-2 opacity-70 ring-1 ring-border'>
							<div className='flex flex-1 flex-col gap-1.5'>
								<input
									className='w-full rounded border border-border bg-bg px-2.5 py-1 text-[13px] text-text-secondary outline-none'
									placeholder='Browsing configs on website'
									readOnly
									aria-label='Browsing configs on website'
								/>
								<input
									className='w-full rounded border border-border bg-bg px-2.5 py-1 text-[13px] text-text-secondary outline-none'
									placeholder='Drag & drop profiles'
									readOnly
									aria-label='Drag & drop profiles'
								/>
							</div>
							<button className='shrink-0 text-[16px] text-text-muted hover:text-text'>×</button>
						</div>
					</div>
					<div className='mt-3 flex items-center gap-2'>
						<div className='inline-flex items-center rounded-full border border-border bg-bg-elevated px-2.5 py-0.5 text-[11px] font-medium text-text-muted'>
							UPDATE(SEC): 30
						</div>
						<div className='inline-flex items-center rounded-full border border-border bg-bg-elevated px-2.5 py-0.5 text-[11px] font-medium text-text-muted'>
							3 STEPS IN CYCLE
						</div>
					</div>
				</div>

				<p className='text-[13px] leading-relaxed text-text-secondary'>
					In the real app, each row in the cycles-list is draggable: on drag it darkens, gets a glow
					border and shadow, and you can drop it above or below other rows to change the order in
					which statuses appear in Discord.
				</p>
			</section>

			<section className='rounded-lglg gap-3lg flex flex-col border border-border bg-bg-secondary p-5'>
				<h3 className='text-[13px] font-semibold tracking-wider text-text-muted uppercase'>
					Payload &amp; logs
				</h3>
				<p className='text-[13px] leading-relaxed text-text-secondary'>
					Below the main card, the current payload block shows the Buttons, Object, State and Uptime
					fields that match what is currently sent to Discord, and the logs tab collects a
					scrollable list of update entries.
				</p>

				<div className='rounded-lglglg border border-border bg-bg p-4'>
					<div className='mb-3 text-[11px] font-semibold tracking-wider text-text-muted uppercase'>
						current payload
					</div>
					<div className='grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5'>
						<span className='text-[12px] text-text-muted'>Buttons</span>
						<span className='font-mono text-[12px] text-text-secondary'>Support · Website</span>
						<span className='text-[12px] text-text-muted'>Object</span>
						<span className='font-mono text-[12px] text-text-secondary'>
							void_presence_activity_v2
						</span>
						<span className='text-[12px] text-text-muted'>State</span>
						<span className='font-mono text-[12px] text-text-secondary'>Idle · Desktop client</span>
						<span className='text-[12px] text-text-muted'>Uptime</span>
						<span className='font-mono text-[12px] text-text-secondary'>00:12:34</span>
					</div>
					<div className='mt-3 text-[11px] text-text-muted'>last update: OK · 3 cycles</div>
				</div>

				<div className='rounded-lglg border border-border bg-bg p-4'>
					<div className='mb-3 flex items-center justify-between'>
						<span className='text-[11px] font-semibold tracking-wider text-text-muted uppercase'>
							logs
						</span>
						<span className='font-mono text-[11px] text-text-muted'>3 entries</span>
					</div>
					<div className='flex flex-col gap-2'>
						<div className='flex items-start gap-2.5'>
							<span className='mt-1 size-1.5 shrink-0 rounded-full bg-[var(--color-green)]' />
							<div>
								<div className='text-[13px] text-text-secondary'>Presence updated</div>
								<div className='text-[11px] text-text-muted'>OK · 18:32:10</div>
							</div>
						</div>
						<div className='flex items-start gap-2.5'>
							<span className='mt-1 size-1.5 shrink-0 rounded-full bg-[var(--color-green)]' />
							<div>
								<div className='text-[13px] text-text-secondary'>Presence updated</div>
								<div className='text-[11px] text-text-muted'>OK · 18:31:40</div>
							</div>
						</div>
						<div className='flex items-start gap-2.5'>
							<span className='mt-1 size-1.5 shrink-0 rounded-full bg-[var(--color-warn)]' />
							<div>
								<div className='text-[13px] text-text-secondary'>Discord not detected</div>
								<div className='text-[11px] text-text-muted'>WARN · 18:30:02</div>
							</div>
						</div>
					</div>
				</div>
			</section>

			<section className='rounded-lglg flex flex-col gap-3 border border-border bg-bg-secondary p-5'>
				<h3 className='text-[13px] font-semibold tracking-wider text-text-muted uppercase'>
					Profiles &amp; cloud sync
				</h3>
				<p className='text-[13px] leading-relaxed text-text-secondary'>
					Profiles store your cycles, images, buttons and client settings so you can quickly switch
					between different setups.
				</p>

				<div className='rounded-lg border border-border bg-bg p-4'>
					<div className='mb-3 flex items-center justify-between'>
						<span className='text-[13px] font-medium text-text-secondary'>Profiles</span>
						<span className='text-[11px] text-text-muted'>save / load presets</span>
					</div>
					<div className='mb-2 flex items-center gap-2'>
						<span className='w-20 shrink-0 text-[12px] text-text-muted'>name</span>
						<input
							className='w-full rounded-lg border border-border bg-bg-elevated px-3 py-1.5 text-[13px] text-text-secondary outline-none'
							placeholder='config name'
							readOnly
							value='Tarkov · Stream'
						/>
						<button className='rounded-lg border border-border bg-bg-tertiary px-3 py-1.5 text-[13px] text-text-secondary transition-colors hover:bg-bg-elevated'>
							save
						</button>
					</div>
					<div className='mb-3 flex items-center gap-2'>
						<span className='w-20 shrink-0 text-[12px] text-text-muted'>author ID</span>
						<input
							className='w-full rounded-lg border border-border bg-bg-elevated px-3 py-1.5 text-[13px] text-text-secondary outline-none'
							placeholder='optional author ID for cloud sync'
							readOnly
							value='vp_devollox'
						/>
					</div>
					<div className='mb-2 flex items-center justify-between'>
						<span className='text-[12px] font-medium text-text-muted'>saved configs</span>
						<div className='flex items-center gap-1.5'>
							<button className='rounded border border-border bg-bg-tertiary px-2 py-0.5 text-[11px] text-text-muted transition-colors hover:bg-bg-elevated'>
								export
							</button>
							<button className='rounded border border-border bg-bg-tertiary px-2 py-0.5 text-[11px] text-text-muted transition-colors hover:bg-bg-elevated'>
								+ config
							</button>
						</div>
					</div>
					<div className='flex flex-col gap-1.5'>
						<div className='flex items-center justify-between rounded-lg border border-border bg-bg-elevated p-2.5'>
							<div>
								<div className='text-[13px] font-medium text-text-secondary'>Tarkov · Stream</div>
								<div className='text-[11px] text-text-muted'>3 text, 2 images, 2 buttons</div>
							</div>
							<button className='rounded border border-border bg-bg-tertiary px-2.5 py-1 text-[12px] text-text-secondary transition-colors hover:bg-bg-elevated'>
								load
							</button>
						</div>
						<div className='flex items-center justify-between rounded-lg border border-border bg-bg-elevated p-2.5'>
							<div>
								<div className='text-[13px] font-medium text-text-secondary'>Dev · Website</div>
								<div className='text-[11px] text-text-muted'>2 text, 1 image, 1 button</div>
							</div>
							<button className='rounded border border-border bg-bg-tertiary px-2.5 py-1 text-[12px] text-text-secondary transition-colors hover:bg-bg-elevated'>
								load
							</button>
						</div>
					</div>
				</div>

				<p className='text-[13px] leading-relaxed text-text-secondary'>
					Export and import use JSON files that match exactly the buttonPairs, cycles and
					imageCycles structures from the desktop client, so shared profiles behave the same on
					another machine.
				</p>
			</section>

			<section className='flex flex-col gap-3 rounded-lg border border-border bg-bg-secondary p-5'>
				<h3 className='text-[13px] font-semibold tracking-wider text-text-muted uppercase'>
					Features
				</h3>
				<ul className='flex flex-col gap-1.5 pl-4'>
					<li className='text-[13px] leading-relaxed text-text-secondary'>
						Custom button pairs – Multiple button sets with labels and URLs; leave the second empty
						if you only need a single button.
					</li>
					<li className='text-[13px] leading-relaxed text-text-secondary'>
						Status cycles – Rotate multiple details and state texts on a timer, independently from
						images and buttons.
					</li>
					<li className='text-[13px] leading-relaxed text-text-secondary'>
						Image rotation – Cycle through large and small Rich Presence images; shorter image lists
						are reused automatically.
					</li>
					<li className='text-[13px] leading-relaxed text-text-secondary'>
						Profiles with drag &amp; drop – Create and reorder presence presets.
					</li>
					<li className='text-[13px] leading-relaxed text-text-secondary'>
						Config import / export – Move setups between machines via JSON.
					</li>
					<li className='text-[13px] leading-relaxed text-text-secondary'>
						Auto-launch &amp; auto-hide – Optional start on boot and to tray.
					</li>
				</ul>
			</section>
		</article>
	)

	return (
		<Page>
			<PageHeader
				title='Void Presence Docs'
				subtitle='Learn how to install, configure and debug your Discord Rich Presence.'
			/>
			<PanelLayout left={left} right={right} />
		</Page>
	)
}
