'use client'

import { useState, type FormEvent } from 'react'
import { useTranslations } from 'next-intl'
import { sessionChallengeController, sessionController } from '@/controllers/session.controller'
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

type Step = 'email' | 'createPassword' | 'login'

type LoginField = {
  id: string
  label: string
  type: 'email' | 'password'
  autoComplete: string
  value: string
  onChange: (value: string) => void
}

function errorMessage(code: string, t: (key: string) => string): string {
  if (code === 'not_found') return t('notInvited')
  if (code === 'invalid') return t('invalid')
  return t('invalid')
}

export function LoginView() {
  const t = useTranslations('login')
  const router = useRouter()
  const [step, setStep] = useState<Step>('email')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const onEmail = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const challenge = await sessionChallengeController.post({ email })
      setName(challenge.name)
      setStep(challenge.next)
    } catch (caught) {
      const code = caught instanceof ApiError ? caught.code : 'invalid'
      setError(errorMessage(code, t))
    } finally {
      setLoading(false)
    }
  }

  const onPassword = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    if (step === 'createPassword' && password !== confirm) {
      setError(t('mismatch'))
      return
    }
    setLoading(true)
    try {
      await sessionController.post({ email, password })
      router.push('/admin')
      router.refresh()
    } catch (caught) {
      const code = caught instanceof ApiError ? caught.code : 'invalid'
      setError(errorMessage(code, t))
      setLoading(false)
    }
  }

  const resetEmail = () => {
    setStep('email')
    setPassword('')
    setConfirm('')
    setError('')
  }

  const copy: Record<Step, { title: string; description: string }> = {
    email: { title: t('title'), description: t('description') },
    createPassword: { title: t('createTitle'), description: t('createDescription', { name }) },
    login: { title: t('title'), description: t('loginDescription', { name }) },
  }

  const fields: LoginField[] =
    step === 'email'
      ? [
          {
            id: 'email',
            label: t('email'),
            type: 'email',
            autoComplete: 'username',
            value: email,
            onChange: setEmail,
          },
        ]
      : [
          {
            id: 'password',
            label: step === 'createPassword' ? t('newPassword') : t('password'),
            type: 'password',
            autoComplete: step === 'createPassword' ? 'new-password' : 'current-password',
            value: password,
            onChange: setPassword,
          },
          ...(step === 'createPassword'
            ? [
                {
                  id: 'confirm',
                  label: t('confirmPassword'),
                  type: 'password' as const,
                  autoComplete: 'new-password',
                  value: confirm,
                  onChange: setConfirm,
                },
              ]
            : []),
        ]

  return (
    <div className="flex min-h-[70dvh] items-center justify-center px-1 sm:px-0">
      <BaseCard className="w-full max-w-md">
        <BaseCardHeader className="text-center">
          <BaseCardTitle>{copy[step].title}</BaseCardTitle>
          <BaseCardDescription>{copy[step].description}</BaseCardDescription>
        </BaseCardHeader>
        <BaseCardContent>
          <form
            className="space-y-4"
            onSubmit={(event) => void (step === 'email' ? onEmail(event) : onPassword(event))}
          >
            {fields.map((field) => (
              <BaseField key={field.id} htmlFor={field.id} label={field.label}>
                <BaseInput
                  id={field.id}
                  type={field.type}
                  autoComplete={field.autoComplete}
                  value={field.value}
                  onChange={(event) => field.onChange(event.target.value)}
                  minLength={field.type === 'password' ? 8 : undefined}
                  required
                />
              </BaseField>
            ))}
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            <BaseButton type="submit" className="w-full" loading={loading}>
              {step === 'email'
                ? t('continue')
                : step === 'createPassword'
                  ? t('createPassword')
                  : t('signIn')}
            </BaseButton>
            {step === 'email' ? null : (
              <BaseButton type="button" variant="ghost" className="w-full" disabled={loading} onClick={resetEmail}>
                {t('useDifferentEmail')}
              </BaseButton>
            )}
          </form>
          <p className="mt-4 text-center text-sm">
            <BaseLink href="/" className="text-primary hover:underline">
              {t('back')}
            </BaseLink>
          </p>
        </BaseCardContent>
      </BaseCard>
    </div>
  )
}
