import { type ReactNode } from 'react'
import Footer from './footer'
import Header from './navbar'

type PageProps = {
	children?: ReactNode
	isApiHost?: boolean
}

export default async function Page({ children }: PageProps) {
	return (
		<div className='flex min-h-screen flex-col'>
			<Header />
			<main
				className='mt-[var(--header-height)] flex flex-1 flex-col'
				style={{ minHeight: 'calc(100vh - var(--header-height))' }}
			>
				{children}
			</main>
			<Footer />
		</div>
	)
}
