'use client'

import { useState, type FormEvent } from 'react'
import { useTranslations } from 'next-intl'
import { registrationController } from '@/controllers/session.controller'
import { useRouter } from '@/i18n/navigation'
import { ApiError } from '@/models/http'
import {
  BaseButton,
  BaseCard,
  BaseCardContent,
  BaseCardDescription,
  BaseCardHeader,
  BaseCardTitle,
  BaseField,
  BaseInput,
  BaseLink,
} from '@/components/base'

type RegisterKind = 'content' | 'admin'

const fields = ['name', 'email', 'password'] as const

export function RegisterView({ kind }: { kind: RegisterKind }) {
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
      const input = { name, email, password }
      if (kind === 'admin') await registrationController.postFirstAdmin(input)
      else await registrationController.postContent(input)
      router.push('/admin')
      router.refresh()
    } catch (caught) {
      const code = caught instanceof ApiError ? caught.code : 'invalid'
      setError(code === 'conflict' ? t('exists') : t('failed'))
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-[70dvh] items-center justify-center px-1 sm:px-0">
      <BaseCard className="w-full max-w-md">
        <BaseCardHeader className="text-center">
          <BaseCardTitle>{kind === 'admin' ? t('adminTitle') : t('title')}</BaseCardTitle>
          <BaseCardDescription>
            {kind === 'admin' ? t('adminDescription') : t('description')}
          </BaseCardDescription>
        </BaseCardHeader>
        <BaseCardContent>
          <form className="space-y-4" onSubmit={(event) => void onSubmit(event)}>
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
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            <BaseButton type="submit" className="w-full" loading={loading}>
              {t('submit')}
            </BaseButton>
          </form>
          <p className="mt-4 text-center text-sm">
            <BaseLink href="/login" className="text-primary hover:underline">
              {t('hasAccount')}
            </BaseLink>
          </p>
        </BaseCardContent>
      </BaseCard>
    </div>
  )
}
