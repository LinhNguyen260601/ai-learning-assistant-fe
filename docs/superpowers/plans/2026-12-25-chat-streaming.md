# Streaming chat answers: plan

**Spec:** `docs/superpowers/specs/2026-12-25-chat-streaming-design.md`

Test first in every task. An unhandled rejection stops the backend process, so the stream catches its own errors.

## Backend (branch `feat/chat-streaming`)

- [x] **1. Citations in pieces.** `cleanCitationStream(parts: AsyncIterable<string>, knownPages: number[]): AsyncGenerator<string>` in `src/utils/retrieval.ts`. Joined, the pieces equal `cleanCitations` of the whole text, wherever it is split, and no piece ends inside a citation.
- [x] **2. Gemini in pieces.** `streamChatWithContext(question, chunks, history): AsyncGenerator<string>` in `src/utils/geminiService.ts`, with the prompt and errors of `chatWithContext`.
- [x] **3. Service.** `aiService.chatStream(body, userId)` returns the same failures as `chat`, or `{ success: true, events }`. Saves only after the last piece. `chat` shares its preparation and saving.
- [x] **4. Endpoint.** `POST /ai/chat/stream`. Turns an error into an `error` line and keeps going to the end when the client leaves.

## Frontend (branch `feat/chat-streaming`)

- [x] **5. `apiStream`** in `src/utils/`. Reads JSON lines, also when a line or a Vietnamese letter is split between two pieces. Failed requests show the server's message, as `apiCall` does.
- [x] **6. `aiService.streamMessage`** replaces `sendMessage`. An `error` line, or an end without `done`, is a failure.
- [x] **7. Chat.** Partial answer in the existing answer bubble, outside the live region. Following the text stops when the student scrolls up.
- [x] **8. Check** in a browser against a local backend, at 375, 768 and 1440 px.
