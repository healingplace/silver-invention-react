import { apiBaseUrl } from '../config'

const getHeaders = async (tokenFetcher, includeContentType = false) => {
  const token = await tokenFetcher()

  return {
    ...(includeContentType ? { 'Content-Type': 'application/json' } : {}),
    Authorization: `Bearer ${token}`,
  }
}

const parseDocument = (item, index) => {
  const lowered =
    item && typeof item === 'object'
      ? Object.fromEntries(
          Object.entries(item).map(([key, value]) => [key.toLowerCase(), value]),
        )
      : {}

  const id =
    item?.id ||
    item?.documentId ||
    item?.documentID ||
    item?.Id ||
    item?.DocumentId ||
    item?.DocumentID ||
    lowered?.id ||
    lowered?.documentid ||
    item?.name ||
    item?.fileName ||
    item?.Name ||
    item?.FileName ||
    lowered?.name ||
    lowered?.filename ||
    `document-${index}`

  const name =
    item?.name ||
    item?.fileName ||
    item?.documentName ||
    item?.Name ||
    item?.FileName ||
    item?.DocumentName ||
    lowered?.name ||
    lowered?.filename ||
    lowered?.documentname ||
    id

  return {
    id: String(id),
    name: String(name),
  }
}

const getArrayCandidate = (payload) => {
  if (!payload || typeof payload !== 'object') {
    return null
  }

  const lowered = Object.fromEntries(
    Object.entries(payload).map(([key, value]) => [key.toLowerCase(), value]),
  )

  const candidates = [
    payload?.success === true && Array.isArray(payload?.data) ? payload.data : null,
    Array.isArray(payload?.data?.$values) ? payload.data.$values : null,
    Array.isArray(payload?.Data?.$values) ? payload.Data.$values : null,
    Array.isArray(lowered?.data?.$values) ? lowered.data.$values : null,
    payload.$values,
    payload.documents,
    payload.items,
    payload.value,
    payload.result,
    payload.data,
    payload.Documents,
    payload.Items,
    payload.Value,
    payload.Result,
    payload.Data,
    lowered.$values,
    lowered.documents,
    lowered.items,
    lowered.value,
    lowered.result,
    lowered.data,
  ]

  return candidates.find((candidate) => Array.isArray(candidate)) || null
}

const normalizeDocumentList = (payload) => {
  if (Array.isArray(payload)) {
    return payload
      .filter((item) => item && typeof item === 'object')
      .map(parseDocument)
  }

  const arrayCandidate = getArrayCandidate(payload)
  if (arrayCandidate) {
    return arrayCandidate
      .filter((item) => item && typeof item === 'object')
      .map(parseDocument)
  }

  return []
}

const handleResponse = async (response, defaultErrorMessage) => {
  if (!response.ok) {
    let details = ''
    try {
      details = await response.text()
    } catch {
      details = ''
    }

    throw new Error(details || defaultErrorMessage)
  }

  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    return response.json()
  }

  const rawText = await response.text()
  if (!rawText) {
    return null
  }

  try {
    return JSON.parse(rawText)
  } catch {
    return rawText
  }

}

export const getDocumentList = async (tokenFetcher) => {
  const response = await fetch(`${apiBaseUrl}/api/documents`, {
    method: 'GET',
    headers: await getHeaders(tokenFetcher),
  })

  const payload = await handleResponse(response, 'Unable to fetch documents.')
  return normalizeDocumentList(payload)
}

export const uploadDocuments = async (files, tokenFetcher) => {
  const formData = new FormData()
  files.forEach((file) => formData.append('files', file))

  const response = await fetch(`${apiBaseUrl}/api/documents/upload`, {
    method: 'POST',
    headers: await getHeaders(tokenFetcher),
    body: formData,
  })

  await handleResponse(response, 'Unable to upload document(s).')
}

export const deleteDocument = async (documentId, tokenFetcher) => {
  const response = await fetch(
    `${apiBaseUrl}/api/documents/${encodeURIComponent(documentId)}`,
    {
      method: 'DELETE',
      headers: await getHeaders(tokenFetcher, true),
    },
  )

  await handleResponse(response, 'Unable to delete document.')
}

export const checkApiHealth = async () => {
  const response = await fetch(`${apiBaseUrl}/health`, {
    method: 'GET',
  })

  if (!response.ok) {
    throw new Error('API health check failed.')
  }

  return true
}
