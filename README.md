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

## Docker / Container Deployment

This app is containerized and can be deployed to Azure Container Apps or any Kubernetes cluster.

### Local Docker Testing

```bash
# Build and run with docker compose
docker compose up --build

# Access at http://localhost:3030
```

### Azure Container Registry (ACR)

The GitHub Actions workflow (`.github/workflows/build-push-acr.yml`) automatically builds and pushes images to ACR on push to main/develop branches.

**Setup Instructions**: See [`.github/SETUP.md`](.github/SETUP.md)

### Azure Container Apps Testing

For quick testing on Azure Container Apps, see the guide: [`.github/CONTAINER-APPS-TESTING.md`](.github/CONTAINER-APPS-TESTING.md)

Key commands:
```bash
# Create Container App
az containerapp create --name my-app --resource-group my-rg --environment my-env --image <acr>.azurecr.io/document-uploader:latest --target-port 80 --ingress external

# Update with new image
az containerapp update --name my-app --resource-group my-rg --image <acr>.azurecr.io/document-uploader:latest

# Get app URL
az containerapp show --name my-app --resource-group my-rg --query properties.configuration.ingress.fqdn -o tsv
```

**Important**: Vite environment variables (`VITE_*`) are baked into the build at Docker build time. Make sure Auth0 callback URLs include your Container Apps domain.
