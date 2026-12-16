import type { LucideIcon } from 'lucide-react'

/** Toggle pill used for dish and style category filters. */
export function FilterChip({
  label,
  active,
  onClick,
  icon: Icon,
  className = '',
}: {
  label: string
  active: boolean
  onClick: () => void
  icon?: LucideIcon
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`chip inline-flex min-h-11 shrink-0 cursor-pointer snap-start items-center gap-1.5 rounded-full border-2 px-4 text-sm font-semibold whitespace-nowrap transition-[background-color,box-shadow,transform] duration-150 focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:ring-offset-2 focus-visible:ring-offset-sb-bg focus-visible:outline-none active:translate-x-px active:translate-y-px ${
        active
          ? 'border-sb-ink bg-sb-brand text-sb-on-brand shadow-[2px_2px_0_0_var(--color-sb-ink)]'
          : 'border-sb-border-strong bg-(--sb-card) text-sb-text hover:-translate-x-px hover:-translate-y-px hover:shadow-[2px_2px_0_0_var(--sb-card-shadow)]'
      } ${className}`}
    >
      {Icon && <Icon className="h-4 w-4" aria-hidden />}
      {label}
    </button>
  )
}
