import Page from '@/components/page'
import { getAllDocs, getDoc } from '@/lib/docs'
import { extractHeadings } from '@/lib/extract-headings'
import type { Metadata } from 'next'
import { MDXRemote } from 'next-mdx-remote/rsc'
import { notFound } from 'next/navigation'
import remarkGfm from 'remark-gfm'
import { DocsSidebar } from './docs-sidebar'
import { DocsToc } from './docs-toc'
import { getMDXComponents } from './mdx-components'

type Props = { params: Promise<{ slug: string }> | { slug: string } }

export async function generateStaticParams() {
	return getAllDocs().map(d => ({ slug: d.slug }))
}

export async function generateMetadata(props: Props): Promise<Metadata> {
	const { slug } = await props.params
	const doc = getDoc(slug)

	if (!doc) return { title: 'Not found' }

	return {
		title: doc.title,
		description: doc.description,
		alternates: { canonical: `/docs/${slug}` },
	}
}

export default async function DocPage(props: Props) {
	const { slug } = await props.params
	const doc = getDoc(slug)

	if (!doc) notFound()

	const toc = extractHeadings(doc.content)
	const components = getMDXComponents()

	return (
		<Page>
			<div className='mx-auto flex w-full max-w-[var(--homepage-max-width)] px-5 sm:px-[var(--homepage-padding-inset)]'>
				<aside style={{ width: '200px', flexShrink: 0 }} className='hidden lg:block'>
					<DocsSidebar slug={slug} />
				</aside>

				<article className='min-w-0 flex-1 py-32 lg:pl-12'>
					<div className='prose-docs'>
						<MDXRemote
							source={doc.content}
							components={components}
							options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
						/>
					</div>
				</article>

				<div style={{ width: '180px', flexShrink: 0 }} className='hidden xl:block'>
					<DocsToc items={toc} />
				</div>
			</div>
		</Page>
	)
}
