import Page from '@/components/page'
import { cn } from '@/lib/cn'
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
				<aside className='hidden w-[200px] shrink-0 lg:block'>
					<DocsSidebar slug={slug} />
				</aside>

				<article className='min-w-0 flex-1 py-32 lg:pl-12'>
					<div
						className={cn(
							'text-[14px] leading-[1.7] text-[var(--color-text-secondary)]',
							'[&_h1]:mt-0 [&_h1]:mb-[12px] [&_h1]:text-[36px] [&_h1]:leading-[1.1] [&_h1]:font-semibold [&_h1]:tracking-[-0.025em] [&_h1]:text-[var(--color-text-primary)]',
							'[&_h2]:mt-[40px] [&_h2]:mb-[12px] [&_h2]:border-t [&_h2]:border-[var(--color-border)] [&_h2]:pt-[40px] [&_h2]:text-[20px] [&_h2]:font-semibold [&_h2]:tracking-[-0.015em] [&_h2]:text-[var(--color-text-primary)]',
							'[&_h2:first-of-type]:mt-[24px] [&_h2:first-of-type]:border-t-0 [&_h2:first-of-type]:pt-0',
							'[&_h3]:mt-[28px] [&_h3]:mb-[10px] [&_h3]:text-[11px] [&_h3]:font-semibold [&_h3]:tracking-[0.1em] [&_h3]:text-[var(--color-text-muted)] [&_h3]:uppercase',
							'[&_p]:mt-0 [&_p]:mb-[14px]',
							'[&_a]:text-[var(--color-text-secondary)] [&_a]:underline [&_a]:underline-offset-[3px] hover:[&_a]:text-[var(--color-text-primary)]',
							'[&_strong]:font-semibold [&_strong]:text-[var(--color-text-primary)]',
							'[&_ul]:mt-0 [&_ul]:mb-[14px] [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-[5px] [&_ul]:pl-[20px]',
							'[&_ol]:mt-0 [&_ol]:mb-[14px] [&_ol]:flex [&_ol]:flex-col [&_ol]:gap-[5px] [&_ol]:pl-[20px]',
							'[&_li]:text-[13px]',
							'[&_blockquote]:my-[16px] [&_blockquote]:border-l-2 [&_blockquote]:border-[var(--color-border-secondary)] [&_blockquote]:pl-[14px] [&_blockquote]:text-[13px] [&_blockquote]:text-[var(--color-text-tertiary)]',
							'[&_code]:rounded-[4px] [&_code]:bg-[var(--color-bg-elevated)] [&_code]:px-[6px] [&_code]:py-[2px] [&_code]:text-[12px] [&_code]:font-[var(--font-mono)] [&_code]:text-[var(--color-text-secondary)]',
							'[&_pre]:my-[16px] [&_pre]:overflow-x-auto [&_pre]:rounded-[8px] [&_pre]:border [&_pre]:border-[var(--color-border)] [&_pre]:bg-[var(--color-bg)] [&_pre]:p-[16px] [&_pre]:text-[12px] [&_pre]:leading-[1.6]',
							'[&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-[length:inherit]',
							'[&_table]:my-[16px] [&_table]:w-full [&_table]:border-collapse [&_table]:overflow-hidden [&_table]:rounded-[8px] [&_table]:border [&_table]:border-[var(--color-border)] [&_table]:text-[13px]',
							'[&_th]:border-b [&_th]:border-[var(--color-border)] [&_th]:px-[12px] [&_th]:py-[8px] [&_th]:text-left [&_th]:text-[11px] [&_th]:font-semibold [&_th]:tracking-[0.08em] [&_th]:text-[var(--color-text-muted)] [&_th]:uppercase',
							'[&_td]:border-b [&_td]:border-[var(--color-border)] [&_td]:px-[12px] [&_td]:py-[8px] [&_td]:align-top [&_td]:text-[var(--color-text-secondary)]',
							'[&_tr:last-child_td]:border-b-0',
							'[&_hr]:my-[32px] [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-[var(--color-border)]'
						)}
					>
						<MDXRemote
							source={doc.content}
							components={components}
							options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
						/>
					</div>
				</article>

				<div className='hidden w-[180px] shrink-0 xl:block'>
					<DocsToc items={toc} />
				</div>
			</div>
		</Page>
	)
}
