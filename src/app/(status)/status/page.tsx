import Page from '@/components/page'
import PageHeader from '@components/page-header'
import { PanelLayout } from '@components/panel-layout'
import { InfoBox } from '@components/status-info/info-box'
import { UptimeChart } from '@components/uptime/uptime-chart'
import type { Metadata } from 'next'
import styles from './status.module.scss'

export const metadata: Metadata = {
	title: 'Status',
	description:
		"Current Void Presence status and details about Discord's Rich Presence buttons visibility bug.",
	openGraph: {
		title: 'Void Presence - Status',
		description:
			"Check current Void Presence status and learn about Discord's Rich Presence buttons visibility issue.",
		url: '/status',
	},
	alternates: {
		canonical: '/status',
	},
}

export default function StatusPage() {
	const left = (
		<>
			<InfoBox
				title='Current status'
				lines={[
					'Void Presence is operating normally.',
					'Rich Presence updates are sent to Discord on schedule.',
					'The only limitation right now is a Discord-side bug with button visibility in your own client.',
				]}
			/>
			<InfoBox
				variant='secondary'
				title='What you will see'
				lines={[
					'In your own Discord client, Rich Presence buttons may be hidden or look inconsistent.',
					'Friends and other users still see and can click the buttons as expected, using your configured labels and URLs.',
				]}
			/>
			<InfoBox
				variant='muted'
				lines={[
					'If Discord changes this behavior in the future, Void Presence will continue working without additional steps from you.',
				]}
				linkHref='/docs'
				linkLabel='Read setup & troubleshooting'
			/>
		</>
	)

	const right = (
		<section className={styles.page_section}>
			<div className='rounded-lglg overflow-hidden border border-border bg-bg-secondary'>
				<div className='flex flex-col gap-4 p-5'>
					<div className='flex items-center justify-between'>
						<h3 className='text-[15px] font-semibold text-text-primary'>Service status</h3>
					</div>
					<UptimeChart />
				</div>
			</div>
			<div className='mt-4 overflow-hidden rounded-lg border border-border bg-bg-secondary'>
				<div className='flex flex-col gap-4 p-5'>
					<div className='flex items-center justify-between'>
						<h3 className='text-[15px] font-semibold text-text-primary'>Server configuration</h3>
					</div>
					<div className='rounded-lg border border-border bg-bg p-3'>
						<p className='text-[12px] font-semibold tracking-wider text-text-muted uppercase'>
							CPU
						</p>
						<p className='text-[13px] text-text-secondary'>1× 2.2 GHz</p>
					</div>
					<div className='rounded-lg border border-border bg-bg p-3'>
						<p className='text-[12px] font-semibold tracking-wider text-text-muted uppercase'>
							RAM
						</p>
						<p className='text-[13px] text-text-secondary'>0.5 GB</p>
					</div>
					<div className='rounded-lg border border-border bg-bg p-3'>
						<p className='text-[12px] font-semibold tracking-wider text-text-muted uppercase'>
							Storage
						</p>
						<p className='text-[13px] text-text-secondary'>10 GB HDD RAID</p>
					</div>
					<div className='rounded-lg border border-border bg-bg p-3'>
						<p className='text-[12px] font-semibold tracking-wider text-text-muted uppercase'>
							Network
						</p>
						<p className='text-[13px] text-text-secondary'>1 dedicated IP · Moscow</p>
					</div>
				</div>
			</div>
		</section>
	)

	return (
		<Page isApiHost={true}>
			<PageHeader
				title='Void Presence Status'
				subtitle='Void Presence is working normally; Discord may hide your own buttons, but others still see them.'
			/>
			<PanelLayout left={left} right={right} />
		</Page>
	)
}
