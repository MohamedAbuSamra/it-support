'use client'

import { Loader2 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { cn } from '@/utils/cn'
import { Link } from '@/i18n/navigation'
import { Label } from '@/components/ui/label'
import type { ComponentProps, ReactNode } from 'react'

export function BaseLink({ className, ...props }: ComponentProps<typeof Link>) {
  return <Link className={cn('app-interactive', className)} {...props} />
}

export function BaseCardLink({ className, ...props }: ComponentProps<typeof Link>) {
  return <Link className={cn('app-card-link', className)} {...props} />
}

export function BaseTextLink({ className, ...props }: ComponentProps<typeof Link>) {
  return <Link className={cn('app-text-link', className)} {...props} />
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
    <div className="app-page-header">
      <div className="min-w-0">
        <h1 className="app-page-title">{title}</h1>
        {description ? <p className="app-page-description">{description}</p> : null}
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
    <div className="app-empty">
      <h2 className="app-section-title">{title}</h2>
      {hint ? <p className="mt-2 app-muted">{hint}</p> : null}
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
      className={cn('app-control h-10 cursor-text', className)}
      {...props}
    />
  )
}

export function BaseSpinner({ className }: { className?: string }) {
  return <Loader2 className={cn('h-4 w-4 animate-spin text-primary', className)} aria-hidden />
}

export function BasePending({ className }: { className?: string }) {
  const t = useTranslations('nav')

  return (
    <div className={cn('app-pending', className)} aria-busy="true" aria-live="polite" role="status">
      <BaseSpinner className="app-pending-spinner" />
      <p className="app-pending-label">{t('loading')}</p>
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

export function BaseAuthStage({ children }: { children: ReactNode }) {
  return <div className="app-auth-stage">{children}</div>
}

export function BasePanelRow({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return <li className={cn('app-panel-row', className)}>{children}</li>
}
