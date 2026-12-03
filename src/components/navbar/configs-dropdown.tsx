'use client'

import { useState, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '@lib/cn'
import { ArrowRight, SquareUserRound, Blocks, Pen } from 'lucide-react'

const items = [
  {
    href: '/presence',
    label: 'Presence',
    description: 'Community Rich Presence profiles',
    icon: SquareUserRound,
  },
  {
    href: '/statuses',
    label: 'Statuses',
    description: 'Custom Discord status presets',
    icon: Pen,
  },
  {
    href: '/plugins',
    label: 'Plugins',
    description: 'Extend Void in one click',
    icon: Blocks,
  },
]

export function ConfigsDropdown() {
  const [open, setOpen] = useState(false)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleEnter = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    setOpen(true)
  }

  const handleLeave = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 80)
  }

  return (
    <div className="relative" onMouseEnter={handleEnter} onMouseLeave={handleLeave}>
      <button
        type="button"
        className={cn(
          'flex h-8 items-center rounded-lg px-3 text-[13px] transition-colors duration-100',
          open
            ? 'bg-[rgba(255,255,255,0.1)] text-gray-94 ring-1 ring-white/10'
            : 'text-text-secondary hover:bg-[rgba(255,255,255,0.08)] hover:text-gray-94',
        )}
      >
        Configs
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -4 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: 'top center' }}
            className={cn(
              'absolute left-1/2 top-full z-50 mt-2 w-[300px] -translate-x-1/2',
              'overflow-hidden rounded-xl border border-border bg-bg p-1.5',
              '[backdrop-filter:blur(32px)]',
              'shadow-[0_8px_32px_rgba(0,0,0,0.55)]',
            )}
          >
            <div className="flex flex-col">
              {items.map(({ href, label, description, icon: Icon }) => (
                <a
									key={href}
									href={href}
									className="group flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors duration-100 hover:bg-[rgba(255,255,255,0.05)]"
								>
									<div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white/[0.04] text-text-tertiary transition-colors group-hover:bg-white/[0.09] group-hover:text-gray-94">
										<Icon size={14} strokeWidth={1.7} />
									</div>

									<div className="min-w-0 flex-1">
										<div className="text-[13px] font-medium leading-none tracking-[-0.01em] text-gray-94 group-hover:text-white">
											{label}
										</div>
										<div className="mt-1 text-[12px] leading-snug text-text-tertiary group-hover:text-text-secondary">
											{description}
										</div>
									</div>
								</a>
              ))}
            </div>

            <div className="mt-1 border-t border-border-secondary pt-1">
              <a
                href="/guide"
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-[12px] text-text-secondary transition-colors hover:bg-white/[0.04] hover:text-gray-94"
              >
								<span className="flex-1 leading-snug">
									How to create & share your configs
								</span>
                <span className="flex items-center gap-1 font-medium text-text-tertiary">
                  Read more
                  <ArrowRight size={12} className="opacity-50" />
                </span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
