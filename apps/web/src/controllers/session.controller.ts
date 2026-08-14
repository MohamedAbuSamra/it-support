import { checkEmail, getSessionUser, login, logout, refreshSession } from '@/models/session.model'

export const sessionChallengeController = {
  post: (input: { email: string }) => checkEmail(input.email),
}

export const sessionController = {
  get: getSessionUser,
  post: (input: { email: string; password: string }) => login(input.email, input.password),
  put: refreshSession,
  delete: logout,
}
