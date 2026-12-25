# Save a Chat Answer as a Flashcard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let a student save an AI answer from a document's Chat tab as a flashcard, in an existing set or a new one.

**Architecture:** A new `POST /flashcards` creates a set together with its first card. In the frontend, one controller holds the dialog's state and picks between that request and the existing `addCard`. The new dialog shares its fields with `FlashcardFormModal`.

**Tech Stack:** Express 5, Mongoose 9, `node:test`; React 19, TanStack Query 5, antd 6, Tailwind 4, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-25-save-chat-flashcard-design.md` (frontend repo)

## Global Constraints

- Backend work goes in `ai-learning-assistant-be-embedding`, frontend work in `ai-learning-assistant-fe`, both on `feat/save-chat-flashcard` from `origin/develop`. Do not touch `ai-learning-assistant-be`.
- Question 1 to 500 characters, answer 1 to 10,000, after trimming. Difficulty `easy`, `medium` or `hard`, `medium` by default.
- Text over a limit is never cut. The answer is saved as Markdown, with citations as plain text.
- The add and edit dialogs in the Flashcards tab do not change.
- No new dependencies. Interface text is in English.
- Follow `.claude/rules/architecture.md` and `.claude/rules/ui-design.md`. No UI code before the Stitch mockup is approved.
- Ask before pushing, opening a PR or merging. Deploy the backend before the frontend.

## Review Focus

- Save is clicked twice quickly: one card, or one new set, is created (Task 4).
- The chosen set was deleted in another tab: the text stays, the sets reload and "Save to" falls back to a set that exists (Task 4).
- The answer is saved from the preview without editing: the full Markdown is sent (Task 4).
- The dialog opens for a second answer: it shows that answer in a preview, not the previous text or the text field (Task 4).
- Another answer is being written while the dialog is open: the dialog and its text stay (Task 4).

---

### Task 1: Create a set with its first card (backend)

**Files:**
- Modify: `src/types/flashcard.type.ts`, `src/repositories/document.repository.ts`, `src/services/flashcard.service.ts`, `src/controllers/flashcard.controller.ts`, `src/routes/flashcard.route.ts`
- Test: `src/services/flashcard.service.test.ts`; create `src/repositories/document.repository.test.ts` if it is missing

**Interfaces:**
- Consumes: `parseCardInput(body)`, `flashcardRepository.createFlashcardSet(payload)`
- Produces:
  - `documentRepository.isOwnedBy(documentId: string, userId: string): Promise<boolean>`, with `DocumentModel.exists`, because `findDocument` loads megabytes of text
  - `flashcardService.createSet(userId: string, body: unknown): Promise<Response<FlashcardEntity>>`
  - `POST /flashcards` → `flashcardController.createSet`
  - `difficulty` becomes optional in the cards of `CreateFlashcardDTO`; the model fills in `medium`

- [ ] **Step 1: Create the branch:** `git switch -c feat/save-chat-flashcard --no-track origin/develop`.
- [ ] **Step 2: Write a failing repository test** that mocks `Document.collection.findOne`: the filter has both `_id` and `userId`; a found document gives `true`, `null` gives `false`.
- [ ] **Step 3: Write failing service tests** with both repositories mocked:
  - `{ documentId, question: " Q ", answer: "A" }` → 201, `"Card added to a new set"`, the created set as `data`; `createFlashcardSet` gets the user, the document id and `cards: [{ question: "Q", answer: "A" }]`
  - blank question → 400 `"Question is required"`, nothing created
  - document id missing, a number, or `"nope"` → 404 `"Document not found"`, no query
  - `isOwnedBy` gives `false` → 404 `"Document not found"`, nothing created
- [ ] **Step 4: Run `npm test`.** Expected: the new tests FAIL, `isOwnedBy` and `createSet` do not exist.
- [ ] **Step 5: Implement** in this order: document id format, card, owner, create. Accept only a string id, because `isValidObjectId` also accepts numbers.
- [ ] **Step 6: Run `npm test` and `npx tsc --noEmit`.** Expected: PASS, no type errors.
- [ ] **Step 7: Commit** `feat(flashcards): create a set with its first card`.

### Task 2: Mockup (Stitch)

- [ ] **Step 1:** Follow `.claude/rules/ui-design.md`: invoke `frontend-design:frontend-design`, read the "Calm teal" spec, then `list_screens`.
- [ ] **Step 2:** Update the Chat screens with "Save as flashcard" under each answer. Add the dialog for phone and desktop: preview, text field with a length error, no sets, sets loading, sets failed.
- [ ] **Step 3:** Tidy the canvas, then give the user the link and screen names. **Stop until the user approves.**

### Task 3: Data and domain (frontend)

**Files:**
- Create: `src/pages/document/core/save-answer.ts`, `src/pages/document/core/save-answer.test.ts`
- Modify: `src/services/flashcards.ts`, `src/pages/document/core/index.ts`, `src/pages/document/controllers/useFlashcardSetCache.ts`

**Interfaces:**
- Consumes: `POST /flashcards` from Task 1
- Produces:
  - `flashcardsService.createSet({ documentId, card }: { documentId: string; card: FlashcardInput }): Promise<FlashcardSet>`, which shows the response message like `addCard`
  - `NEW_SET = 'new'`
  - `getQuestionBefore(messages: Array<Message>, index: number): string`
  - `getDocumentSets(sets: Array<FlashcardSet>, documentId: string): Array<FlashcardSet>`
  - `getSetOptions(sets: Array<FlashcardSet>): Array<{ value: string; label: string }>`
  - `getTargetSetId(sets: Array<FlashcardSet>, chosenId?: string): string`
  - `addFlashcardSet(current: FlashcardSetsResponse, created: FlashcardSet): FlashcardSetsResponse`
  - `useFlashcardSetCache()` also returns `showNewSet(created: FlashcardSet): Promise<void>`

- [ ] **Step 1: Write failing tests for `core/save-answer.ts`:**
  - `getQuestionBefore`: the message just before when its role is `user`; `''` at index 0 or after another assistant message; a 600-character question comes back whole
  - `getDocumentSets`: only that document's sets, newest `createdAt` first
  - `getSetOptions`: `12 flashcards · 25 Dec 2026` and `1 flashcard · …`, then `{ value: 'new', label: 'New set' }` last
  - `getTargetSetId`: the chosen set when it exists; `NEW_SET` when that was chosen; the newest set when nothing was chosen or the chosen one is gone; `NEW_SET` when there are no sets
  - `addFlashcardSet`: the new set is first and `count` grows by 1
- [ ] **Step 2: Run `npx vitest run src/pages/document/core/save-answer.test.ts`.** Expected: FAIL, module not found.
- [ ] **Step 3: Implement the functions and `createSet`.** Run again. Expected: PASS.
- [ ] **Step 4: Add `showNewSet`.** Like `showUpdatedSet`, but with `addFlashcardSet`, and it also invalidates `QUERY_KEY.DOCUMENTS`, because the documents list counts sets. Task 4 tests it through the view.
- [ ] **Step 5: Run `npx tsc --noEmit`, then commit** `feat(flashcards): prepare saving a card to a new set`.

### Task 4: Button and dialog (frontend, after mockup approval)

**Files:**
- Create: in `src/pages/document/`: `components/FlashcardFields.tsx`, `components/SaveAnswerModal.tsx`, `components/save-answer.test.tsx`, `controllers/useSaveAnswerController.ts`
- Modify: `components/FlashcardFormModal.tsx`, `components/Chat.tsx`, `controllers/index.ts`

**Interfaces:**
- Consumes: everything from Task 3, `flashcardsService.addCard`, `trimCard`, `getCardFormValues`
- Produces:
  - `QuestionField`, `AnswerField` (both take a `ref` to the text area) and `DifficultyField`, moved out of `FlashcardFormModal`
  - `useSaveAnswerController(documentId: string)` → `{ isOpen, initialCard, openFor(card: FlashcardInput), close, handleSave(card: FlashcardInput), isSaving, setOptions, targetSetId, chooseSet(id: string), hasSets, isLoadingSets, isSetsError, retrySets }`
  - `<SaveAnswerModal />`, whose props are those values

Decisions:
- `Chat` holds one dialog outside the message list, so new messages cannot close it.
- The sets query uses `QUERY_KEY.FLASHCARD_SETS` and runs only while the dialog is open. Use `isLoadingError`, so a failed refetch keeps the loaded sets.
- `openFor` sets the choice back to the last set that was saved to. After creating a set, that is the new set.
- Guard saving with a ref, as `useFlashcardEditor` does.
- The answer stays registered in the form while the preview shows, so submitting always includes it.
- Like the other dialog: `destroyOnHidden`, no closing by a click beside it, focus on Question when it opens.

- [ ] **Step 1: Move the three fields into `FlashcardFields.tsx`.** Run `npx vitest run src/pages/document`. Expected: PASS, nothing changed for the user.
- [ ] **Step 2: Write failing view tests** that render `Chat` with the services mocked:
  - every saved answer has "Save as flashcard"; a question, and an answer still being written, do not
  - the dialog shows the question in its field and the answer formatted (`**water**` is a `strong` element); `[p. 12]` is text, not a link
  - saving without editing calls `addCard` once with the newest set, the original Markdown and `medium`, even after two clicks; the dialog closes and the focus is on the same "Save as flashcard" button
  - "Edit answer" shows the Markdown in a focused text area; the edited text is what gets saved
  - a 501-character question is shown whole, with "Use 500 characters or fewer" at once; an answer of 10,001 characters opens in the text area with its error at once; neither is saved
  - no message before the answer: Question is empty and shows no error until saving
  - "New set" calls `createSet` with `documentId: 'd1'`, once after two clicks; the documents list is invalidated; opening again has the new set selected
  - no sets for this document, but one for another: "Save to" is hidden and saving calls `createSet`
  - sets still loading: "Save card" is disabled
  - sets failed: "Your flashcard sets did not load" and "Try again"; "Save card" is disabled until a retry works
  - `addCard` fails and the reloaded sets no longer have the chosen one: the dialog keeps the edited text and "Save to" shows the newest remaining set
  - open a second answer after editing the first: it shows the second answer as a preview
  - a new answer arrives while the dialog is open: the dialog keeps its edited text
- [ ] **Step 3: Run `npx vitest run src/pages/document/components/save-answer.test.tsx`.** Expected: FAIL, there is no "Save as flashcard" button.
- [ ] **Step 4: Implement the controller, the dialog and the button.** Run again. Expected: PASS.
- [ ] **Step 5: Run `npm test`, `npx tsc --noEmit` and `npx eslint <changed files>`.** Expected: all clean.
- [ ] **Step 6: Commit** `feat(chat): save an answer as a flashcard`.

### Task 5: Check it for real, then hand over

- [ ] **Step 1: Run both apps locally** and open a document with a chat. Ask the user before writing test data if the backend's database is the production one.
- [ ] **Step 2: Check at 375, 768 and 1440 px:** the button, preview, text field, long answer, both errors, "New set", and a document without sets. Nothing overflows, and the dialog's buttons stay reachable.
- [ ] **Step 3: Check with the keyboard only:** reach the button, open, "Edit answer", choose a set, save; Escape closes; the focus returns to the button.
- [ ] **Step 4: Check the saved card** on the study screen, in "Edit cards" and in `/review`: the answer is formatted.
- [ ] **Step 5: Delete the test cards and sets.** Fix what was found, test first, and commit.
- [ ] **Step 6: Report the results and ask** before pushing and opening the PRs. Merge and deploy the backend first, confirm `POST /flashcards` works in production, then the frontend.
