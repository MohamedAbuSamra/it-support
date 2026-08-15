'use client'

import { Plus } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { BaseButton } from '@/components/base'
import { useAuth } from '@/providers/auth'
import { AppFormDialog } from '@/views/apps/AppFormDialog'
import { GettingStartedFormDialog } from '@/views/getting-started'
import { GuideFormDialog } from '@/views/guides'
import { ReleaseNoteFormDialog } from '@/views/release-notes'
import { QuickAddDialog } from './QuickAddDialog'

export type PublisherAddSection =
  | 'apps'
  | 'gettingStarted'
  | 'guides'
  | 'videos'
  | 'releaseNotes'
  | 'modules'
  | 'features'

const labelKeys: Record<PublisherAddSection, string> = {
  apps: 'addApp',
  gettingStarted: 'addGettingStarted',
  guides: 'addGuide',
  videos: 'addVideo',
  releaseNotes: 'addReleaseNote',
  modules: 'addModule',
  features: 'addFeature',
}

export function PublisherAddButton({
  section,
  solutionId,
  appSlug,
}: {
  section: PublisherAddSection
  solutionId?: number
  appSlug?: string
}) {
  const { isPublisher } = useAuth()
  const t = useTranslations('nav')
  const [open, setOpen] = useState(false)
  if (!isPublisher) return null

  return (
    <>
      <BaseButton
        type="button"
        size="sm"
        className="shrink-0 gap-1.5"
        onClick={() => setOpen(true)}
      >
        <Plus className="h-4 w-4" aria-hidden />
        {t(labelKeys[section])}
      </BaseButton>
      {section === 'apps' ? (
        <AppFormDialog mode="create" open={open} onOpenChange={setOpen} />
      ) : section === 'gettingStarted' ? (
        <GettingStartedFormDialog
          mode="create"
          open={open}
          onOpenChange={setOpen}
          solutionId={solutionId}
          appSlug={appSlug}
        />
      ) : section === 'guides' ? (
        <GuideFormDialog
          mode="create"
          open={open}
          onOpenChange={setOpen}
          solutionId={solutionId}
          appSlug={appSlug}
        />
      ) : section === 'releaseNotes' ? (
        <ReleaseNoteFormDialog
          mode="create"
          open={open}
          onOpenChange={setOpen}
          solutionId={solutionId}
          appSlug={appSlug}
        />
      ) : (
        <QuickAddDialog section={section} open={open} onOpenChange={setOpen} />
      )}
    </>
  )
}
