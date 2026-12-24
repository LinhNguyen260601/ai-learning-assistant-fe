import { Button } from 'antd'
import { BookOpen, ClipboardCheck } from 'lucide-react'
import { useWeakTopicsController } from '@/pages/document/controllers'

/** Topics the student often gets wrong, with practice made for them */
const WeakTopics = ({ documentId }: { documentId: string }) => {
  const {
    weakTopics,
    isGeneratingQuiz,
    isGeneratingFlashcards,
    handleGenerateQuiz,
    handleGenerateFlashcards,
  } = useWeakTopicsController(documentId)

  if (weakTopics.length === 0) return null

  return (
    <section className="mt-6 rounded-control bg-primary-soft p-5 sm:p-6">
      <h3 className="text-item">Topics to work on</h3>
      <ul className="mt-3 flex flex-col gap-1">
        {weakTopics.map(({ topic, correct, total }) => (
          <li key={topic} className="flex justify-between gap-4">
            <span className="min-w-0 wrap-anywhere">{topic}</span>
            <span className="shrink-0 text-small text-muted">
              {correct} of {total} correct
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button
          type="primary"
          icon={<ClipboardCheck size={18} />}
          loading={isGeneratingQuiz}
          onClick={handleGenerateQuiz}
        >
          Quiz me on these
        </Button>
        <Button
          icon={<BookOpen size={18} />}
          loading={isGeneratingFlashcards}
          onClick={handleGenerateFlashcards}
        >
          Make flashcards
        </Button>
      </div>
    </section>
  )
}

export default WeakTopics
