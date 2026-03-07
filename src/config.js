export const apiBaseUrl =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || 'https://localhost:7190'

export const allowedFileTypes = (
  import.meta.env.VITE_ALLOWED_FILE_TYPES || '.pdf,.doc,.docx,.txt,.png,.jpg,.jpeg'
)
  .split(',')
  .map((fileType) => fileType.trim())
  .filter(Boolean)
