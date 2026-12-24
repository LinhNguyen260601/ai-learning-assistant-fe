import { Button } from 'antd'
import { ExternalLink } from 'lucide-react'

interface PDFDocumentProps {
  title: string
  filePath: string
  /** Page to open the document at */
  page?: number
}

const PDFDocument = ({ title, filePath, page }: PDFDocumentProps) => (
  <section className="flex h-full flex-col">
    <h2 className="sr-only">Read</h2>
    <div className="flex shrink-0 justify-end px-4 py-1 sm:px-6">
      <Button
        type="link"
        href={filePath}
        target="_blank"
        rel="noreferrer"
        icon={<ExternalLink size={16} />}
      >
        Open in new tab
      </Button>
    </div>
    <iframe
      // Browsers ignore a new page number in a PDF that is already open
      key={page}
      src={`${filePath}#${page ? `page=${page}&` : ''}toolbar=1&navpanes=0&scrollbar=1`}
      title={title}
      className="min-h-0 w-full flex-1 border-t border-line bg-white"
    />
  </section>
)

export default PDFDocument
