import type { MDXComponents } from 'mdx/types'

function H2({ children }: { children?: React.ReactNode }) {
	return (
		<h2 className='mt-10 mb-3 text-[16px] font-semibold tracking-[-0.015em] text-text-primary first:mt-0'>
			{children}
		</h2>
	)
}

function H3({ children }: { children?: React.ReactNode }) {
	return (
		<h3 className='mt-6 mb-2 text-[11px] font-semibold tracking-widest text-text-muted uppercase'>
			{children}
		</h3>
	)
}

function P({ children }: { children?: React.ReactNode }) {
	return <p className='mb-4 text-[14px] leading-[1.75] text-text-secondary'>{children}</p>
}

function Ul({ children }: { children?: React.ReactNode }) {
	return <ul className='mb-4 flex flex-col gap-2 pl-0'>{children}</ul>
}

function Li({ children }: { children?: React.ReactNode }) {
	return (
		<li className='flex gap-3 text-[14px] leading-[1.75] text-text-secondary'>
			<span className='mt-[10px] size-1.5 shrink-0 rounded-full bg-text-muted' />
			<span>{children}</span>
		</li>
	)
}

function Strong({ children }: { children?: React.ReactNode }) {
	return <strong className='font-semibold text-text-primary'>{children}</strong>
}

function InlineCode({ children }: { children?: React.ReactNode }) {
	return (
		<code className='rounded border border-border bg-bg-elevated px-1.5 py-0.5 font-mono text-[12px] text-text-secondary'>
			{children}
		</code>
	)
}

function Pre({ children }: { children?: React.ReactNode }) {
	return (
		<pre className='my-4 overflow-x-auto rounded-lg border border-border bg-bg p-4 font-mono text-[12px] leading-[1.6] text-text-secondary'>
			{children}
		</pre>
	)
}

function A({ children, href }: { children?: React.ReactNode; href?: string }) {
	return (
		<a
			href={href}
			className='text-text-secondary underline underline-offset-2 transition-colors hover:text-text-primary'
		>
			{children}
		</a>
	)
}

function Img({ src, alt }: React.ImgHTMLAttributes<HTMLImageElement>) {
	return (
		<span className='my-6 block max-w-full overflow-hidden rounded-xl border border-border bg-bg-elevated'>
			<img
				src={src}
				alt={alt ?? ''}
				loading='lazy'
				className='max-h-[350px] w-full object-cover object-top'
			/>
		</span>
	)
}

export function getChangelogMDXComponents(): MDXComponents {
	return {
		h2: H2,
		h3: H3,
		p: P,
		ul: Ul,
		li: Li,
		strong: Strong,
		code: InlineCode,
		pre: Pre,
		a: A,
		img: Img,
	}
}
