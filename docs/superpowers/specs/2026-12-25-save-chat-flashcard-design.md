# Save a chat answer as a flashcard: design

## Why

A good answer in Chat is lost in the history. A student should be able to keep it as a flashcard and review it like any other card, without copying text between tabs.

## Behaviour

- Every finished answer in a document's Chat tab has a "Save as flashcard" button. An answer that is still being written does not.
- The button opens a dialog with the card filled in. After saving, the student stays in Chat, and the focus returns to the button.
- **Question** starts as the student's message before the answer. It is empty when there is none.
- **Text over the limit is kept whole, with the error shown at once.** The limits are 500 characters for the question and 10,000 for the answer. Cutting the text automatically could remove the important part.
- **The answer keeps its Markdown.** The study screen, `/review` and "Edit cards" already show it formatted. Citations such as [p. 12] stay as plain text, because a click on a card flips it.
- The same answer can be saved more than once.

## Interface

```
Save as flashcard
Question   [ What is osmosis?                 ]
Answer                            [Edit answer]
           Osmosis is the movement of water...
Difficulty [ Easy | Medium | Hard ]
Save to    [ 12 flashcards · 25 Dec 2026    v ]
                          [Cancel] [Save card]
```

- **Answer** opens as a formatted preview. "Edit answer" replaces it with the text field, which shows the Markdown source, and moves the focus there. An answer over the limit opens in the text field.
- **Save to** lists this document's sets, newest first, then "New set". The newest set is selected at first, then the last one used while Chat stays open.
- When the document has no sets, "Save to" is hidden and saving creates a set.
- While the sets load, saving is disabled. If they do not load, the dialog says so and offers "Try again", so a failed load never creates an extra set.
- If saving fails, the dialog stays open with the text and the sets load again.
- The dialogs that add and edit cards in the Flashcards tab do not change.

## API

`POST /flashcards` creates a set with its first card. The body is `{ documentId, question, answer, difficulty? }`.

| Case | Result |
| --- | --- |
| Saved | 201 and the new set |
| Bad card | 400, with the same checks as `POST /flashcards/:id/cards` |
| Document id malformed, missing or owned by someone else | 404 |

Set and card are written together, so a failure never leaves an empty set. An existing set uses `POST /flashcards/:id/cards`, which does not change. The backend is deployed before the frontend.

## Approaches

Which set to use:

- **A "Save to" field (chosen).** The student decides, and the data model stays the same. It costs one more field.
- **One "From chat" set for each document.** Nothing to choose, but sets would need a name or type.
- **Always the newest set.** Least work, but cards could land in a practice set by accident.

How to show the answer in the dialog:

- **A preview with "Edit answer" (chosen).** Most students never see Markdown symbols.
- **Only the text field.** Least work, but hard to read.
- **A rich text editor.** Never shows symbols, but needs a new library and conversion both ways.

## Not included

Naming sets, clickable citations on cards, marking answers that were already saved, and saving from summaries or explanations.

## Testing

Tests come first in both repos. Then check in a browser at 375, 768 and 1440 px, and with the keyboard only.
