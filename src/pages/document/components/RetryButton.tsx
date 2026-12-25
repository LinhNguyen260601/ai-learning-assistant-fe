import { Button } from 'antd'
import { useLayoutEffect, useRef } from 'react'
import type { ButtonProps } from 'antd'
import { useRetryDocumentController } from '@/pages/document/controllers'

interface RetryButtonProps extends Pick<
  ButtonProps,
  'type' | 'className' | 'aria-label'
> {
  documentId: string
  /** Finds the element that takes over the focus, starting from the button */
  getNextFocus: (button: HTMLElement) => HTMLElement | null | undefined
}

/** Goes away when the PDF is being read again, and then hands on its focus */
const RetryButton = ({
  documentId,
  getNextFocus,
  ...buttonProps
}: RetryButtonProps) => {
  const ref = useRef<HTMLButtonElement>(null)
  const { isRetrying, handleRetry } = useRetryDocumentController(documentId)

  useLayoutEffect(() => {
    const button = ref.current
    // Runs just before the button leaves the page, while it still has focus
    return () => {
      if (button && button === document.activeElement)
        getNextFocus(button)?.focus()
    }
  }, [getNextFocus])

  return (
    <Button
      {...buttonProps}
      ref={ref}
      loading={isRetrying}
      onClick={handleRetry}
    >
      Try again
    </Button>
  )
}

export default RetryButton
