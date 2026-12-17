import Page from '@/components/page'
import { PageHero } from '@/components/ui/page-hero'
import { TimelineEntry } from '@/components/ui/timeline-entry'
import { UptimeChart, UptimeIncidents } from '@components/uptime-chart'
import type { Metadata } from 'next'
import Link from 'next/link'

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
	alternates: { canonical: '/status' },
}

export default function StatusPage() {
	return (
		<Page isApiHost={true}>
			<PageHero
				title='Status'
				description="Current service status and known issues with Discord's Rich Presence."
			/>

			<div className='mx-auto w-full max-w-[var(--homepage-max-width)] px-5 pb-32 sm:px-[var(--homepage-padding-inset)]'>
				<div className='relative'>
					<div className='absolute top-0 bottom-0 left-[140px] hidden w-px bg-border sm:block' />

					<div className='flex flex-col'>
						<TimelineEntry label='Services' title='Service uptime'>
							<UptimeChart />
						</TimelineEntry>

						<UptimeIncidents />

						<TimelineEntry label='Known issue' title='Button visibility in Discord' last>
							<div className='flex max-w-[560px] flex-col gap-4'>
								<p className='text-[14px] leading-[1.75] text-text-secondary'>
									In your own Discord client, Rich Presence buttons may appear hidden or
									inconsistent. This is a known Discord-side bug — it only affects what{' '}
									<span className='text-text-primary'>you</span> see in your own client.
								</p>
								<p className='text-[14px] leading-[1.75] text-text-secondary'>
									Friends and other users see the buttons correctly and can click them with your
									configured labels and URLs.
								</p>
								<div className='rounded-lg border border-dashed border-border p-4 text-[13px] leading-relaxed text-text-tertiary'>
									If Discord fixes this in a future update, Void Presence will continue working
									without any changes on your end.
								</div>
								<div>
									<Link
										href='/docs'
										className='inline-flex h-8 items-center rounded-lg border border-border-secondary bg-bg-tertiary px-3 text-[13px] font-medium text-text transition-colors hover:bg-bg-elevated'
									>
										Read setup &amp; troubleshooting
									</Link>
								</div>
							</div>
						</TimelineEntry>
					</div>
				</div>
			</div>
		</Page>
	)
}
