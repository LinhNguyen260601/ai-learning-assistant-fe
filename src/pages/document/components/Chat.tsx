import { Button, Input } from 'antd'
import { Link, useParams } from '@tanstack/react-router'
import { BookOpen, Send } from 'lucide-react'
import type { ComponentProps } from 'react'
import type { Message } from '@/pages/document/core'
import { SkeletonBlock } from '@/components'
import Logo from '@/components/Logo'
import Markdown from '@/components/Markdown'
import ChatLoadingIndicator from '@/pages/document/components/ChatLoadingIndicator'
import SaveAnswerModal from '@/pages/document/components/SaveAnswerModal'
import {
  useChatController,
  useSaveAnswerController,
} from '@/pages/document/controllers'
import {
  CHAT_STARTERS,
  getCitedPage,
  linkCitations,
} from '@/pages/document/core'

/** Opens cited pages in the Read tab, and other links in a new tab */
const AnswerLink = ({ href, children }: ComponentProps<'a'>) => {
  const { id } = useParams({ from: '/_authenticated/documents/$id' })
  const page = getCitedPage(href)

  return page ? (
    <Link
      to="/documents/$id"
      params={{ id }}
      search={{ tab: 'content', page }}
      aria-label={`Open page ${page}`}
      className="rounded-control bg-primary-soft px-1.5 py-0.5 text-small font-semibold whitespace-nowrap text-primary"
    >
      {children}
    </Link>
  ) : (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}

const ANSWER_COMPONENTS = { a: AnswerLink }

interface ChatMessageProps {
  message: Message
  /** Left out while the answer is still being written */
  onSave?: () => void
}

const ChatMessage = ({ message, onSave }: ChatMessageProps) =>
  message.role === 'user' ? (
    <li className="ml-auto max-w-[85%] rounded-control bg-primary px-4 py-3 wrap-anywhere whitespace-pre-wrap text-white">
      {message.content}
    </li>
  ) : (
    <li className="flex items-start gap-3">
      <Logo variant="mark" className="size-9 shrink-0" />
      <div className="min-w-0">
        <Markdown
          className="rounded-control border border-line bg-white px-4 py-3"
          components={ANSWER_COMPONENTS}
        >
          {linkCitations(message.content)}
        </Markdown>
        {onSave && (
          <Button
            type="link"
            icon={<BookOpen size={18} />}
            className="mt-1 px-0"
            onClick={onSave}
          >
            Save as flashcard
          </Button>
        )}
      </div>
    </li>
  )

const Chat = () => {
  const {
    messages,
    inputRef,
    isSending,
    inputValue,
    pendingAnswer,
    isLoadingChatHistory,
    messagesEndRef,
    handleSend,
    handleScroll,
    handleKeyPress,
    handleInputChange,
    handleStarterClick,
  } = useChatController()
  const saveAnswer = useSaveAnswerController()

  const isEmpty = !isLoadingChatHistory && messages.length === 0

  return (
    <section className="flex h-full flex-col">
      <h2 className="sr-only">Chat</h2>

      <div className="min-h-0 flex-1 overflow-y-auto" onScroll={handleScroll}>
        <div className="mx-auto max-w-3xl p-4 sm:py-8">
          {isLoadingChatHistory && (
            <div className="flex flex-col gap-6" aria-busy="true">
              <SkeletonBlock className="ml-auto h-12 w-1/2" />
              <SkeletonBlock className="h-32 w-4/5" />
            </div>
          )}

          {isEmpty && (
            <div className="pt-6 sm:pt-12">
              <p className="text-section">Ask about this document</p>
              <p className="mt-1 text-muted">
                Start with one of these, or write your own question.
              </p>
              <ul className="mt-6 flex flex-col items-start gap-3">
                {CHAT_STARTERS.map((question) => (
                  <li key={question}>
                    <button
                      type="button"
                      onClick={() => handleStarterClick(question)}
                      className="cursor-pointer rounded-control border border-line bg-white px-4 py-3 text-left hover:border-primary"
                    >
                      {question}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <ul className="flex flex-col gap-6" aria-live="polite">
            {messages.map((message, index) => (
              <ChatMessage
                key={index}
                message={message}
                onSave={() => saveAnswer.openFor(messages, index)}
              />
            ))}
          </ul>
          {isSending && (
            <div className="mt-6">
              {pendingAnswer ? (
                // Outside the live list above, which would read every piece out
                <ul>
                  <ChatMessage
                    message={{ role: 'assistant', content: pendingAnswer }}
                  />
                </ul>
              ) : (
                <ChatLoadingIndicator />
              )}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="shrink-0 border-t border-line bg-white p-4">
        <div className="mx-auto flex max-w-3xl items-end gap-3">
          <Input.TextArea
            ref={inputRef}
            aria-label="Ask about this document"
            placeholder="Ask about this document"
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyPress}
            autoSize={{ minRows: 1, maxRows: 4 }}
            autoFocus
          />
          <Button
            type="primary"
            icon={<Send size={16} />}
            onClick={handleSend}
            disabled={!inputValue.trim() || isSending}
          >
            Send
          </Button>
        </div>
      </div>

      <SaveAnswerModal controller={saveAnswer} />
    </section>
  )
}

export default Chat
