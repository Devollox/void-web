interface ProgressBarProps {
	value: number // 0–100
	showLabel?: boolean
}

export function ProgressBar({ value, showLabel = true }: ProgressBarProps) {
	const clamped = Math.min(100, Math.max(0, value))

	return (
		<div className='flex items-center gap-2'>
			<div className='h-[3px] flex-1 overflow-hidden rounded-full bg-bg-elevated'>
				<div
					className='h-full rounded-full bg-text-primary transition-[width] duration-700 ease-out'
					style={{ width: `${clamped}%` }}
				/>
			</div>
			{showLabel && (
				<span className='w-7 shrink-0 text-right font-mono text-[10px] text-text-muted tabular-nums'>
					{Math.round(clamped)}%
				</span>
			)}
		</div>
	)
}
