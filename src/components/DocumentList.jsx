import {
  Body1,
  Button,
  Caption1,
  Card,
  makeStyles,
  shorthands,
  Spinner,
  tokens,
} from '@fluentui/react-components'
import { DeleteRegular } from '@fluentui/react-icons'

const useStyles = makeStyles({
  list: {
    display: 'grid',
    gap: '8px',
  },
  row: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '12px',
    ...shorthands.padding('12px'),
  },
  title: {
    fontWeight: tokens.fontWeightSemibold,
  },
  idText: {
    color: tokens.colorNeutralForeground3,
    wordBreak: 'break-all',
  },
})

function DocumentList({ documents, onDelete, deletingDocumentId, loading }) {
  const styles = useStyles()

  if (loading) {
    return <Spinner label="Loading documents..." />
  }

  if (!documents.length) {
    return <Body1>No documents uploaded yet.</Body1>
  }

  return (
    <div className={styles.list}>
      {documents.map((document) => (
        <Card key={document.id} className={styles.row}>
          <div>
            <Body1 className={styles.title}>{document.name}</Body1>
            <Caption1 className={styles.idText}>{document.id}</Caption1>
          </div>
          <Button
            appearance="secondary"
            icon={<DeleteRegular />}
            onClick={() => onDelete(document.id)}
            disabled={deletingDocumentId === document.id}
          >
            {deletingDocumentId === document.id ? 'Deleting...' : 'Delete'}
          </Button>
        </Card>
      ))}
    </div>
  )
}

export default DocumentList