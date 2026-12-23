import Logo from '@/components/Logo'

const DOT_DELAYS = ['0s', '0.15s', '0.3s']

const ChatLoadingIndicator = () => (
  <div className="flex items-start gap-3" role="status">
    <Logo variant="mark" className="size-9 shrink-0" />
    <div className="flex h-12 items-center gap-1.5 rounded-control border border-line bg-white px-4">
      <span className="sr-only">Writing an answer</span>
      {DOT_DELAYS.map((delay) => (
        <span
          key={delay}
          className="size-2 animate-chat-dot rounded-full bg-muted"
          style={{ animationDelay: delay }}
        />
      ))}
    </div>
  </div>
)

export default ChatLoadingIndicator
