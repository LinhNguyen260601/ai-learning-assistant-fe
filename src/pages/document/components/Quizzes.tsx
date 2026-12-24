import { Button, Form, Input, InputNumber, Modal } from 'antd'
import { Plus } from 'lucide-react'
import { StateMessage } from '@/components'
import QuizComponent from '@/pages/document/components/Quiz'
import WeakTopics from '@/pages/document/components/WeakTopics'
import QuizLoading from '@/pages/document/components/QuizLoading'
import { useQuizzesController } from '@/pages/document/controllers'
import {
  QUIZ_NUM_QUESTIONS_RULES,
  QUIZ_TITLE_RULES,
} from '@/pages/document/core'

const Quizzes = () => {
  const {
    documentId,
    form,
    quizzes,
    isLoading,
    isError,
    refetch,
    isGeneratingQuiz,
    isGenerateQuizModalOpen,
    handleGenerateQuiz,
    openGenerateQuizModal,
    handleCloseGenerateQuizModal,
  } = useQuizzesController()

  if (isLoading) return <QuizLoading />

  const generateButton = (
    <Button
      type="primary"
      icon={<Plus size={18} />}
      onClick={openGenerateQuizModal}
    >
      Generate quiz
    </Button>
  )

  return (
    <section className="mx-auto max-w-6xl p-4 sm:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-section">Quizzes</h2>
        {quizzes.length > 0 && generateButton}
      </header>

      {isError && (
        <StateMessage
          title="Your quizzes did not load"
          description="Check your connection, then try again."
          action={<Button onClick={() => refetch()}>Try again</Button>}
        />
      )}

      {!isError && quizzes.length === 0 && (
        <StateMessage
          robot
          title="No quizzes for this document yet"
          description="Generate a quiz to check what you remember."
          action={generateButton}
        />
      )}

      {quizzes.length > 0 && <WeakTopics documentId={documentId} />}

      {quizzes.length > 0 && (
        <ul className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {quizzes.map((quiz) => (
            <QuizComponent key={quiz._id} quiz={quiz} />
          ))}
        </ul>
      )}

      <Modal
        title="Generate quiz"
        centered
        open={isGenerateQuizModalOpen}
        onCancel={handleCloseGenerateQuizModal}
        okText="Generate"
        okButtonProps={{ loading: isGeneratingQuiz }}
        onOk={handleGenerateQuiz}
      >
        <Form form={form} layout="vertical">
          <Form.Item label="Title" name="title" rules={QUIZ_TITLE_RULES}>
            <Input placeholder="For example, Chapter 3 review" size="large" />
          </Form.Item>
          <Form.Item
            label="Number of questions"
            name="numQuestions"
            rules={QUIZ_NUM_QUESTIONS_RULES}
          >
            <InputNumber
              type="number"
              className="w-full"
              placeholder="For example, 5"
              size="large"
              min={1}
            />
          </Form.Item>
        </Form>
      </Modal>
    </section>
  )
}

export default Quizzes
