# Edit flashcards: design

Approved 2026-12-25.

## Why

Generated cards can be wrong, unclear or missing something. Today a student can only delete the whole set. They should be able to add, edit and delete single cards.

## Behaviour

- **Edit keeps the review schedule and the star.** Most edits fix wording, and resetting would lose progress. To start over with new content, delete the card and add another.
- **Deleting the last card keeps the empty set.** It shows "No cards in this set" and an "Add card" button. Deleting a set stays a separate action.
- A new card has no schedule, so it is due at once. It has no topic.
- The question is 1 to 500 characters and the answer 1 to 10,000, after trimming. Difficulty is easy, medium or hard, and medium by default.

## Interface

- Set card in a document's Flashcards tab: "Study" and "Edit cards".
- "Edit cards" opens a list of the set's cards with "All sets" and "Add card". Each row shows question, answer and difficulty, with "Edit" and "Delete".
- One dialog adds and edits: Question, Answer, Difficulty. If saving fails it stays open with the text.
- Deleting a card asks for confirmation.
- The study screen has "Edit card" for the current card. After saving, the student stays on that card.
- `/review` does not change.

## API

| Request | Result |
| --- | --- |
| `POST /flashcards/:id/cards` | 201 and the updated set |
| `PUT /flashcards/:id/cards/:cardId` | 200 and the updated set |
| `DELETE /flashcards/:id/cards/:cardId` | 200 and the updated set |

The body of `POST` and `PUT` is `{ question, answer, difficulty? }`. Bad input returns 400. An id that is malformed, missing or owned by someone else returns 404. The service checks both, because `tryCatch` drops the error type and would answer 500.

Starring reads a set and then saves it by card position, which is unsafe once single cards can be deleted. It becomes an update that finds the card by its id.

## Approaches

- **A separate list of cards (chosen).** Any card can be found at a glance, and an empty set has somewhere to add a card.
- **Buttons only on the study screen.** Less to build, but finding a card means flipping through the set.

## Not included

Editing topics, reordering cards, and creating a set for a document that has none. Saving chat answers as flashcards will reuse the add request and the dialog, and will need that last part.
