import { Button, Input } from 'antd'
import { Suspense, lazy } from 'react'
import { useAiActionController } from '@/pages/document/controllers'

const SummaryModal = lazy(
  () => import('@/pages/document/components/SummaryModal'),
)
const ExplainConceptModal = lazy(
  () => import('@/pages/document/components/ExplainConceptModal'),
)

const AIAction = () => {
  const {
    aiActionForm,
    isExplaining,
    summaryModalVisible,
    explainModalVisible,
    isGeneratingSummary,
    closeSummaryModal,
    closeExplainModal,
    handleConceptChange,
    handleGenerateSummary,
    handleExplainConcept,
  } = useAiActionController()

  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-8">
      <section>
        <h2 className="text-section">Summarize the document</h2>
        <p className="mt-1 text-muted">
          Get the main points of the whole document in a short summary.
        </p>
        <Button
          type="primary"
          size="large"
          className="mt-4"
          onClick={handleGenerateSummary}
          loading={isGeneratingSummary}
        >
          Summarize
        </Button>
      </section>

      <section className="mt-10 border-t border-line pt-10">
        <h2 className="text-section">Explain a concept</h2>
        <p className="mt-1 text-muted">
          Name something from the document and get a detailed explanation of it.
        </p>
        <label htmlFor="concept" className="mt-4 mb-2 block font-semibold">
          Concept
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Input
            id="concept"
            size="large"
            placeholder="For example, osmosis"
            value={aiActionForm.concept}
            onChange={handleConceptChange}
            onPressEnter={handleExplainConcept}
            disabled={isExplaining}
          />
          <Button
            type="primary"
            size="large"
            className="self-start"
            onClick={handleExplainConcept}
            loading={isExplaining}
            disabled={!aiActionForm.concept.trim()}
          >
            Explain
          </Button>
        </div>
      </section>

      <Suspense fallback={null}>
        <SummaryModal
          open={summaryModalVisible}
          onCancel={closeSummaryModal}
          summary={aiActionForm.summary}
        />
        <ExplainConceptModal
          open={explainModalVisible}
          onCancel={closeExplainModal}
          concept={aiActionForm.concept}
          explanation={aiActionForm.explanation}
        />
      </Suspense>
    </div>
  )
}

export default AIAction
