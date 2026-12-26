'use client'

import RenderBackdropAnimation from '@/lib/render-backdrop'
import Button from '@components/button'
import Stats from '@components/stats'
import styles from './hero-section.module.scss'

export function NotificationBanner() {
	return (
		<div className={styles.notification_banner} role='status'>
			<div className={styles.notification_glow} />
			<div className={styles.notification_dot} />
			<div className={styles.notification_content}>
				<span className={styles.notification_title}>
					The new ecosystem redesign is ready — launching <strong>December 31</strong>.
				</span>

				<span className={styles.notification_subtitle}>
					A fresh look for the app, website, installer, and updater is finished and drops on{' '}
					<strong>December 31</strong>.
					<br />
					The <strong>Configs</strong> and <strong>Plugins</strong> tabs remain temporarily
					unavailable while I finish reworking the app’s authorization system, and will return with
					the new authentication flow.
					<br />
					Thank you for your support on the road to <strong>1,000</strong> downloads.{' '}
					<a
						href='/post/new-redesign.png'
						className={styles.notification_link}
						target='_blank'
						rel='noopener noreferrer'
					>
						Take a look at the preview
					</a>
					.
				</span>
			</div>
		</div>
	)
}

export default function HeroSection() {
	return (
		<section id='home-hero-section' className={styles.page_section}>
			<RenderBackdropAnimation />
			<div className={styles.page_section_inner}>
				<div id='hero-top-container' className={styles.flex_container}>
					<NotificationBanner />

					<div className={styles.title_wrapper}>
						<h1 className={styles.title}>
							<span className={styles.title_gradient}>Void</span>
							<span className={styles.title_white}>Presence</span>
						</h1>
						<div className={styles.title_glow} aria-hidden='true' />
					</div>
					<p className={`${styles.text_center} ${styles.title_description}`}>
						Advanced Discord Rich Presence manager with customizable profiles.
					</p>

					<Button />
					<Stats />
					<div className={styles.mouse_icon}>
						<div className={styles.scroll_wheel}></div>
					</div>
				</div>
			</div>
		</section>
	)
}
