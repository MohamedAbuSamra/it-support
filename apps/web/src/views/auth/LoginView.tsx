'use client'

import { useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import {
  BaseAuthStage,
  BaseCard,
  BaseCardContent,
  BaseTextLink,
} from '@/components/base'
import { LoginForm } from '@/views/auth/LoginForm'

export function LoginView() {
  const t = useTranslations('login')
  const router = useRouter()

  return (
    <BaseAuthStage>
      <BaseCard className="app-auth-card">
        <BaseCardContent className="pt-6">
          <LoginForm
            onSuccess={async () => {
              router.push('/admin')
              router.refresh()
            }}
            footer={
              <p className="mt-4 text-center text-sm">
                <BaseTextLink href="/">{t('back')}</BaseTextLink>
              </p>
            }
          />
        </BaseCardContent>
      </BaseCard>
    </BaseAuthStage>
  )
}
