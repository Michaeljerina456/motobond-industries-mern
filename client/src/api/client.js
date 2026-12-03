const RAW_API_BASE = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  ''
).replace(/\/$/, '')

function isLocalhostUrl(url) {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(url)
}

const API_BASE =
  import.meta.env.DEV && isLocalhostUrl(RAW_API_BASE)
    ? ''
    : !import.meta.env.DEV && isLocalhostUrl(RAW_API_BASE)
      ? ''
      : RAW_API_BASE

export function apiUrl(path) {
  const normalized = path.startsWith('/') ? path : `/${path}`
  return API_BASE ? `${API_BASE}${normalized}` : normalized
}

async function request(path, options = {}) {
  const target = apiUrl(path)
  let response
  try {
    response = await fetch(target, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    })
  } catch {
    throw new Error(
      'Network error: Unable to reach the Motobond backend server. Ensure Express is running on http://localhost:5000.',
    )
  }

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.error || `Server error (${response.status}).`)
  }
  return data
}

export function fetchCatalogue() {
  return request('/api/catalogue')
}

export function fetchInventory() {
  return request('/api/operations/inventory')
}

export function postOperation(operation, body) {
  return request(`/api/operations/${operation}`, {
    method: 'POST',
    body: JSON.stringify(body),
  })
}
