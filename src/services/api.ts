const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:8000'

async function fetchWithTimeout(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 15000)
  try {
    return await fetch(input, { ...init, signal: controller.signal })
  } catch (error) {
    if (error instanceof TypeError || (error instanceof DOMException && error.name === 'AbortError')) {
      throw new Error(
        `Cannot connect to backend at ${API_BASE_URL}. Please ensure backend server is running and CORS is configured.`
      )
    }
    throw error
  } finally {
    window.clearTimeout(timeout)
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = 'Request failed'
    try {
      const data = await res.json()
      if (data?.detail) {
        message = Array.isArray(data.detail) ? data.detail[0].msg ?? message : data.detail
      }
    } catch {
      // ignore
    }
    throw new Error(message)
  }
  return (await res.json()) as T
}

export async function signupRequest(payload: {
  email: string
  password: string
  full_name?: string
}) {
  const res = await fetchWithTimeout(`${API_BASE_URL}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handleResponse<{ id: number; email: string; full_name?: string }>(res)
}

export async function loginRequest(email: string, password: string) {
  const body = new URLSearchParams()
  body.append('username', email)
  body.append('password', password)

  const res = await fetchWithTimeout(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  })
  return handleResponse<{ access_token: string; token_type: string }>(res)
}

export async function fetchMe(token: string) {
  const res = await fetchWithTimeout(`${API_BASE_URL}/api/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
  return handleResponse<{ id: number; email: string; full_name?: string }>(res)
}

export async function saveEncryption(params: {
  token: string
  imageDataUrl: string
  originalFilename?: string
  algorithm?: string
}) {
  const res = await fetchWithTimeout(`${API_BASE_URL}/api/encryptions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${params.token}`,
    },
    body: JSON.stringify({
      image_data_url: params.imageDataUrl,
      original_filename: params.originalFilename,
      algorithm: params.algorithm ?? 'LSB',
    }),
  })
  return handleResponse<{
    id: number
    original_filename?: string
    algorithm: string
    created_at: string
  }>(res)
}

export async function forgotPasswordRequest(email: string) {
  const res = await fetchWithTimeout(`${API_BASE_URL}/api/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  })
  return handleResponse<{ detail: string }>(res)
}

export async function resetPasswordRequest(token: string, newPassword: string) {
  const res = await fetchWithTimeout(`${API_BASE_URL}/api/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, new_password: newPassword }),
  })
  return handleResponse<{ detail: string }>(res)
}

export async function saveHistoryEvent(params: {
  token: string
  operationType: string
  status?: string
  payloadJson?: string
}) {
  const res = await fetchWithTimeout(`${API_BASE_URL}/api/history-events`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${params.token}`,
    },
    body: JSON.stringify({
      operation_type: params.operationType,
      status: params.status ?? 'success',
      payload_json: params.payloadJson,
    }),
  })
  return handleResponse<{
    id: number
    operation_type: string
    status: string
    payload_json?: string
    created_at: string
  }>(res)
}

