import type { Metadata } from 'next'
import Page from '@/components/page'
import Footer from '@/components/footer'
import LegalDocument, { type LegalSection } from '@/components/legal-document'

export const metadata: Metadata = {
	title: 'Terms of Service — Void Presence',
	description:
		'Terms and conditions for using Void Presence desktop client, plugins, and cloud services.',
}

const TERMS_SECTIONS: LegalSection[] = [
	{
		title: '1. License & Open Source',
		items: [
			'Void Presence is distributed under the MIT License. You are free to use, modify, and distribute the desktop client in accordance with the repository license.',
			'Void Presence is an independent utility and is not affiliated with, endorsed, or sponsored by Discord Inc.',
		],
	},
	{
		title: '2. Acceptable Use',
		items: [
			'You are solely responsible for the text, images, buttons, and links displayed through your Discord Rich Presence or custom status.',
			'You agree not to use Void Presence or its cloud configuration hub to distribute malicious links, spam, harassment, or content that violates Discord Terms of Service.',
		],
	},
	{
		title: '3. Community Plugins',
		items: [
			'External JavaScript plugins execute directly within the Electron main process on your machine and have access to local plugin storage and Node.js APIs.',
			'Void Presence does not audit third-party plugins. Install external plugins only from authors and repositories you trust.',
		],
	},
	{
		title: '4. Cloud Configs & Availability',
		items: [
			'Public presets uploaded to the configuration directory may be moderated or removed if they contain broken assets, abusive content, or spam.',
			'Cloud API, webhook, and sync services are provided on an "as-is" basis without guaranteed uptime SLAs.',
		],
	},
	{
		title: '5. Disclaimer of Warranty',
		items: [
			'The software is provided "as is", without warranty of any kind. In no event shall the authors be liable for any claim, damages, or account restrictions arising from the use of the application or third-party plugins.',
		],
	},
]

export default function TermsPage() {
	return (
		<Page>
			<LegalDocument
				updatedAt='December 2026'
				title='Terms of Service'
				description='Please read these terms carefully before using the Void Presence desktop application, plugin ecosystem, or cloud services.'
				sections={TERMS_SECTIONS}
			/>
			<Footer />
		</Page>
	)
}
