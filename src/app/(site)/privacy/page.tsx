import type { Metadata } from 'next'
import Page from '@/components/page'
import Footer from '@/components/footer'
import LegalDocument, { type LegalSection } from '@/components/legal-document'

export const metadata: Metadata = {
	title: 'Privacy Policy — Void Presence',
	description: 'How Void Presence handles your configuration data, local settings, and privacy.',
}

const PRIVACY_SECTIONS: LegalSection[] = [
	{
		title: '1. Data We Collect',
		items: [
			'Cloud Configurations: When you explicitly upload or share a Rich Presence preset, we store the JSON configuration data (status cycles, image cycles, button pairs), title, description, download count, and your chosen display handle.',
			'Service Telemetry & Uptime: Our API and webhook services log basic request metadata (such as HTTP status codes and timestamps) to monitor uptime and prevent abuse.',
		],
	},
	{
		title: '2. Data We Never Collect',
		items: [
			'Discord Tokens & Credentials: Void Presence never transmits, logs, or stores your Discord account tokens, passwords, or OAuth keys on our servers. Any credentials used for custom status features stay strictly on your local machine.',
			'Private Messages & Activity History: We do not read your Discord messages, server lists, friend lists, or personal browsing activity.',
			'Arbitrary Local Files: The desktop client only reads and writes files inside its designated application and plugin directories.',
		],
	},
	{
		title: '3. Local Storage & Desktop Client',
		items: [
			'Your Discord Application Client ID, active profiles, and plugin settings are stored locally on your device inside your OS user data folder.',
			'Built-in integrations such as Windows SMTC (media detection) and hardware monitoring run locally on your machine and never send system specs or media history to our servers.',
		],
	},
	{
		title: '4. Cookies & Privacy-First Analytics',
		items: [
			'Authentication Cookies: We use strictly necessary HTTP-only session cookies via NextAuth solely to keep you signed in and protect against CSRF attacks.',
			'Cookieless Analytics: We use Vercel Web Analytics to measure aggregated page views and performance without storing tracking cookies or personal identifiers in your browser.',
		],
	},
	{
		title: '5. Third-Party Plugins',
		items: [
			'Void Presence supports community-created JavaScript plugins that run locally in the desktop application process.',
			'Third-party plugins are governed by their respective authors. We recommend reviewing plugin source code before installing extensions from external URLs.',
		],
	},
	{
		title: '6. Data Removal & Contact',
		items: [
			'You can request the removal of any public configuration you have uploaded at any time.',
			'For privacy inquiries or deletion requests, reach out via Discord or email at me@voidpresence.com.',
		],
	},
]

export default function PrivacyPage() {
	return (
		<Page>
			<LegalDocument
				updatedAt='December 2026'
				title='Privacy Policy'
				description='Void Presence is built with a local-first architecture. Here is a clear breakdown of what data is stored when you use the desktop client and cloud features.'
				sections={PRIVACY_SECTIONS}
			/>
			<Footer />
		</Page>
	)
}
