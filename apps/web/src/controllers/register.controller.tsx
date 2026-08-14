import { RegisterView } from '@/views/auth/RegisterView'

export function registerController(kind: 'content' | 'admin') {
  return <RegisterView kind={kind} />
}
