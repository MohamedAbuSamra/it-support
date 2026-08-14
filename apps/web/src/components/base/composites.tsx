'use client'

import { cn } from '@/utils/utils'
import { Link } from '@/i18n/navigation'
import { Label } from '@/components/ui/label'
import type { ComponentProps, ReactNode } from 'react'

export function BaseLink({ className, ...props }: ComponentProps<typeof Link>) {
  return <Link className={cn(className)} {...props} />
}

export function BasePageHeader({
  title,
  description,
  actions,
}: {
  title: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {description ? <p className="mt-2 text-sm text-muted-foreground sm:text-base">{description}</p> : null}
      </div>
      {actions}
    </div>
  )
}

export function BaseEmptyState({
  title,
  hint,
  action,
}: {
  title: string
  hint?: string
  action?: ReactNode
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card px-4 py-12 text-center sm:px-6 sm:py-16">
      <h2 className="text-lg font-semibold">{title}</h2>
      {hint ? <p className="mt-2 text-sm text-muted-foreground">{hint}</p> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  )
}

export function BaseSearchField({
  className,
  ...props
}: ComponentProps<'input'> & { className?: string }) {
  return (
    <input
      type="search"
      className={cn(
        'flex h-10 w-full rounded-xl border border-input bg-card px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        className,
      )}
      {...props}
    />
  )
}

export function BasePending() {
  return (
    <div className="animate-pulse space-y-4" aria-busy="true">
      <div className="h-8 w-48 rounded-lg bg-muted" />
      <div className="h-4 w-full max-w-lg rounded-lg bg-muted" />
      <div className="h-4 w-2/3 max-w-md rounded-lg bg-muted" />
    </div>
  )
}

export function BaseField({
  htmlFor,
  label,
  className,
  children,
}: {
  htmlFor?: string
  label: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={cn('space-y-2', className)}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  )
}
