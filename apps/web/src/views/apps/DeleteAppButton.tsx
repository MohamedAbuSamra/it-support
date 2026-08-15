'use client'

import { Trash2 } from 'lucide-react'
import { useRouter } from '@/i18n/navigation'
import { useLocale, useTranslations } from 'next-intl'
import { useState, type MouseEvent } from 'react'
import { localizedSolutionName } from '@aumet-help/shared'
import {
  BaseButton,
  BaseDialog,
  BaseDialogContent,
  BaseDialogDescription,
  BaseDialogHeader,
  BaseDialogTitle,
} from '@/components/base'
import { solutionsController } from '@/controllers/shared'
import { useAuth } from '@/providers/auth'

export function DeleteAppButton({
  app,
  variant = 'button',
}: {
  app: { id: number; name: string; names?: Record<string, string> }
  variant?: 'button' | 'icon' | 'card' | 'badge' | 'footer'
}) {
  const { isPublisher } = useAuth()
  const t = useTranslations('nav')
  const locale = useLocale()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const displayName = localizedSolutionName(app.names, locale, app.name)

  if (!isPublisher) return null

  const confirm = async () => {
    setLoading(true)
    setError(null)
    try {
      await solutionsController.delete(app.id)
      setOpen(false)
      router.push('/')
      router.refresh()
    } catch {
      setError(t('deleteAppError'))
    } finally {
      setLoading(false)
    }
  }

  const openConfirm = (event?: MouseEvent) => {
    event?.preventDefault()
    event?.stopPropagation()
    setOpen(true)
  }

  return (
    <>
      {variant === 'footer' ? (
        <BaseButton
          type="button"
          size="sm"
          variant="outline"
          className="app-app-manage-btn text-destructive hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
          onClick={openConfirm}
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden />
          {t('deleteApp')}
        </BaseButton>
      ) : variant === 'icon' || variant === 'badge' ? (
        <BaseButton
          type="button"
          size="icon"
          variant="ghost"
          className="h-8 w-8 shrink-0 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground"
          aria-label={t('deleteApp')}
          onClick={openConfirm}
        >
          <Trash2 className="h-4 w-4" aria-hidden />
        </BaseButton>
      ) : variant === 'card' ? (
        <BaseButton
          type="button"
          size="sm"
          variant="destructive"
          className="w-full gap-1.5 sm:w-auto"
          onClick={openConfirm}
        >
          <Trash2 className="h-4 w-4" aria-hidden />
          {t('deleteApp')}
        </BaseButton>
      ) : (
        <BaseButton
          type="button"
          size="sm"
          variant="destructive"
          className="shrink-0 gap-1.5"
          onClick={() => setOpen(true)}
        >
          <Trash2 className="h-4 w-4" aria-hidden />
          {t('deleteApp')}
        </BaseButton>
      )}

      <BaseDialog
        open={open}
        onOpenChange={(next) => {
          if (!loading) {
            setOpen(next)
            setError(null)
          }
        }}
      >
        <BaseDialogContent className="sm:max-w-sm">
          <BaseDialogHeader>
            <BaseDialogTitle>{t('deleteAppConfirmTitle')}</BaseDialogTitle>
            <BaseDialogDescription>
              {t('deleteAppConfirmBody', { name: displayName })}
            </BaseDialogDescription>
          </BaseDialogHeader>
          {error ? <p className="mt-2 text-sm text-destructive">{error}</p> : null}
          <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <BaseButton
              type="button"
              variant="ghost"
              className="w-full sm:w-auto"
              disabled={loading}
              onClick={() => setOpen(false)}
            >
              {t('cancel')}
            </BaseButton>
            <BaseButton
              type="button"
              variant="destructive"
              className="w-full sm:w-auto"
              loading={loading}
              onClick={() => void confirm()}
            >
              {t('deleteAppConfirm')}
            </BaseButton>
          </div>
        </BaseDialogContent>
      </BaseDialog>
    </>
  )
}
