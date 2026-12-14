import AnnouncementBadge from '@/components/ui/announcement-badge'
import { getTotalDownloads } from '@/lib/downloads'
import { getLatestReleaseLinks } from '@/lib/releases'
import HeroActions from './hero-action'
import HeroVideo from './hero-video'

export default async function Hero() {
	const [links, downloadsCount] = await Promise.all([getLatestReleaseLinks(), getTotalDownloads()])

	return (
		<section className='relative mx-auto flex w-full max-w-[var(--homepage-max-width)] flex-col gap-8 px-5 pt-28 sm:px-[var(--homepage-padding-inset)] sm:pt-32'>
			<div className='flex flex-col gap-4'>
				<h1 className='text-[32px] leading-[1.05] font-semibold tracking-[-0.015em] text-pretty text-text-primary sm:text-[40px] md:text-[44px]'>
					Your Discord presence, <br className='hidden sm:block' />
					completely in your hands
				</h1>

				<p className='max-w-[540px] text-[15px] leading-relaxed text-text-secondary sm:text-[17px]'>
					Customize your Rich Presence, automate status schedules.
				</p>
			</div>

			<div className='flex w-full min-w-0 flex-wrap items-center justify-between gap-4'>
				<div className='flex flex-wrap items-center gap-4'>
					<HeroActions links={links} />

					<div className='hidden h-3.5 w-px bg-border sm:block' />

					<p className='flex items-center gap-1.5 text-xs text-text-tertiary'>
						<span className='font-mono font-medium text-text-secondary tabular-nums'>
							{downloadsCount}+
						</span>
						<span>downloads</span>
					</p>
				</div>

				<AnnouncementBadge
					href='/changelogs'
					label='Changelogs'
					ariaLabel='View recent changelogs'
				/>
			</div>

			<HeroVideo src='https://framerusercontent.com/assets/ejDJI6YCqjhk88qIQ858e36L04E.mp4' />
		</section>
	)
}
