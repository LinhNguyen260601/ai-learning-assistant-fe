import { Button } from 'antd'
import { LinkButton, StateMessage } from '@/components'

const ErrorPage = () => (
  <main className="flex min-h-[80dvh] flex-col justify-center">
    <StateMessage
      robot
      headingLevel={1}
      title="Something went wrong"
      description="This page could not be shown. Trying again often fixes it."
      action={
        <>
          <Button type="primary" onClick={() => window.location.reload()}>
            Try again
          </Button>
          <LinkButton to="/dashboard">Back to dashboard</LinkButton>
        </>
      }
    />
  </main>
)

export default ErrorPage
