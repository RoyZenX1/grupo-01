const apiBaseUrl = (import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:3001/api').replace(/\/+$/, '')

async function requestJson(path: string, init?: RequestInit): Promise<unknown> {
  let response: Response
  try {
    response = await fetch(`${apiBaseUrl}${path}`, init)
  } catch {
    throw new Error(`No se pudo conectar con la API (${apiBaseUrl}). ¿Está encendido Express?`)
  }

  if (!response.ok) {
    const detail = await response.text()
    let message = detail || `La API respondió con el estado ${response.status}.`
    try {
      const payload: unknown = JSON.parse(detail)
      if (typeof payload === 'object' && payload !== null && 'message' in payload && typeof payload.message === 'string') {
        message = payload.message
      }
    } catch {
      // Se conserva el texto si la respuesta no es JSON.
    }
    throw new Error(message)
  }
  if (response.status === 204) return undefined
  return response.json()
}

function conCuerpo(payload: unknown): Pick<RequestInit, 'headers' | 'body'> {
  return { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }
}

export const http = {
  get: (path: string) => requestJson(path),
  post: (path: string, payload: unknown) => requestJson(path, { method: 'POST', ...conCuerpo(payload) }),
  patch: (path: string, payload: unknown) => requestJson(path, { method: 'PATCH', ...conCuerpo(payload) }),
}

