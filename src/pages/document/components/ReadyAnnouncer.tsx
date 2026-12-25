import type { Document } from '@/types'
import { useReadyAnnouncementController } from '@/pages/document/controllers'

/** Tells screen readers that a PDF is ready. Must stay on the page to work. */
const ReadyAnnouncer = ({ documents }: { documents: Array<Document> }) => (
  <p role="status" className="sr-only">
    {useReadyAnnouncementController(documents)}
  </p>
)

export default ReadyAnnouncer
