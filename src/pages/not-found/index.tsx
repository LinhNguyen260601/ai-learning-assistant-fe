import { LinkButton, StateMessage } from '@/components'

const NotFound = () => (
  <main className="flex min-h-[80dvh] flex-col justify-center">
    <StateMessage
      robot
      headingLevel={1}
      title="Page not found"
      description="The link may be old or mistyped. Your documents are still where you left them."
      action={
        <LinkButton color="primary" variant="solid" to="/dashboard">
          Back to dashboard
        </LinkButton>
      }
    />
  </main>
)

export default NotFound
