const apiBaseUrl = (import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:3001/api')
  .replace(/\/+$/, '')

async function requestJson(
  path: string,
  init?: RequestInit,
): Promise<unknown> {
  const response = await fetch(`${apiBaseUrl}${path}`, init)
  if (!response.ok) {
    const detail = await response.text()
    let message = detail || `La API respondió con el estado ${response.status}.`
    if (detail) {
      try {
        const payload: unknown = JSON.parse(detail)
        if (
          typeof payload === 'object' &&
          payload !== null &&
          'message' in payload &&
          typeof payload.message === 'string'
        ) {
          message = payload.message
        }
      } catch {
        // Keep the response text when the server does not return JSON.
      }
    }
    throw new Error(message)
  }
  if (response.status === 204) return undefined
  return response.json()
}

function jsonBody(payload: unknown): Pick<RequestInit, 'headers' | 'body'> {
  return {
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }
}

export const http = {
  get: (path: string) => requestJson(path),
  post: (path: string, payload: unknown) =>
    requestJson(path, { method: 'POST', ...jsonBody(payload) }),
  patch: (path: string, payload: unknown) =>
    requestJson(path, { method: 'PATCH', ...jsonBody(payload) }),
  delete: (path: string) => requestJson(path, { method: 'DELETE' }),
}

export function mensajeError(error: unknown): string {
  return error instanceof Error ? error.message : 'Ocurrió un error inesperado.'
}
