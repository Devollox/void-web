import Header from './navbar'
import { type ReactNode } from 'react'


type PageProps = {
	children?: ReactNode
}

export default function Page({ children }: PageProps) {
	return (
		<>
			<Header />
			<main className='mx-auto mt-[63px] min-h-screen max-w-(--homepage-max-width) px-(--homepage-outer-padding)'>
				{children}
			</main>
		</>
	)
}
