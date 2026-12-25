import { useEffect, useRef, useState } from 'react'
import type { Document } from '@/types'
import { getReadyAnnouncement } from '@/pages/document/core'

const useReadyAnnouncementController = (documents: Array<Document>) => {
  const previous = useRef(documents)
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    const next = getReadyAnnouncement(previous.current, documents)
    previous.current = documents
    if (next !== null) setAnnouncement(next)
  }, [documents])

  return announcement
}

export default useReadyAnnouncementController
