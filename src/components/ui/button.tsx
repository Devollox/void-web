import { cn } from '@/lib/cn'
import Link from 'next/link'
import type { ComponentPropsWithoutRef } from 'react'

type ButtonVariant = 'primary' | 'secondary'

type ButtonSize = 'sm' | 'md'

interface BaseProps {
	variant?: ButtonVariant
	size?: ButtonSize
	className?: string
}

type ButtonAsButton = BaseProps &
	Omit<ComponentPropsWithoutRef<'button'>, keyof BaseProps> & {
		href?: undefined
	}

type ButtonAsLink = BaseProps &
	Omit<ComponentPropsWithoutRef<typeof Link>, keyof BaseProps> & {
		href: string
	}

export type ButtonProps = ButtonAsButton | ButtonAsLink

const variantStyles: Record<ButtonVariant, string> = {
	primary: 'bg-[#e5e5e6] text-[#09090a] hover:bg-white',
	secondary: 'border border-border-secondary bg-bg-tertiary text-text hover:bg-bg-elevated',
}

const sizeStyles: Record<ButtonSize, string> = {
	sm: 'h-8 px-3 text-[12px]',
	md: 'h-9 px-4 text-[13px] sm:h-10',
}

export function Button({ variant = 'primary', size = 'md', className, ...props }: ButtonProps) {
	const classes = cn(
		'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap transition-colors select-none active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
		variantStyles[variant],
		sizeStyles[size],
		className
	)

	if ('href' in props && props.href !== undefined) {
		return <Link className={classes} {...props} />
	}

	return <button type='button' className={classes} {...props} />
}
