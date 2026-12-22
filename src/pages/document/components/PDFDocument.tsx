import { Button } from 'antd'
import { ExternalLink } from 'lucide-react'

interface PDFDocumentProps {
  title: string
  filePath: string
}

const PDFDocument = ({ title, filePath }: PDFDocumentProps) => (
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
      src={`${filePath}#toolbar=1&navpanes=0&scrollbar=1`}
      title={title}
      className="min-h-0 w-full flex-1 border-t border-line bg-white"
    />
  </section>
)

export default PDFDocument
