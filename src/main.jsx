import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Auth0Provider } from '@auth0/auth0-react'
import { FluentProvider, Text, webLightTheme } from '@fluentui/react-components'
import './index.css'
import App from './App.jsx'

const domain = import.meta.env.VITE_AUTH0_DOMAIN
const clientId = import.meta.env.VITE_AUTH0_CLIENT_ID
const audience = import.meta.env.VITE_AUTH0_AUDIENCE
const redirectUri = window.location.origin

const hasAuthConfig = Boolean(domain && clientId)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <FluentProvider theme={webLightTheme}>
      {hasAuthConfig ? (
        <Auth0Provider
          domain={domain}
          clientId={clientId}
          authorizationParams={{
            redirect_uri: redirectUri,
            ...(audience ? { audience } : {}),
          }}
          cacheLocation="localstorage"
          useRefreshTokens
        >
          <App />
        </Auth0Provider>
      ) : (
        <div style={{ padding: '24px' }}>
          <Text size={700} weight="semibold" block>
            Document Uploader
          </Text>
          <Text block style={{ marginTop: '8px' }}>
            Configure VITE_AUTH0_DOMAIN and VITE_AUTH0_CLIENT_ID in your environment to run the app.
          </Text>
        </div>
      )}
    </FluentProvider>
  </StrictMode>,
)
