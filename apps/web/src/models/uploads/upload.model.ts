import { apiPaths, type ApiErrorBody, type UploadResponse } from '@aumet-help/shared'
import { ApiError } from '@/models/shared'

export async function uploadImage(file: File): Promise<UploadResponse> {
  const body = new FormData()
  body.append('file', file)

  const response = await fetch(apiPaths.uploads, {
    method: 'POST',
    body,
    credentials: 'include',
  })

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as ApiErrorBody | null
    throw new ApiError(
      response.status,
      payload?.error.code ?? 'error',
      payload?.error.message ?? 'Upload failed',
    )
  }

  return (await response.json()) as UploadResponse
}
