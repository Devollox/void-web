import Link from 'next/link'
import { type ReactNode } from 'react'

type InfoBoxProps = {
  title?: string
  lines?: string[]
  variant?: 'default' | 'muted' | 'secondary'
  linkHref?: string
  linkLabel?: string
  children?: ReactNode
}

export function InfoBox({ title, lines = [], variant = 'default', linkHref, linkLabel, children }: InfoBoxProps) {
  const base = 'flex w-full flex-col rounded-xl border p-4'
  const variants = {
    default: `${base} border-border bg-bg-secondary`,
    secondary: `${base} border-border bg-bg-secondary`,
    muted: `${base} border-dashed border-border bg-bg`,
  }

  return (
    <div className={variants[variant]}>
      {title && (
        <h4 className='mb-1.5 text-[13px] font-semibold text-text-primary'>{title}</h4>
      )}
      {lines.map((line, i) => (
        <p key={i} className={`text-[13px] leading-relaxed ${variant === 'muted' ? 'text-text-muted' : 'text-text-secondary'} ${i < lines.length - 1 ? 'mb-2' : 'mb-3'}`}>
          {line}
        </p>
      ))}
      {children}
      {linkHref && linkLabel && (
        <Link
          href={linkHref}
          className='mt-auto inline-flex h-8 w-full items-center justify-center rounded-lg border border-border bg-bg-tertiary px-3 text-[13px] font-medium text-text transition-colors duration-100 hover:bg-bg-elevated'
        >
          {linkLabel}
        </Link>
      )}
    </div>
  )
}
