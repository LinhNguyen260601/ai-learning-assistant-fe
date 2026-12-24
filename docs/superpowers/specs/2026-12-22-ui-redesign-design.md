# UI redesign: Calm teal

Status: approved 2026-12-22

## Why

The app looks like default antd with a blue primary colour. Nothing about it is recognisable. The goal is a new look that belongs to this product, is pleasant to study in, and is easy to use.

## Goals

- One visual identity taken from the robot logo, applied to every page.
- One source of colours, type and sizes, shared by Tailwind and antd.
- No fights between Tailwind and antd: a Tailwind class on an antd component works without `!`.
- Usable on a phone, by keyboard and by touch.

## Non-goals

- No new features, backend changes or API changes.
- No dark mode.
- No replacement of antd.

## What would make this a failure

- It still reads as antd with a different primary colour.
- Outlines and colour everywhere, so nothing stands out.
- A study flow that works today stops working.

## Approaches considered

| Approach | Trade-off |
| --- | --- |
| A. Robot | Closest to the logo. Playful, so it needs restraint. |
| B. Highlighter | Colour helps people find their way. Little connection to the logo. |
| Mix of A and B | One colour per study tool. Mocked up on every page, then dropped: teal, pink and yellow at equal strength fought each other. |
| Deep green | Dark green panels with one apricot button. Bolder, heavier. |
| **Calm teal (chosen)** | A's type and robot, one teal family, no outlines. Quiet, so the robot and the resume panel carry the character. |

For the build, antd stays for forms, modals, tabs, uploads and menus, restyled through its theme. Replacing it was rejected: much more work and risk for no visible gain.

## Visual system

### Colours

One colour family plus neutrals.

| Name | Value | Use |
| --- | --- | --- |
| Ink | `#1F2A2A` | Text |
| Muted ink | `#56605E` | Secondary text |
| Deep teal | `#0F6B62` | Primary buttons, links, icons, selected outline, focus ring |
| Pale teal | `#D8EDE9` | Resume panel, active menu item and tab, icon tiles, selected answer, flashcard answer side |
| Page | `#F6F8F8` | Page background |
| White | `#FFFFFF` | Sidebar, cards, inputs |
| Silver | `#CBD0D2` | Card and input borders, dividers |
| Red | `#B3261E` | Errors, delete, incorrect answers |

The logo's own teal (`#41AC9F`) appears only inside the small logo.

Measured contrast, all above the 4.5 minimum:

| Pair | Ratio |
| --- | --- |
| Ink on page | 13.85 |
| Ink on pale teal | 12.10 |
| White on deep teal | 6.36 |
| Deep teal on white | 6.36 |
| Deep teal on pale teal | 5.22 |
| Deep teal on page | 5.97 |
| Muted ink on page | 6.10 |
| Muted ink on pale teal | 5.33 |
| Red on white | 6.54 |

Documents, flashcards and quizzes share the same colours. An icon and a word tell them apart.

### Type

Lexend for everything, bundled with the app rather than loaded from Google. It covers Vietnamese. Sentence case throughout, with no all-caps labels.

| Level | Size / line height | Weight |
| --- | --- | --- |
| Page title | 32 / 40 (26 / 34 on phones) | 700 |
| Section title | 22 / 30 | 700 |
| Item title | 17 / 26 | 600 |
| Body | 15 / 24 | 400 |
| Small | 13 / 20 | 400 |

### Shape

- No dark outlines. Cards and inputs have a 1px silver border. A 2px deep teal outline marks only the selected answer and keyboard focus.
- Corners: 20px on the resume panel and flashcard, 8px on controls and list items.
- No shadows and no gradients. Overlays such as menus and modals use a silver border.
- Motion only answers an action: flashcard flip, panel opening, button press. All of it is off when the user prefers reduced motion.

### Robot

- Always the project's own logo drawing (`src/assets/logo-mark.svg`), never a generated picture.
- The large robot sits straight on the pale teal panel, touching the bottom edge. No box, frame, circle or second shade of green behind it, so it uses the logo drawing without its background circle.
- The small logo keeps its teal circle.
- Used on sign in, register, the dashboard panel, error and not found, and as the small logo in the sidebar and chat.

## Making Tailwind and antd work together

1. Declare the layer order in `src/styles.css`, before the Tailwind import: `@layer theme, base, antd, components, utilities;`
2. Wrap `ConfigProvider` in `StyleProvider` with `layer`, so antd's styles go into the `antd` layer. This is antd's documented setup. `@ant-design/cssinjs` becomes a direct dependency at the 2.x version antd already uses.
3. Define colours, radii and font once as CSS variables in Tailwind's `@theme`. A small typed file holds the values antd needs, because antd calculates hover shades from real colour values. A test checks that the two match.
4. Route the static `message.*` calls through the same theme with `ConfigProvider.config({ holderRender })`. Otherwise pop-up messages keep the old look and sit outside the layer.
5. Remove the `!` overrides and the `.ant-*` CSS hacks as each page is restyled. Tailwind handles layout and spacing; the antd theme handles how antd components look.

## Pages

Mockups: https://stitch.withgoogle.com/projects/15354996354063173350 (the screens numbered 01 to 16). Where a mockup and this document differ, this document wins.

### Frame

- Desktop: 232px sidebar with the robot and the four existing items, collapsible to icons. Phone: a menu button opens it as a drawer.
- The top bar keeps the menu button and the account menu.
- **Remove the notification bell.** It does nothing when clicked and always shows a red dot.

### Dashboard

- The page header holds "Upload document", which opens the existing upload dialog.
- A pale teal panel reads "Pick up where you left off" with the most recently opened document, "Continue studying", and links to its flashcards and quizzes. The robot sits at the panel's right side.
- With no documents, the panel becomes "Upload your first document".
- One plain row of counts for documents, flashcards and quizzes, each with its icon.
- Recent activity becomes a simple list, newest first. Today all documents are listed before all quizzes, whatever their dates.

### Documents

- Cards show the document's cover, title, size, upload time, flashcard count and quiz count.
- The cover is the PDF's first page, 88 by 116px, cropped from the top, with a silver border. Without a picture, or when it does not load, a pale teal tile of the same size shows the document icon.
- Delete moves into an always-visible "More" menu, so it works by touch and keyboard. The confirmation stays.
- The empty state includes an upload button.

### Document page

- One compact header row: back button, title, then tabs. Tabs scroll sideways on phones.
- Tab names: Read, Chat, Summarize and explain, Flashcards, Quizzes. The `tab` values in the URL do not change, so existing links still work.
- The active tab is pale teal with deep teal text, the same on every tab.
- The PDF fills the remaining height using layout rather than fixed pixel calculations.
- Chat: user messages are deep teal and replies sit on white. The empty chat offers three starter questions that fill the input.
- Fix the hook called after early returns in `document-details.tsx`.

### Flashcards

- The study card is large: white question side, pale teal answer side, existing flip.
- Keyboard: Space flips, left and right arrows move between cards.
- Only the visible side's controls can receive focus.
- Set cards show card count and progress, with one clear action.

### Quizzes

- Answers are full-width rows. The selected row gets a pale teal fill and a 2px deep teal outline.
- Question numbers wrap on small screens.
- Results lead with the score in plain large type, replacing the animated rainbow text. Correct and incorrect answers use an icon, a word and a colour.

### Sign in and register

- Two halves on desktop: a pale teal side with the large robot, and the form on white. On phones the robot sits above the form.

### Profile, error and not found

- Profile keeps both forms with the new styling, at a readable width.
- Error and not-found pages use the robot and say what to do next.

### Loading states

- Skeletons match the new layouts so content does not jump.

## Speed and accessibility

- Lexend: only the Latin and Vietnamese subsets and the weights in use, as woff2, with `font-display: swap` and a fallback font of similar width.
- The large robot stays a small SVG with a set size.
- Keep the existing labels on quiz answers and progress bars, the heading order, and the separate loading chunks in `vite.config.ts`.

## Copy

Buttons name the action and keep that name throughout: "Upload document", "Generate flashcards", "Start quiz", "View results". Empty screens say what to do next.

## Build order

1. Tokens, layers, antd theme, font and frame
2. Dashboard and documents
3. Document page and chat
4. Flashcards and quizzes
5. Sign in, register, profile, error and not found
6. Remove leftover overrides and do a full check

The app works after every step.

## Checks

- Type check and production build pass.
- Automated tests: the token match, a Tailwind class overriding an antd style without `!`, newest-first activity order, and flashcard keyboard control.
- Every page viewed in a browser at 375, 768 and 1440 wide.
- Keyboard-only pass through upload, flashcards and a quiz.

## Left to the builder

- Exact spacing and icon choices, within the rules above.
- The existing logo files and `Logo` component are kept and built on.
