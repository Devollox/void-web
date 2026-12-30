import Link from 'next/link'

interface AnnouncementBadgeProps {
	href: string
	label: string
	tag?: string
	ariaLabel?: string
}

export default function AnnouncementBadge({
	href,
	label,
	tag = 'New:',
	ariaLabel,
}: AnnouncementBadgeProps) {
	return (
		<Link
			href={href}
			aria-label={ariaLabel ?? label}
			className='group hidden items-center gap-1.5 text-[13px] text-text-secondary transition-colors duration-(--speed-fast) select-none hover:text-text-primary sm:inline-flex'
		>
			<span className='font-medium text-text-primary'>{tag}</span>
			<span>{label}</span>
		</Link>
	)
}
