'use client'

import { Search, X } from 'lucide-react'

interface SearchBarProps {
	value: string
	onChange: (value: string) => void
	placeholder?: string
	count?: number
	countLabel?: string
}

export function SearchBar({
	value,
	onChange,
	placeholder = 'Search…',
	count,
	countLabel = 'found',
}: SearchBarProps) {
	return (
		<div className='mb-6 flex items-center gap-3'>
			<form
				className='relative flex h-9 flex-1 items-center gap-2 rounded-lg border border-border bg-bg-secondary px-3 transition-colors focus-within:border-border-secondary'
				style={{ maxWidth: 360 }}
				onSubmit={e => e.preventDefault()}
			>
				<Search size={14} className='shrink-0 text-text-muted' />
				<input
					className='flex-1 bg-transparent text-[13px] text-text outline-none placeholder:text-text-muted'
					type='text'
					placeholder={placeholder}
					value={value}
					onChange={e => onChange(e.target.value)}
				/>
				{value && (
					<button
						type='button'
						className='flex items-center text-text-muted transition-colors hover:text-text-secondary'
						onClick={() => onChange('')}
					>
						<X size={14} />
					</button>
				)}
			</form>
			{count !== undefined && (
				<span className='text-[13px] text-text-tertiary'>
					{count} {countLabel}
				</span>
			)}
		</div>
	)
}
