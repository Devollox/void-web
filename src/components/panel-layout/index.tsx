import { type ReactNode } from 'react'

interface PanelLayoutProps {
  left?: ReactNode
  right?: ReactNode
}

export function PanelLayout({ left, right }: PanelLayoutProps) {
  return (
    <div className='mx-auto w-full max-w-[var(--homepage-max-width)] px-5 pb-24 sm:px-[var(--homepage-padding-inset)]'>
      <div className='grid grid-cols-1 gap-8 lg:grid-cols-[280px_1fr]'>
        <aside className='flex flex-col gap-4'>{left}</aside>
        <div className='min-w-0'>{right}</div>
      </div>
    </div>
  )
}
