# Streaming chat answers: design

Approach approved 2026-12-25. Changes the backend and the frontend.

## Why

The backend waits for the whole answer, cleans its page citations, saves it and only then replies. With a long answer the student looks at three dots for several seconds.

## Goals

- Show the answer while it is being written.
- Keep what works today: citations only to pages the model saw, a failed question goes back to the input, and an answer is saved even when the student leaves.

Not included: a stop button, streaming of summaries and explanations, a typing animation. Gemini sends text in pieces, so words appear a few at a time.

## Behaviour

| Situation | What happens |
| --- | --- |
| No text yet | The three dots, as today |
| Text arrives | It replaces the dots and grows |
| A citation is half written | It is held back until it is complete and checked |
| The answer fails halfway | The partial text goes away, an error shows, and the question returns to the input. Nothing is saved |
| The connection ends early | Same as a failure |
| The student leaves the page | The server finishes and saves the answer |
| The student scrolls up | The page stops following the text until they return to the bottom or send a question |
| Screen reader | Hears "Writing an answer", then the whole answer once |

## API

`POST /api/ai/chat/stream` takes the same body as `/api/ai/chat`.

- Problems found before writing starts (missing input, document not ready, signed out) are normal JSON errors with their status code.
- After that the status is 200 and the body is one JSON object on each line (`application/x-ndjson`):
  - `{"type":"text","text":"..."}`: the next piece
  - `{"type":"done","data":{...}}`: saved; `data` is what `/api/ai/chat` returns
  - `{"type":"error","message":"..."}`: failed; nothing was saved

`/api/ai/chat` stays, so the backend can be deployed first and pages that are already open keep working.

## Approaches

1. **New endpoint that sends lines of JSON (chosen).** No new library. The request goes through the existing axios instance with its `fetch` adapter, so signing in again after an expired token keeps working.
2. **Vercel AI SDK.** Brings its own chat state and a library in both repos, and replaces a chat that works.
3. **Animate the finished answer.** Little code, but the wait stays.
