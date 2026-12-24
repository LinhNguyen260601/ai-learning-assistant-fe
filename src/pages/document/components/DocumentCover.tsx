import { useState } from 'react'
import { FileText } from 'lucide-react'

const FRAME = 'h-29 w-22 shrink-0 rounded-control'

/** The first page of a document, or an icon when there is no picture of it */
const DocumentCover = ({ thumbnailUrl }: { thumbnailUrl?: string }) => {
  const [hasFailed, setHasFailed] = useState(false)

  if (!thumbnailUrl || hasFailed)
    return (
      <span
        className={`flex items-center justify-center bg-primary-soft text-primary ${FRAME}`}
      >
        <FileText size={28} aria-hidden="true" />
      </span>
    )

  return (
    <img
      src={thumbnailUrl}
      alt=""
      loading="lazy"
      onError={() => setHasFailed(true)}
      className={`border border-line bg-white object-cover object-top ${FRAME}`}
    />
  )
}

export default DocumentCover
