# Edit Flashcards Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let a student add, edit and delete single cards in a flashcard set.

**Architecture:** Three endpoints change one card with a single atomic MongoDB update and return the updated set. The frontend puts that set into the query cache. One dialog and one hook serve the card list and the study screen.

**Tech Stack:** Express 5, Mongoose 9, `node:test`; React 19, TanStack Query 5, antd 6, Tailwind 4, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-25-edit-flashcards-design.md` (frontend repo)

## Global Constraints

- Backend work goes in `ai-learning-assistant-be-embedding`, frontend work in `ai-learning-assistant-fe`, both on `feat/edit-flashcards`. Do not touch `ai-learning-assistant-be`.
- Question 1 to 500 characters, answer 1 to 10,000, after trimming. Difficulty `easy`, `medium` or `hard`, `medium` by default.
- Editing never changes `dueDay`, `interval`, `ease`, `reviewCount`, `lastReviewed`, `isStarred` or `topic`.
- No new dependencies. Interface text is in English.
- Follow `.claude/rules/architecture.md` and `.claude/rules/ui-design.md`. No UI code before the Stitch mockup is approved.
- Ask before pushing, opening a PR or merging. Deploy the backend before the frontend.

## Review Focus

- Saving fails: the dialog stays open and keeps the text (Task 3).
- Save is triggered twice quickly: one card is added (Task 3).
- The dialog opens for a second card: it shows that card, not the previous text (Task 3).
- The card was deleted in another tab: the request returns 404 and the list reloads (Tasks 1 and 3).
- The question or answer is only spaces: it is rejected on both sides (Tasks 1 and 3).

---

### Task 1: Card endpoints (backend)

**Files:**
- Create: `src/utils/cardInput.ts`, `src/utils/cardInput.test.ts`, `src/services/flashcard.service.test.ts`, `src/repositories/flashcard.repository.test.ts`
- Modify: `src/utils/index.ts`, `src/types/flashcard.type.ts`, `src/repositories/flashcard.repository.ts`, `src/services/flashcard.service.ts`, `src/controllers/flashcard.controller.ts`, `src/routes/flashcard.route.ts`

**Interfaces:**
- Produces:
  - `interface CardInput { question: string; answer: string; difficulty?: Difficulty }` in `flashcard.type.ts`
  - `parseCardInput(body: unknown): { card: CardInput } | { error: string }`
  - Repository: `addCard(setId, userId, card)`, `updateCard(setId, cardId, userId, card)`, `deleteCard(setId, cardId, userId)`, each `Promise<FlashcardEntity | null>`
  - Service methods with the same names, taking `userId` first and `body: unknown` last, each `Promise<Response<FlashcardEntity>>`

- [ ] **Step 1: Write failing tests for `parseCardInput`:**
  - `{ question: " Q ", answer: " A ", difficulty: "hard" }` → trimmed card with `hard`
  - no difficulty → the card has no `difficulty` key
  - question missing, a number, or `"  "` → `"Question is required"`; same for `"Answer is required"`
  - 500 and 10,000 characters pass; 501 → `"Question must be 500 characters or fewer"`; 10,001 → `"Answer must be 10,000 characters or fewer"`
  - difficulty `"extreme"` → `"Difficulty must be easy, medium or hard"`; body `undefined` → `"Question is required"`
- [ ] **Step 2: Run `npx tsx --test src/utils/cardInput.test.ts`.** Expected: FAIL, module not found.
- [ ] **Step 3: Implement it.** Run again. Expected: PASS.
- [ ] **Step 4: Write failing repository tests** that mock `Flashcard.collection.findOneAndUpdate` and read its arguments:
  - `addCard`: filter has `_id` and `userId`; `$push.cards` has an `_id`, `dueDay: null`, `ease: 2.5`, `difficulty: "medium"` when none was given
  - `updateCard`: filter also has `cards._id`; the `cards.` keys of `$set` are exactly question, answer and, only if given, difficulty
  - `deleteCard`: filter also has `cards._id`; `$pull.cards._id` is the card
- [ ] **Step 5: Write failing service tests** with the repository mocked: add → 201; update and delete → 200; bad body → 400 and no repository call; malformed set or card id → 404 `"Flashcard not found"` and no repository call; repository returns null → 404.
- [ ] **Step 6: Implement repository, service, controller and the three routes.** Run `npm test` and `npx tsc --noEmit`. Expected: all pass.
- [ ] **Step 7: Commit** `feat(flashcards): add, edit and delete single cards`.

### Task 2: Star a card by its id (backend)

**Files:**
- Modify: `src/repositories/flashcard.repository.ts` (`toggleStarFlashcard`)
- Test: `src/repositories/flashcard.repository.test.ts`

- [ ] **Step 1: Write a failing test:** starring an unstarred card sends one `findOneAndUpdate` whose filter has `cards._id` and whose `$set` has `"cards.$.isStarred": true`. The message is `"Flashcard starred"`. An unknown card returns 404.
- [ ] **Step 2: Run it.** Expected: FAIL, the current code uses `save()`.
- [ ] **Step 3: Implement** by reading the card with the `"cards.$"` projection, as `reviewFlashcard` does, then updating it. Run `npm test`. Expected: PASS.
- [ ] **Step 4: Commit** `fix(flashcards): star a card by its id, not its position`.

### Task 3: Card list and dialog (frontend, after mockup approval)

**Files:**
- Create: in `src/pages/document/`: `core/flashcard-form.ts`, `core/flashcard-form.test.ts`, `components/FlashcardFormModal.tsx`, `components/EditFlashcards.tsx`, `components/edit-flashcards.test.tsx`, `controllers/useFlashcardEditor.ts`, `controllers/useEditFlashcardsController.ts`
- Modify: `src/types/flashcard.ts`, `src/services/flashcards.ts`, `components/FlashcardSetCard.tsx`, `components/FlashCard.tsx`, `controllers/useFlashCardController.ts`, and the index files

**Interfaces:**
- Consumes: the three endpoints from Task 1
- Produces:
  - `interface FlashcardInput { question: string; answer: string; difficulty: Difficulty }` in `src/types/flashcard.ts`
  - `flashcardsService.addCard({ setId, card })`, `updateCard({ setId, cardId, card })`, `deleteCard({ setId, cardId })`, each `Promise<FlashcardSet>`
  - `replaceFlashcardSet(current: FlashcardSetsResponse, updated: FlashcardSet): FlashcardSetsResponse` in `core/flashcard-form.ts`, with `QUESTION_MAX = 500`, `ANSWER_MAX = 10_000` and `getCardFormValues(card?: FlashcardCard): FlashcardInput`
  - `useFlashcardEditor(setId: string)` → `{ isFormOpen, editingCard, isSaving, openAdd, openEdit(card), closeForm, handleSave(input) }`
  - `<FlashcardFormModal open card isSaving onSave onCancel />` and `<EditFlashcards flashcardSet onBack />`

- [ ] **Step 1: Write failing tests for `core/flashcard-form.ts`:** `replaceFlashcardSet` changes only the matching set; `getCardFormValues()` returns empty strings and `medium`; with a card it returns only that card's three fields. Run, see FAIL, implement, see PASS.
- [ ] **Step 2: Write failing view tests** with the service mocked:
  - "Edit cards" on a set opens its list; "All sets" goes back
  - "Add card" with text calls `addCard` once with trimmed values, even when Save is clicked twice, then shows the new card and closes
  - only spaces: shows `Enter a question` and `Enter an answer`, no request
  - "Edit" on card 2 after cancelling card 1 shows card 2's text
  - a rejected save keeps the dialog open with the text and reloads the sets
  - "Delete" asks first, then calls `deleteCard`; deleting the last card shows `No cards in this set` and "Add card"
- [ ] **Step 3: Run `npx vitest run src/pages/document`.** Expected: FAIL.
- [ ] **Step 4: Implement to match the mockup.** On success, cancel running set queries, write the returned set to the cache and invalidate `DASHBOARD`. On error, invalidate `FLASHCARD_SETS`. Icon-only buttons and repeated actions name their card, e.g. `Edit card 2`.
- [ ] **Step 5: Run `npm test`, `npx tsc --noEmit` and `npx eslint <changed files>`.** Expected: clean.
- [ ] **Step 6: Commit** `feat(flashcards): add, edit and delete cards in a set`.

### Task 4: Edit from the study screen (frontend)

**Files:**
- Modify: `components/FlashCardReviews.tsx`, `components/FlashCard.tsx`, `components/flashcard-reviews.test.tsx`, all in `src/pages/document/`

**Interfaces:**
- Consumes: `useFlashcardEditor` and `FlashcardFormModal` from Task 3
- Produces: a new prop `onEdit: () => void` on `FlashCardReviews`

- [ ] **Step 1: Write failing tests:** "Edit card" calls `onEdit` without flipping; after saving on card 2 of 3 the screen shows the new question and still says `2 of 3`; typing a space or `3` in the dialog neither flips nor rates.
- [ ] **Step 2: Run, see FAIL, implement, see PASS.** Render the dialog outside `StudyCard`, because React passes key events from a portal up to its parents.
- [ ] **Step 3: Run all three checks, then commit** `feat(flashcards): edit a card while studying`.

### Task 5: Browser check

- [ ] **Step 1:** Run both apps locally with a throwaway set. At 375, 768 and 1440 px: add, edit, delete, delete the last card, add to the empty set, and edit while studying. Look for sideways scrolling and console errors.
- [ ] **Step 2:** Repeat with only the keyboard. Focus must return to a sensible control after each dialog closes, including after a deleted row disappears.
- [ ] **Step 3:** Confirm an edited card that was already rated keeps its `dueDay`, `interval`, `ease` and `reviewCount`.
- [ ] **Step 4:** Remove the test data, fix what was found with a test first, then review the whole branch.
