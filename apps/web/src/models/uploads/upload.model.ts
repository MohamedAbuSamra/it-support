import {
  apiPaths,
  type ApiErrorBody,
  type UploadKind,
  type UploadResponse,
} from '@aumet-help/shared'
import { ApiError } from '@/models/shared'

export type UploadMediaOptions = {
  kind: UploadKind
  appSlug: string
  /** Optional — stores under aumet-help/{appSlug}/features/{featureSlug}/… */
  featureSlug?: string
}

export async function uploadMedia(
  file: File,
  options: UploadMediaOptions,
): Promise<UploadResponse> {
  const body = new FormData()
  body.append('file', file)
  body.append('kind', options.kind)
  body.append('appSlug', options.appSlug)
  if (options.featureSlug) body.append('featureSlug', options.featureSlug)

  const params = new URLSearchParams({
    kind: options.kind,
    appSlug: options.appSlug,
  })
  if (options.featureSlug) params.set('featureSlug', options.featureSlug)

  const response = await fetch(`${apiPaths.uploads}?${params}`, {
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

/** @deprecated Prefer uploadMedia(file, { kind: 'image', appSlug }) */
export async function uploadImage(file: File, appSlug: string): Promise<UploadResponse> {
  return uploadMedia(file, { kind: 'image', appSlug })
}
