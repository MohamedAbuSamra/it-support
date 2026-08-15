'use client'

import { Trash2 } from 'lucide-react'
import { useRouter } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { useState, type MouseEvent } from 'react'
import {
  BaseButton,
  BaseDialog,
  BaseDialogContent,
  BaseDialogDescription,
  BaseDialogHeader,
  BaseDialogTitle,
} from '@/components/base'
import { gettingStartedController, guidesController, releaseNotesController } from '@/controllers/shared'
import { useAuth } from '@/providers/auth'

export type DeletableContent = 'gettingStarted' | 'guides' | 'releaseNotes'

const copyKeys = {
  gettingStarted: {
    action: 'deleteGettingStarted',
    title: 'deleteGettingStartedConfirmTitle',
    body: 'deleteGettingStartedConfirmBody',
    confirm: 'deleteGettingStartedConfirm',
    error: 'deleteGettingStartedError',
  },
  guides: {
    action: 'deleteGuide',
    title: 'deleteGuideConfirmTitle',
    body: 'deleteGuideConfirmBody',
    confirm: 'deleteGuideConfirm',
    error: 'deleteGuideError',
  },
  releaseNotes: {
    action: 'deleteReleaseNote',
    title: 'deleteReleaseNoteConfirmTitle',
    body: 'deleteReleaseNoteConfirmBody',
    confirm: 'deleteReleaseNoteConfirm',
    error: 'deleteReleaseNoteError',
  },
} as const

const removers: Record<DeletableContent, (id: number) => Promise<void>> = {
  gettingStarted: (id) => gettingStartedController.delete(id),
  guides: (id) => guidesController.delete(id),
  releaseNotes: (id) => releaseNotesController.delete(id),
}

export function DeleteContentButton({
  kind,
  id,
  name,
  afterHref,
  variant = 'button',
}: {
  kind: DeletableContent
  id: number
  name: string
  afterHref?: string
  variant?: 'button' | 'footer'
}) {
  const { isPublisher } = useAuth()
  const t = useTranslations('nav')
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const copy = copyKeys[kind]

  if (!isPublisher) return null

  const confirm = async () => {
    setLoading(true)
    setError(null)
    try {
      await removers[kind](id)
      setOpen(false)
      if (afterHref) router.push(afterHref)
      router.refresh()
    } catch {
      setError(t(copy.error))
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
          className="app-topic-manage-btn"
          onClick={openConfirm}
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden />
          {t(copy.action)}
        </BaseButton>
      ) : (
        <BaseButton
          type="button"
          size="sm"
          variant="destructive"
          className="shrink-0 gap-1.5"
          onClick={openConfirm}
        >
          <Trash2 className="h-4 w-4" aria-hidden />
          {t(copy.action)}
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
            <BaseDialogTitle>{t(copy.title)}</BaseDialogTitle>
            <BaseDialogDescription>{t(copy.body, { name })}</BaseDialogDescription>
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
              {t(copy.confirm)}
            </BaseButton>
          </div>
        </BaseDialogContent>
      </BaseDialog>
    </>
  )
}
