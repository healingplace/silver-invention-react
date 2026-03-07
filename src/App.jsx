import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import {
  Badge,
  Body1,
  Button,
  Card,
  CardHeader,
  Field,
  Input,
  makeStyles,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
  shorthands,
  Spinner,
  Subtitle1,
  Text,
  tokens,
} from '@fluentui/react-components'
import {
  ArrowClockwiseRegular,
  ArrowUploadRegular,
  SignOutRegular,
} from '@fluentui/react-icons'
import DocumentList from './components/DocumentList'
import {
  checkApiHealth,
  deleteDocument,
  getDocumentList,
  uploadDocuments,
} from './api/documentApi'
import { allowedFileTypes } from './config'

const useStyles = makeStyles({
  page: {
    display: 'grid',
    gap: '16px',
    width: 'min(960px, 100%)',
    marginLeft: 'auto',
    marginRight: 'auto',
    ...shorthands.padding('24px', '12px'),
  },
  headerRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    flexWrap: 'wrap',
  },
  headingBlock: {
    display: 'grid',
    gap: '4px',
  },
  uploadForm: {
    display: 'grid',
    gap: '12px',
  },
  uploadActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flexWrap: 'wrap',
  },
  subtleText: {
    color: tokens.colorNeutralForeground3,
  },
  authCenter: {
    minHeight: '50vh',
    display: 'grid',
    placeItems: 'center',
    ...shorthands.padding('12px'),
  },
  authCard: {
    width: 'min(520px, 100%)',
  },
})

const getHealthAppearance = (status) => {
  if (status === 'healthy') {
    return 'filled'
  }

  if (status === 'unhealthy') {
    return 'tint'
  }

  return 'outline'
}

function App() {
  const styles = useStyles()
  const {
    isAuthenticated,
    isLoading,
    loginWithRedirect,
    logout,
    user,
    getAccessTokenSilently,
  } = useAuth0()

  const [documents, setDocuments] = useState([])
  const [selectedFiles, setSelectedFiles] = useState([])
  const [loadingDocuments, setLoadingDocuments] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [deletingDocumentId, setDeletingDocumentId] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [apiHealthStatus, setApiHealthStatus] = useState('checking')

  const updateApiHealth = useCallback(async () => {
    setApiHealthStatus('checking')

    try {
      await checkApiHealth()
      setApiHealthStatus('healthy')
    } catch {
      setApiHealthStatus('unhealthy')
    }
  }, [])

  const tokenFetcher = useCallback(async () => {
    const token = await getAccessTokenSilently()
    return token
  }, [getAccessTokenSilently])

  const loadDocuments = useCallback(async () => {
    setLoadingDocuments(true)
    setErrorMessage('')

    try {
      const list = await getDocumentList(tokenFetcher)
      setDocuments(list)
      setApiHealthStatus('healthy')
    } catch (error) {
      setErrorMessage(error.message || 'Failed to load documents.')
      setApiHealthStatus('unhealthy')
    } finally {
      setLoadingDocuments(false)
    }
  }, [tokenFetcher])

  useEffect(() => {
    if (isAuthenticated) {
      updateApiHealth()
      loadDocuments()
    }
  }, [isAuthenticated, loadDocuments, updateApiHealth])

  const acceptFileTypes = useMemo(() => allowedFileTypes.join(','), [])

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files || [])
    setSelectedFiles(files)
  }

  const handleUpload = async (event) => {
    event.preventDefault()
    if (selectedFiles.length === 0) {
      setErrorMessage('Select at least one file to upload.')
      return
    }

    setUploading(true)
    setErrorMessage('')

    try {
      await uploadDocuments(selectedFiles, tokenFetcher)
      setSelectedFiles([])
      await loadDocuments()
    } catch (error) {
      setErrorMessage(error.message || 'Failed to upload documents.')
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (documentId) => {
    setDeletingDocumentId(documentId)
    setErrorMessage('')

    try {
      await deleteDocument(documentId, tokenFetcher)
      setDocuments((currentDocuments) =>
        currentDocuments.filter((document) => document.id !== documentId),
      )
    } catch (error) {
      setErrorMessage(error.message || 'Failed to delete document.')
    } finally {
      setDeletingDocumentId(null)
    }
  }

  if (isLoading) {
    return (
      <main className={styles.authCenter}>
        <Spinner label="Loading authentication..." size="large" />
      </main>
    )
  }

  if (!isAuthenticated) {
    return (
      <main className={styles.authCenter}>
        <Card className={styles.authCard}>
          <CardHeader
            header={<Subtitle1>Document Uploader</Subtitle1>}
            description={<Body1>Please sign in to upload and manage documents.</Body1>}
          />
          <Button appearance="primary" onClick={() => loginWithRedirect()}>
            Log in
          </Button>
        </Card>
      </main>
    )
  }

  return (
    <main className={styles.page}>
      <Card>
        <div className={styles.headerRow}>
          <div className={styles.headingBlock}>
            <Text size={700} weight="semibold">
              Document Uploader
            </Text>
            <Text className={styles.subtleText}>Signed in as {user?.name || user?.email}</Text>
            <Badge
              appearance={getHealthAppearance(apiHealthStatus)}
              color={apiHealthStatus === 'healthy' ? 'success' : 'informative'}
            >
              API: {apiHealthStatus}
            </Badge>
          </div>
          <Button
            appearance="subtle"
            icon={<SignOutRegular />}
            onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
          >
            Log out
          </Button>
        </div>
      </Card>

      <Card>
        <CardHeader
          header={<Subtitle1>Upload documents</Subtitle1>}
          description={
            <Text className={styles.subtleText}>Allowed file types: {acceptFileTypes}</Text>
          }
        />
        <form onSubmit={handleUpload} className={styles.uploadForm}>
          <Field label="Select files">
            <Input
              type="file"
              multiple
              accept={acceptFileTypes}
              onChange={handleFileChange}
              disabled={uploading}
            />
          </Field>
          <div className={styles.uploadActions}>
            <Button appearance="primary" icon={<ArrowUploadRegular />} type="submit" disabled={uploading}>
              {uploading ? 'Uploading...' : 'Upload'}
            </Button>
          </div>
        </form>
      </Card>

      {errorMessage && (
        <MessageBar intent="error">
          <MessageBarBody>
            <MessageBarTitle>Request failed</MessageBarTitle>
            {errorMessage}
          </MessageBarBody>
        </MessageBar>
      )}

      <Card>
        <CardHeader
          header={<Subtitle1>Uploaded documents</Subtitle1>}
          action={
            <Button
              appearance="secondary"
              icon={<ArrowClockwiseRegular />}
              onClick={loadDocuments}
              disabled={loadingDocuments}
            >
              {loadingDocuments ? 'Refreshing...' : 'Refresh'}
            </Button>
          }
        />
        <DocumentList
          documents={documents}
          onDelete={handleDelete}
          deletingDocumentId={deletingDocumentId}
          loading={loadingDocuments}
        />
      </Card>
    </main>
  )
}

export default App
