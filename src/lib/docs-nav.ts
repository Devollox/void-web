export type NavItem = {
	title: string
	slug: string
}

export type NavSection = {
	label: string
	items: NavItem[]
}

export const DOCS_NAV: NavSection[] = [
	{
		label: 'Getting started',
		items: [
			{ title: 'Start Guide', slug: 'getting-started' },
			{ title: 'Features', slug: 'features' },
		],
	},
	{
		label: 'App',
		items: [
			{ title: 'Cycles & rotation', slug: 'cycles' },
			{ title: 'Payload & logs', slug: 'payload' },
			{ title: 'Profiles & sync', slug: 'profiles' },
		],
	},
	{
		label: 'Plugins',
		items: [
			{ title: 'Overview', slug: 'plugins-overview' },
			{ title: 'Dynamic status', slug: 'dynamic-status' },
			{ title: 'Plugin API', slug: 'plugin-api' },
		],
	},
]
