import type { MDXComponents } from 'mdx/types'

function Table({ children }: { children: React.ReactNode }) {
	return (
		<div className='my-4 w-full overflow-x-auto rounded-lg border border-border'>
			<table className='w-full border-collapse text-[13px]'>{children}</table>
		</div>
	)
}

function Th({ children }: { children: React.ReactNode }) {
	return (
		<th className='border-b border-border bg-bg px-3.5 py-2 text-left text-[11px] font-semibold tracking-[0.08em] whitespace-nowrap text-text-muted uppercase'>
			{children}
		</th>
	)
}

function Td({ children }: { children: React.ReactNode }) {
	return (
		<td className='border-b border-border px-3.5 py-2 align-top leading-normal text-text-secondary'>
			{children}
		</td>
	)
}

function Tr({ children }: { children: React.ReactNode }) {
	return <tr>{children}</tr>
}

function Thead({ children }: { children: React.ReactNode }) {
	return <thead>{children}</thead>
}

function Tbody({ children }: { children: React.ReactNode }) {
	return <tbody>{children}</tbody>
}

function InlineCode({ children }: { children: React.ReactNode }) {
	return (
		<code className='rounded border border-border bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[12px] text-text-secondary'>
			{children}
		</code>
	)
}

function Pre({ children }: { children: React.ReactNode }) {
	return (
		<pre className='my-4 overflow-x-auto rounded-lg border border-border bg-bg p-4 font-mono text-[12px] leading-[1.6] text-text-secondary'>
			{children}
		</pre>
	)
}

function Blockquote({ children }: { children: React.ReactNode }) {
	return (
		<blockquote className='my-4 border-l-2 border-[var(--border-secondary)] pl-3.5 text-[13px] text-text-tertiary'>
			{children}
		</blockquote>
	)
}

function makeId(text: string): string {
	return String(text)
		.toLowerCase()
		.replace(/[^a-z0-9\s-]/g, '')
		.replace(/\s+/g, '-')
		.replace(/-+/g, '-')
}

function H2({ children }: { children?: React.ReactNode }) {
	const id = makeId(String(children ?? ''))

	return (
		<h2
			id={id}
			className='mt-10 mb-3 scroll-mt-24 border-t border-border pt-10 text-[20px] font-semibold tracking-[-0.015em] text-text-primary'
		>
			{children}
		</h2>
	)
}

function H3({ children }: { children?: React.ReactNode }) {
	const id = makeId(String(children ?? ''))

	return (
		<h3
			id={id}
			className='mt-7 mb-2.5 scroll-mt-24 text-[11px] font-semibold tracking-widest text-text-muted uppercase'
		>
			{children}
		</h3>
	)
}

export function getMDXComponents(): MDXComponents {
	return {
		h2: H2,
		h3: H3,
		table: Table,
		thead: Thead,
		tbody: Tbody,
		tr: Tr,
		th: Th,
		td: Td,
		code: InlineCode,
		pre: Pre,
		blockquote: Blockquote,
	}
}
