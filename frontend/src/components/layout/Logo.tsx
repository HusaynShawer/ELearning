import { Link } from 'react-router-dom'
import { GraduationCap } from '@phosphor-icons/react'
import { cn } from '@/lib/cn'

interface LogoProps {
  to?: string
  tone?: 'default' | 'inverse'
  className?: string
}

export function Logo({ to = '/', tone = 'default', className }: LogoProps) {
  return (
    <Link
      to={to}
      className={cn(
        'inline-flex items-center gap-2.5 rounded-lg font-extrabold tracking-tight',
        tone === 'inverse' ? 'text-white' : 'text-foreground',
        className,
      )}
    >
      <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-on-primary">
        <GraduationCap
          weight="fill"
          className="size-5"
          aria-hidden="true"
        />
      </span>
      <span className="text-lg">Elevate</span>
    </Link>
  )
}
