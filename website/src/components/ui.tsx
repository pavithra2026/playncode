import type { ComponentProps, ReactNode } from 'react'
import avatar from '../assets/brand/mascot-avatar.webp'
import { cx } from '../lib'


export function Container({ className, ...p }: ComponentProps<'div'>) {
  return <div className={cx('mx-auto w-full max-w-6xl px-5 sm:px-8', className)} {...p} />
}

export function Section({ className, ...p }: ComponentProps<'section'>) {
  return <section className={cx('py-20 sm:py-28', className)} {...p} />
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cx('text-sm font-semibold tracking-wide text-brand-700 uppercase', className)}>{children}</p>
  )
}

export function SectionHeader({
  eyebrow, title, intro, align = 'center',
}: { eyebrow: string; title: ReactNode; intro?: ReactNode; align?: 'center' | 'left' }) {
  return (
    <div data-reveal className={cx('max-w-2xl', align === 'center' && 'mx-auto text-center')}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl/tight">{title}</h2>
      {intro && <p className="mt-4 text-lg/8 text-slate-600">{intro}</p>}
    </div>
  )
}

type ButtonProps = ComponentProps<'a'> & { variant?: 'primary' | 'secondary' | 'light' }
export function Button({ variant = 'primary', className, ...p }: ButtonProps) {
  return (
    <a
      className={cx(
        'inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold transition-all duration-200 active:scale-[0.98]',
        '[&>.lucide-arrow-right]:transition-transform hover:[&>.lucide-arrow-right]:translate-x-0.5',
        variant === 'primary' && 'bg-brand-700 text-white shadow-[0_8px_20px_-8px_rgb(0_139_121/0.7)] hover:bg-brand-800 hover:shadow-[0_10px_24px_-8px_rgb(0_139_121/0.8)]',
        variant === 'secondary' && 'bg-white text-ink ring-1 ring-slate-200 hover:bg-slate-50 hover:ring-slate-300',
        variant === 'light' && 'bg-white text-brand-800 hover:bg-brand-50',
        className,
      )}
      {...p}
    />
  )
}

export function Logo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <span className={cx('inline-flex items-center gap-2.5', className)}>
      <img src={avatar} alt="" width={36} height={36} className="size-9 rounded-full" />
      <span className={cx('font-display text-lg font-extrabold tracking-tight', light ? 'text-white' : 'text-ink')}>
        Play<span className={light ? 'text-brand-300' : 'text-brand-600'}>N</span>Code
      </span>
    </span>
  )
}

/** A phone outline around a real app screenshot. */
export function Phone({ src, alt, className, priority }: { src: string; alt: string; className?: string; priority?: boolean }) {
  return (
    // Outer box: position/size/rotation from the caller. Inner box: the device itself.
    <div className={className}>
      <div className="relative rounded-[2.6rem] bg-ink p-[9px] shadow-phone ring-1 ring-black/10">
        <div className="absolute top-[9px] left-1/2 z-10 h-5 w-24 -translate-x-1/2 rounded-b-2xl bg-ink" aria-hidden />
        <div className="overflow-hidden rounded-[2.1rem] bg-white">
          <img
            src={src}
            alt={alt}
            width={600}
            height={1227}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            className="block h-auto w-full"
          />
        </div>
      </div>
    </div>
  )
}

/** The language colour, dark enough to read as text on its own light tint. */
function readable(hex: string) {
  return '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.6).toString(16).padStart(2, '0')).join('')
}

/** Language monogram badge (no third-party logos). */
export function LangMark({ mark, color, size = 'md' }: { mark: string; color: string; size?: 'sm' | 'md' }) {
  return (
    <span
      aria-hidden
      className={cx(
        'inline-flex shrink-0 items-center justify-center rounded-xl font-mono font-bold',
        size === 'md' ? 'size-11 text-[13px]' : 'size-8 text-[11px]',
      )}
      style={{ color: readable(color), backgroundColor: `${color}14`, boxShadow: `inset 0 0 0 1px ${color}26` }}
    >
      {mark}
    </span>
  )
}
