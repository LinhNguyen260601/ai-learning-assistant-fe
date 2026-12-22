import { LinkButton } from '@/components'

/** Leads to the quiz's document, or to the list when the document is unknown */
const BackToDocument = ({ documentId }: { documentId: string }) =>
  documentId ? (
    <LinkButton
      color="primary"
      variant="solid"
      to="/documents/$id"
      params={{ id: documentId }}
      search={{ tab: 'quiz' }}
    >
      Back to document
    </LinkButton>
  ) : (
    <LinkButton color="primary" variant="solid" to="/documents">
      Back to documents
    </LinkButton>
  )

export default BackToDocument
