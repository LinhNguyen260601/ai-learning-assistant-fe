import { StateMessage } from '@/components'
import BackToDocument from '@/pages/quizzes/components/BackToDocument'

const QuizResultsErrorComponent = ({ documentId }: { documentId: string }) => (
  <main className="p-4 sm:p-8">
    <StateMessage
      robot
      title="These results did not load"
      description="The quiz may have been deleted, or the connection dropped."
      action={<BackToDocument documentId={documentId} />}
    />
  </main>
)

export default QuizResultsErrorComponent
