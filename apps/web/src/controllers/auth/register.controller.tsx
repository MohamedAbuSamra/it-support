import { RegisterView } from '@/views/auth'

export function registerController(kind: 'content' | 'admin') {
  return <RegisterView kind={kind} />
}
