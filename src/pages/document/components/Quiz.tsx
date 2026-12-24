import { Modal } from 'antd'
import { ClipboardCheck } from 'lucide-react'
import type { QuizByDocumentIdResponse } from '@/types'
import { LinkButton, MoreMenu } from '@/components'
import useQuizController from '@/pages/document/controllers/useQuizController'
import { formatDate } from '@/utils'

const QuizComponent = ({ quiz }: { quiz: QuizByDocumentIdResponse }) => {
  const {
    isDeleting,
    isDeleteModalOpen,
    handleDeleteClick,
    handleDeleteConfirm,
    handleDeleteCancel,
  } = useQuizController(quiz)

  const title = quiz.title || 'Quiz'
  const params = { id: quiz._id }

  return (
    <li className="flex flex-col rounded-control border border-line bg-white p-5">
      <div className="flex items-start gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
          <ClipboardCheck size={22} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-3 text-item wrap-anywhere">{title}</h3>
          <p className="text-small text-muted">
            Created{' '}
            {formatDate(new Date(quiz.createdAt), 'en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </p>
        </div>
        <div className="-mt-1.5 -mr-2.5">
          <MoreMenu
            label={`More options for ${title}`}
            onDelete={handleDeleteClick}
          />
        </div>
      </div>

      <div className="mt-5 mb-4 flex flex-wrap gap-x-5 text-small">
        <span>
          {quiz.totalQuestions}{' '}
          {quiz.totalQuestions === 1 ? 'question' : 'questions'}
        </span>
        {quiz.completedAt && (
          <span className="font-semibold">
            Score: {Math.round(quiz.score)}%
          </span>
        )}
      </div>

      <div className="mt-auto flex flex-wrap gap-3">
        {quiz.completedAt ? (
          <>
            <LinkButton
              color="primary"
              variant="outlined"
              to="/quizzes/$id/results"
              params={params}
            >
              View results
            </LinkButton>
            <LinkButton
              color="default"
              variant="text"
              to="/quizzes/$id"
              params={params}
            >
              Take again
            </LinkButton>
          </>
        ) : (
          <LinkButton
            color="primary"
            variant="solid"
            to="/quizzes/$id"
            params={params}
          >
            Start quiz
          </LinkButton>
        )}
      </div>

      <Modal
        centered
        title="Delete quiz"
        open={isDeleteModalOpen}
        onOk={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        confirmLoading={isDeleting}
        okText="Delete"
        okButtonProps={{ danger: true }}
      >
        <p>
          Delete <strong>{title}</strong>? You cannot undo this.
        </p>
      </Modal>
    </li>
  )
}

export default QuizComponent
