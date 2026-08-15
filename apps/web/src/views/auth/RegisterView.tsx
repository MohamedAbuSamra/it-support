'use client'

import { useState, type FormEvent } from 'react'
import { useTranslations } from 'next-intl'
import { registrationController } from '@/controllers/auth'
import { useRouter } from '@/i18n/navigation'
import { ApiError } from '@/models/shared'
import {
  BaseButton,
  BaseCard,
  BaseCardContent,
  BaseCardDescription,
  BaseCardHeader,
  BaseCardTitle,
  BaseField,
  BaseInput,
  BaseAuthStage,
  BaseTextLink,
} from '@/components/base'

const fields = ['name', 'email', 'password'] as const

export function RegisterView() {
  const t = useTranslations('join')
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const values = { name, email, password }
  const onChange = { name: setName, email: setEmail, password: setPassword }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await registrationController.postContent({ name, email, password })
      router.push('/')
      router.refresh()
    } catch (caught) {
      const code = caught instanceof ApiError ? caught.code : 'invalid'
      setError(code === 'conflict' ? t('exists') : t('failed'))
      setLoading(false)
    }
  }

  return (
    <BaseAuthStage>
      <BaseCard className="app-auth-card">
        <BaseCardHeader className="text-center">
          <BaseCardTitle>{t('title')}</BaseCardTitle>
          <BaseCardDescription>{t('description')}</BaseCardDescription>
        </BaseCardHeader>
        <BaseCardContent>
          <form className="app-form-stack" onSubmit={(event) => void onSubmit(event)}>
            {fields.map((id) => (
              <BaseField key={id} htmlFor={id} label={t(id)}>
                <BaseInput
                  id={id}
                  type={id === 'password' ? 'password' : id === 'email' ? 'email' : 'text'}
                  autoComplete={id === 'password' ? 'new-password' : id}
                  value={values[id]}
                  onChange={(event) => onChange[id](event.target.value)}
                  minLength={id === 'password' ? 8 : undefined}
                  required
                />
              </BaseField>
            ))}
            {error ? <p className="app-error">{error}</p> : null}
            <BaseButton type="submit" className="w-full" loading={loading}>
              {t('submit')}
            </BaseButton>
          </form>
          <p className="mt-4 text-center text-sm">
            <BaseTextLink href="/login">{t('hasAccount')}</BaseTextLink>
          </p>
        </BaseCardContent>
      </BaseCard>
    </BaseAuthStage>
  )
}
