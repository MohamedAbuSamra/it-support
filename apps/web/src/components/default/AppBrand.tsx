'use client'

import { useTranslations } from 'next-intl'
import { BaseImage, BaseLink } from '@/components/base'
import { cn } from '@/utils/cn'

const APP_LOGO_SRC = '/aumet-logo.png'

export function AppBrand({
  onClick,
  compact = false,
  className,
}: {
  onClick?: () => void
  compact?: boolean
  className?: string
}) {
  const t = useTranslations('nav')
  const name = t('brandName')

  return (
    <BaseLink
      href="/"
      className={cn('app-brand-link', compact && 'app-brand-link-compact', className)}
      onClick={onClick}
      aria-label={name}
    >
      <span className="app-brand-mark">
        <BaseImage src={APP_LOGO_SRC} alt="" />
      </span>
      <span className="app-brand-copy">
        <span className="app-brand-name">{name}</span>
        <span className="app-brand-tagline">{t('brandTagline')}</span>
      </span>
    </BaseLink>
  )
}
