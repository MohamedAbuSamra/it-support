'use client'

import type { Solution } from '@aumet-help/shared'
import { AppEditButton } from './AppCardActions'
import { DeleteAppButton } from './DeleteAppButton'

export function AppDetailActions({ app }: { app: Solution }) {
  return (
    <>
      <AppEditButton app={app} />
      <DeleteAppButton app={app} />
    </>
  )
}
