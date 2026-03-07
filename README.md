# Document Uploader (React + Vite)

This frontend app provides:

- Auth0-based authentication (OIDC)
- Secure calls to the Document Uploader API using bearer tokens
- Multi-file upload to `/api/documents/upload`
- Document list view from `/api/documents`
- Document delete action via `/api/documents/{documentId}`

## Prerequisites

- Node.js 20+
- An Auth0 application configured for SPA login
- The Document Uploader API running and configured to validate Auth0-issued access tokens

## Environment configuration

Copy `.env.example` to `.env` and set values:

- `VITE_API_BASE_URL`: API base URL (default: `https://localhost:7190`)
- `VITE_ALLOWED_FILE_TYPES`: Comma-separated `accept` list for upload input
- `VITE_AUTH0_DOMAIN`: Auth0 domain
- `VITE_AUTH0_CLIENT_ID`: Auth0 SPA client ID
- `VITE_AUTH0_AUDIENCE`: API audience configured in Auth0 (optional if your API does not require it)

Example:

```bash
cp .env.example .env
```

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
