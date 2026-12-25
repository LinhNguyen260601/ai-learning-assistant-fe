# Document Processing Status Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show whether a PDF is processing, ready or failed, update it automatically, and let the student retry.

**Architecture:** The backend records when each processing run started and why it failed, and reports stuck runs as failed. A retry claims the document with one atomic update, then reads the stored PDF again. The frontend polls while a document is processing and derives all wording from one function in `core/`.

**Tech Stack:** Express 5, Mongoose 9, `node:test`; React 19, TanStack Query 5, antd 6, Tailwind 4, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-25-document-status-design.md` (frontend repo)

## Global Constraints

- Backend work goes in `ai-learning-assistant-be-embedding`, frontend work in `ai-learning-assistant-fe`. In each, create `feat/document-status` from `origin/develop`.
- Poll every 3 seconds (`3000`). A run is stuck after 10 minutes (`10 * 60 * 1000`).
- `failureReason` is `"unreadable"` or `"no_text"`. Missing means `"unreadable"`.
- No new dependencies. Interface text is in English.
- Follow `.claude/rules/architecture.md` and `.claude/rules/ui-design.md` in the frontend.
- Deploy the backend before the frontend.

## Review Focus

- Retry clicked twice, or in two browser tabs: only one run starts (Task 2).
- An old run finishes after a retry began: its result is ignored (Tasks 1 and 2).
- A document stuck before this change has no start time: its upload date is used, so it can be retried (Task 1).
- The stored PDF cannot be downloaded: the document returns to failed and does not stay processing (Task 2).
- A status check fails while polling: the page keeps showing the document (Task 5).

---

### Task 1: Record and report the processing state (backend)

**Files:**
- Create: `src/utils/documentStatus.ts`
- Modify: `src/models/Document.model.ts`, `src/types/document.type.ts`, `src/utils/index.ts`, `src/repositories/document.repository.ts`, `src/services/document.service.ts`
- Test: `src/utils/documentStatus.test.ts`, `src/services/document.service.test.ts`

**Interfaces:**
- Produces:
  - `enum FailureReason { UNREADABLE = "unreadable", NO_TEXT = "no_text" }` in `document.type.ts`
  - Document fields `processingStartedAt?: Date` and `failureReason?: FailureReason`
  - `STUCK_AFTER_MS = 10 * 60 * 1000`
  - `withCurrentStatus<T extends StatusFields>(document: T, now?: Date): T`, where `StatusFields` holds `status`, `processingStartedAt`, `uploadDate` and `failureReason`
  - `documentRepository.finishProcessing(documentId: string, startedAt: Date, payload: Partial<DocumentEntity>): Promise<void>`
  - `processPDF(documentId: string, startedAt: Date, loadFile: () => Promise<Buffer>): Promise<void>`, a private method that never throws

- [ ] **Step 1: Write failing tests for `withCurrentStatus`**, with `now` fixed at `2026-12-25T10:00:00Z`:
  - processing, started 09:51 → unchanged
  - processing, started 09:49 → `failed` and `unreadable`
  - processing, no start time, uploaded 09:00 → `failed` and `unreadable`
  - ready, started 09:00 → unchanged
  - failed with `no_text` → unchanged

- [ ] **Step 2: Run `npx tsx --test src/utils/documentStatus.test.ts`.** Expected: FAIL, module not found.

- [ ] **Step 3: Add the enum, the two schema fields and `withCurrentStatus`.** It returns a copy and never writes to the database. Export it from `src/utils/index.ts`.

- [ ] **Step 4: Run the same command.** Expected: PASS.

- [ ] **Step 5: Write failing tests for uploads in `document.service.test.ts`.** Set `process.env.GEMINI_API_KEY = "test"` before a dynamic import, as `documentIndex.service.test.ts` does. Mock `documentStorageService.store`, `documentIndexService.index` and the repository methods. Upload small real PDFs built as buffers in the test:
  - a PDF with text → `finishProcessing` receives `status: "ready"` and the same `startedAt` that `createDocument` received
  - a PDF with one blank page → `status: "failed"`, `failureReason: "no_text"`, and `index` is not called
  - `Buffer.from("not a pdf")` → `status: "failed"`, `failureReason: "unreadable"`
  - `getDocuments` with a processing document that started 11 minutes ago → returned as `failed`

- [ ] **Step 6: Run `npx tsx --test src/services/document.service.test.ts`.** Expected: FAIL.

- [ ] **Step 7: Implement.**
  - `uploadDocument` saves `processingStartedAt` and passes it to `processPDF`.
  - "No text" means `splitPages(text).length === 0`, because the raw text of a blank page still holds page markers.
  - `finishProcessing` updates with the filter `{ _id: documentId, processingStartedAt: startedAt }`, so an older run matches nothing.
  - `getDocuments` and `getDocument` pass plain objects through `withCurrentStatus`.

- [ ] **Step 8: Run `npm test`.** Expected: all PASS.

- [ ] **Step 9: Commit** as `feat(documents): record why reading a PDF failed and spot stuck ones`.

### Task 2: Retry endpoint (backend)

**Files:**
- Modify: `src/repositories/document.repository.ts`, `src/services/document.service.ts`, `src/controllers/document.controller.ts`, `src/routes/document.route.ts`
- Test: `src/repositories/document.repository.test.ts`, `src/services/document.service.test.ts`

**Interfaces:**
- Consumes: `processPDF`, `FailureReason` and `STUCK_AFTER_MS` from Task 1
- Produces:
  - `documentRepository.claimForRetry(documentId: string, userId: string, now: Date): Promise<{ filePath: string } | null>`
  - `documentService.retryDocument(id: string, userId: string)`
  - `POST /api/documents/:id/retry`

- [ ] **Step 1: Write a failing repository test.** Mock `findOneAndUpdate` on the model. Assert that `claimForRetry` makes exactly one call, whose filter has the document id, the user id and an `$or` with these three cases:
  - `status: "failed"` and `failureReason: { $ne: "no_text" }`
  - `status: "processing"` and `processingStartedAt` earlier than `now - STUCK_AFTER_MS`
  - `status: "processing"`, `processingStartedAt: null` and `uploadDate` earlier than the same time

  Assert that the update sets `status: "processing"` and `processingStartedAt: now`, and unsets `failureReason`.

- [ ] **Step 2: Write failing service tests:**
  - claim returns null → 404 "Document not found or cannot be processed again", and `fetch` is not called
  - claim succeeds and `fetch` returns a PDF with text → 200 "Processing the document again", then `finishProcessing` receives `ready`
  - `fetch` returns 404 → `finishProcessing` receives `failed` and `unreadable`
  - `fetch` rejects → the same result, with no unhandled rejection

- [ ] **Step 3: Run `npm test`.** Expected: the new tests FAIL.

- [ ] **Step 4: Implement.** The claim must be a single `findOneAndUpdate`; reading first and updating afterwards would let two clicks start two runs. Select only `filePath`. The endpoint answers before processing ends. The download uses `AbortSignal.timeout(60_000)` and treats a response that is not `ok` as an error. The route sits behind the existing `protectedRoute`.

- [ ] **Step 5: Run `npm test` and `npm run build`.** Expected: all PASS, and the build succeeds.

- [ ] **Step 6: Commit** as `feat(documents): read a stored PDF again on request`.

### Task 3: Design the states in Stitch

**Files:** none in the repo.

- [ ] **Step 1:** Follow steps 1 to 5 of `.claude/rules/ui-design.md`. Update the documents list with one card for each state in the spec, and the document page with a locked tab for processing, unreadable and no text. Cover phone and desktop.
- [ ] **Step 2:** Give the user the project link and screen names, and wait for their approval before Task 4.

### Task 4: Status on the document card, with retry (frontend)

**Files:**
- Create: `src/pages/document/components/DocumentStatusLine.tsx`, `src/pages/document/controllers/useRetryDocumentController.ts`
- Modify: `src/types/document.ts`, `src/services/documents.ts`, `src/pages/document/core/helpers.ts`, `src/pages/document/core/types.ts`, `src/pages/document/components/DocumentCard.tsx`, `src/pages/document/index.tsx`, both `index.ts` files for components and controllers
- Test: `src/pages/document/core/helpers.test.ts`, `src/pages/document/documents.test.tsx`

**Interfaces:**
- Consumes: `POST /documents/:id/retry` and `failureReason` from the API
- Produces:
  - `failureReason?: 'unreadable' | 'no_text'` on `Document`
  - `interface StatusNotice { label: string; title: string; description: string; isProcessing: boolean; canRetry: boolean }`
  - `getStatusNotice(document: Document): StatusNotice | null`, null when ready
  - `getStatusPollInterval(documents: Array<Document>): 3000 | false`
  - `documentsService.retryDocument(documentId: string): Promise<void>`
  - `useRetryDocumentController(documentId: string): { isRetrying: boolean; handleRetry: () => void }`

Exact copy:

| State | `label` | `title` | `description` |
| --- | --- | --- | --- |
| processing | Processing | Still reading this PDF | You can read it now. Chat, summaries, flashcards and quizzes open when it is done. |
| unreadable | Could not read this PDF | This PDF could not be read | Try again. If it keeps failing, upload the file again. |
| no text | No readable text | This PDF has no readable text | It may be a scan. You can still read it here, but the AI cannot use it. |

- [ ] **Step 1: Write failing tests for the two helpers.** Check all four states against the table, `canRetry` true only for unreadable, and a failed document without `failureReason` treated as unreadable. Polling: `[ready, processing]` → `3000`; `[ready, failed]` and `[]` → `false`.

- [ ] **Step 2: Write failing tests in `documents.test.tsx`:**
  - a processing card shows "Processing" and has no "Try again" button
  - an unreadable card's "Try again" button calls `retryDocument` with `d1`, then the list is fetched again
  - a no-text card shows "No readable text" and has no "Try again" button
  - `getDocuments` returns processing, then ready: "Processing" disappears without any action (`waitFor` with a 5000 ms timeout)

- [ ] **Step 3: Run `npx vitest run src/pages/document`.** Expected: the new tests FAIL.

- [ ] **Step 4: Implement.** `refetchInterval` reads `query.state.data`. The retry mutation invalidates `DOCUMENTS` and `DOCUMENT` when it settles, so a retry refused by the server also refreshes the card. The status text uses `role="status"`. The retry button needs `relative z-10`, because the card's link covers the whole card.

- [ ] **Step 5: Run the same command.** Expected: PASS.

- [ ] **Step 6: Commit** as `feat(documents): show processing and failed PDFs on their cards`.

### Task 5: Locked tabs on the document page (frontend)

**Files:**
- Create: `src/pages/document/components/DocumentNotReady.tsx`
- Modify: `src/pages/document/document-details.tsx`, `src/pages/document/components/index.ts`
- Test: `src/pages/document/document-details.test.tsx`

**Interfaces:**
- Consumes: `getStatusNotice`, `getStatusPollInterval` and `useRetryDocumentController` from Task 4
- Produces: `DocumentNotReady({ documentId, notice }: { documentId: string; notice: StatusNotice })`, built on `StateMessage`

- [ ] **Step 1: Write failing tests:**
  - processing, opened at `?tab=chat` → heading "Still reading this PDF", and no chat input
  - processing, opened at the Read tab → the PDF is shown
  - unreadable, opened at `?tab=quiz` → "Try again" calls `retryDocument` with `d1`
  - no text, opened at `?tab=flashcards` → the no-text heading and no "Try again" button
  - processing, then ready, at `?tab=chat` → the chat input appears without any action
  - processing, then a rejected request → the document title stays on the page

- [ ] **Step 2: Run `npx vitest run src/pages/document/document-details.test.tsx`.** Expected: the new tests FAIL.

- [ ] **Step 3: Implement.** When there is a notice, every tab except `content` renders `DocumentNotReady`. Make that choice once in `getTabs`, not in each tab's component.

- [ ] **Step 4: Run `npm test`, `npx tsc --noEmit` and `npx eslint <changed files>`.** Expected: all pass.

- [ ] **Step 5: Check in a browser** at 375, 768 and 1440 px and by keyboard, with the backend running locally: upload a normal PDF, a scan and a damaged PDF, then retry the damaged one.

- [ ] **Step 6: Commit** as `feat(documents): explain why study tools are not ready yet`.
