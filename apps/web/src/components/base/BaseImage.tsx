'use client'

import { useEffect, useState, type ComponentProps, type ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { resolveMediaSrc } from '@/utils/media'

export type BaseImageLayout = 'slot' | 'flow'

export function BaseImage({
  src = '',
  alt = '',
  layout = 'slot',
  fallback = null,
  className,
  onError,
  ...props
}: Omit<ComponentProps<'img'>, 'src' | 'alt'> & {
  src?: string
  alt?: string
  layout?: BaseImageLayout
  fallback?: ReactNode
}) {
  const [failed, setFailed] = useState(false)
  const resolved = src ? resolveMediaSrc(src) : ''

  useEffect(() => {
    setFailed(false)
  }, [src])

  if (!resolved || failed) return fallback

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolved}
      alt={alt}
      data-layout={layout}
      className={cn('app-image', className)}
      onError={(event) => {
        setFailed(true)
        onError?.(event)
      }}
      {...props}
    />
  )
}
