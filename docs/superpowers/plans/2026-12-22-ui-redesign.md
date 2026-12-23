# UI Redesign (Calm Teal) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give every page the approved Calm teal look, with Tailwind and antd sharing one set of design values and no longer overriding each other.

**Architecture:** Design values live in Tailwind's `@theme`; a small typed copy feeds antd's theme, and a test keeps the two equal. antd's styles go into an `antd` CSS layer that sits below Tailwind's utilities. Pages are then restyled one group at a time, keeping their existing controllers and services.

**Tech Stack:** React 19 with React Compiler, antd 6.0.1, `@ant-design/cssinjs` 2.x, Tailwind 4, TanStack Router and Query, Vite 7, Vitest 3 with Testing Library and jsdom.

**Spec:** `docs/superpowers/specs/2026-12-22-ui-redesign-design.md`. Mockups: https://stitch.withgoogle.com/projects/15354996354063173350 (screens 01 to 16). Where they differ, the spec wins.

## Global Constraints

- Branch `feat/ui-redesign`, created from `origin/develop` (PR #19 is merged there). Do not push or open a pull request without being asked.
- Colours: ink `#1F2A2A`, muted `#56605E`, primary `#0F6B62`, primary-soft `#D8EDE9`, page `#F6F8F8`, white `#FFFFFF`, line `#CBD0D2`, danger `#B3261E`. The logo teal `#41AC9F` appears only inside the small logo.
- Type: Lexend. Page title 32/40 700 (26/34 on phones), section 22/30 700, item 17/26 600, body 15/24 400, small 13/20 400. Sentence case, no all-caps.
- Corners: 20px on the resume panel and flashcard, 8px elsewhere. Borders 1px line colour. A 2px primary outline only on the selected answer and keyboard focus. No shadows, no gradients.
- Large robot: no circle, box or frame behind it, touching the panel's bottom edge.
- No `!` Tailwind overrides and no `.ant-*` selectors in restyled files.
- No new features, API changes, dark mode or replacement of antd. URL `tab` values stay `content`, `chat`, `ai-actions`, `flashcards`, `quiz`.
- Keep the route files, `codeSplittingOptions` in `vite.config.ts`, existing aria-labels, and one `h1` per page with headings in order.
- Bun is at `~/.bun/bin/bun`. Every task ends with `bunx vitest run`, `bunx tsc --noEmit` and `bunx eslint src` passing. If ESLint already fails on `develop`, record that first and add no new errors.
- Commit messages end with `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.

## Review Focus

1. **Old data after a change.** The dashboard never refetches once loaded, so it could offer a deleted document or miss the one just opened. It should be current each time it is shown (Task 3).
2. **Slow or failed dashboard request.** A returning user must not see "Upload your first document" while data loads or after an error (Task 3).
3. **Keys going to the wrong place.** Space on the star button currently flips the card instead of starring it, and arrow keys typed in Chat must not move flashcards, because hidden tabs stay mounted (Task 7).
4. **Menu clicks leaking to the card.** React passes clicks inside a popup menu up to the parent card, so Delete could also open the flashcard set (Task 4, Task 7).
5. **Typing Vietnamese in chat.** Enter that confirms a word being composed must not send the message (Task 6).

## File map

| File | Responsibility |
| --- | --- |
| `src/styles.css` | Layer order, `@theme` values, fonts, focus ring, reduced motion |
| `src/integrations/antd/tokens.ts`, `theme.ts` | Typed values and antd's `ThemeConfig` |
| `src/components/Robot`, `LinkButton`, `MoreMenu`, `StateMessage` | Shared pieces, exported from `src/components/index.ts` |
| `src/layouts/main-layout/*` | Frame |
| `src/test/setup.ts`, `src/test/render.tsx` | Test environment and router/query wrapper |
| `src/pages/**` | Pages, restyled in place. Tests sit beside the file they cover as `*.test.ts(x)` |

---

### Task 1: Foundation

**Files:**
- Create: `src/integrations/antd/tokens.ts`, `src/integrations/antd/theme.ts`, `src/test/setup.ts`, `src/test/render.tsx`
- Modify: `package.json`, `bun.lock`, `vite.config.ts`, `src/styles.css`, `src/integrations/antd/root-provider.tsx`, `src/utils/cn.ts`, `src/components/RequiredMark/index.tsx`, `index.html`
- Test: `src/integrations/antd/theme.test.tsx`, `src/utils/cn.test.ts`

**Interfaces:**
- Produces: `tokens` (`{ ink, muted, primary, primarySoft, page, white, line, danger: string; radiusPanel: 20; radiusControl: 8; fontSize: 15 }`); `theme: ThemeConfig`; `AntdConfigProvider` (unchanged signature); `renderWithProviders(ui: ReactElement, options?: { path?: string; initialEntry?: string; queryClient?: QueryClient }): RenderResult & { queryClient: QueryClient; router: AnyRouter }`.
- Produces Tailwind classes: `text-ink`, `text-muted`, `bg-primary`, `bg-primary-soft`, `bg-page`, `border-line`, `text-danger`, `rounded-panel`, `rounded-control`, `text-page-title`, `text-section`, `text-item`, `text-body`, `text-small`.

- [ ] **Step 1: Create the branch and install**

```bash
git fetch origin && git switch -c feat/ui-redesign origin/develop
~/.bun/bin/bun add @ant-design/cssinjs@^2.0.1 @fontsource-variable/lexend@^5
git add docs package.json bun.lock && git commit -m "chore: add redesign docs and dependencies"
```

- [ ] **Step 2: Set up tests**

In `vite.config.ts` import `defineConfig` from `vitest/config` and add `test: { environment: 'jsdom', setupFiles: './src/test/setup.ts' }`. `setup.ts` calls `cleanup` after each test and stubs `matchMedia`, `ResizeObserver` and `Element.prototype.scrollIntoView`. `renderWithProviders` uses a memory-history router containing a route at `path` plus a catch-all (a `path` starting with `/_authenticated` is nested under a pathless `_authenticated` layout route, because `useParams({ from })` and `useSearch({ from })` need the real route id), a `QueryClient` with `retry: false`, and `AntdConfigProvider`; it awaits nothing, so tests use `findBy*`.

- [ ] **Step 3: Write the failing tests**

```tsx
// theme.test.tsx
const css = readFileSync('src/styles.css', 'utf8')
const cssVar = (name: string) =>
  css.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1].trim().toLowerCase()

it.each([
  ['color-ink', tokens.ink], ['color-muted', tokens.muted],
  ['color-primary', tokens.primary], ['color-primary-soft', tokens.primarySoft],
  ['color-page', tokens.page], ['color-line', tokens.line],
  ['color-danger', tokens.danger],
  ['radius-panel', `${tokens.radiusPanel}px`],
  ['radius-control', `${tokens.radiusControl}px`],
])('CSS --%s matches the antd token', (name, value) => {
  expect(cssVar(name)).toBe(value.toLowerCase())
})

it('puts antd below Tailwind utilities', () => {
  const order = css.indexOf('@layer theme, base, antd, components, utilities;')
  expect(order).toBeGreaterThanOrEqual(0)
  expect(order).toBeLessThan(css.indexOf("@import 'tailwindcss'"))
})

const layeredStyle = (selector: string) =>
  [...document.querySelectorAll('style')].some(
    (s) => s.textContent?.includes(selector) && s.textContent.includes('@layer antd'),
  )

it('writes component styles into the antd layer', () => {
  render(<AntdConfigProvider><Button>Go</Button></AntdConfigProvider>)
  expect(layeredStyle('.ant-btn')).toBe(true)
})

it('writes static message styles into the antd layer', async () => {
  message.success('Saved')
  await screen.findByText('Saved')
  expect(layeredStyle('.ant-message')).toBe(true)
})
```

```ts
// cn.test.ts: without configuration tailwind-merge treats both as colours and drops one
expect(cn('text-item text-ink')).toBe('text-item text-ink')
expect(cn('text-item', 'text-small')).toBe('text-small')
expect(cn('rounded-control', 'rounded-panel')).toBe('rounded-panel')
```

- [ ] **Step 4: Run** `~/.bun/bin/bunx vitest run`. Expected: FAIL (`tokens` missing, layer order absent, merge drops `text-item`).

- [ ] **Step 5: Implement**

  - `styles.css`: the layer line first, then the Tailwind import, then `@theme` with the values above (type sizes use `--text-*` with `--text-*--line-height` and `--text-*--font-weight`; `--font-sans` is `'Lexend Variable', 'Lexend Fallback', sans-serif`). In `@layer base`: body uses page, ink and body text; `:focus-visible` gets a 2px primary outline with 2px offset. Delete every `.ant-*` rule and move the required mark's styling into `RequiredMark` as classes.
  - Fonts: hand-written `@font-face` rules for only the `lexend-latin-wght-normal.woff2` and `lexend-vietnamese-wght-normal.woff2` files, copying their `unicode-range` from the package CSS, with `font-display: swap`. The variable file covers all three weights. `Lexend Fallback` is `local('Arial')` with `size-adjust` set to the measured width ratio of the two fonts for the same sentence, rounded to 1%.
  - Reduced motion: one unlayered `prefers-reduced-motion: reduce` rule making animations and transitions effectively instant.
  - `theme.ts`: `cssVar`-compatible tokens for `colorPrimary`, `colorLink`, `colorText`, `colorTextSecondary`, `colorTextPlaceholder` (muted), `colorBgLayout`, `colorBorder`, `colorBorderSecondary`, `colorError`, `borderRadius` and `borderRadiusLG` 8, `fontFamily`, `fontSize` 15, `controlHeight` 40; `boxShadow`, `boxShadowSecondary` and Button shadows `none`.
  - `root-provider.tsx`: `<StyleProvider layer>` around `ConfigProvider`; modal and dropdown surfaces get a line-colour border through `classNames`. At module level: `ConfigProvider.config({ holderRender: (children) => <AntdConfigProvider>{children}</AntdConfigProvider> })`.
  - `cn.ts`: `extendTailwindMerge({ extend: { theme: { text: ['page-title', 'section', 'item', 'body', 'small'], radius: ['panel', 'control'] } } })`.
  - `index.html`: `theme-color` becomes `#F6F8F8`.

- [ ] **Step 6: Run** `~/.bun/bin/bunx vitest run && NODE_ENV=production ~/.bun/bin/bunx vite build && ~/.bun/bin/bunx tsc --noEmit`. Expected: all pass.

- [ ] **Step 7: Prove the override in a real browser.** jsdom does not apply layers. Temporarily add `className="bg-danger"` to the login page's primary button and read its computed `background-color` in both `vite dev` and `vite preview`. Expected: `rgb(179, 38, 30)` in both. Remove the class.

- [ ] **Step 8: Commit** `feat: add calm teal theme and antd style layer`

---

### Task 2: Frame

**Files:**
- Modify: `src/layouts/main-layout/index.tsx`, `components/Sidebar.tsx`, `components/TopBar.tsx`, `core/useMainLayoutController.ts`
- Test: `src/layouts/main-layout/main-layout.test.tsx`

**Interfaces:**
- Produces: `SidebarNav({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void })`, exported from `Sidebar.tsx`. The content area is a scrolling flex child, so a page can use `h-full`.

- [ ] **Step 1: Write the failing tests**

```tsx
it('marks the parent section as current on a child page', async () => {
  renderWithProviders(<SidebarNav collapsed={false} />, { path: '/documents/$id', initialEntry: '/documents/1' })
  expect((await screen.findByRole('link', { name: 'Documents' })).getAttribute('aria-current')).toBe('page')
  expect(screen.getByRole('link', { name: 'Dashboard' }).getAttribute('aria-current')).toBeNull()
})
it('keeps link names when collapsed', async () => {
  renderWithProviders(<SidebarNav collapsed />)
  expect(await screen.findByRole('link', { name: 'Flashcards' })).toBeTruthy()
})
it('has no notifications button', async () => {
  renderWithProviders(<MainLayout />)
  await screen.findByRole('button', { name: 'User menu' })
  expect(screen.queryByRole('button', { name: 'Notifications' })).toBeNull()
})
```

- [ ] **Step 2: Run them.** Expected: FAIL, `SidebarNav` is not exported.
- [ ] **Step 3: Implement.** `SidebarNav` is a `<nav aria-label="Main">` of router `Link`s for the four existing items (this replaces antd `Menu` here, which needed the CSS hacks for centring). Active item: `bg-primary-soft text-primary`. Desktop: a 232px column, 80px collapsed, white, with a right border and the small logo. Below 1024px: antd `Drawer placement="left"` holding the same nav, closed by `onNavigate`, Escape or the backdrop; remove the custom overlay and `hasOpened`. The top bar has the menu button and the account menu; on phones the account shows only the avatar. Remove the bell and `handleNotificationClick`.
- [ ] **Step 4: Run the tests.** Expected: PASS. View at 375 and 1440: no sideways scroll, drawer opens and closes by keyboard.
- [ ] **Step 5: Commit** `feat: restyle app frame and remove unused notification bell`

---

### Task 3: Dashboard

**Files:**
- Create: `src/assets/robot.svg`, `src/components/{Robot,LinkButton,StateMessage}/index.tsx`, `src/pages/dashboard/core/helpers.ts`, `src/pages/dashboard/components/ResumePanel.tsx`
- Modify: `src/pages/dashboard/index.tsx`, `components/{ActivityItem,SummaryCard,DashboardSkeleton,index}.tsx`, `src/components/index.ts`, `src/pages/document/components/UploadDocumentModal.tsx`, `src/pages/document/controllers/{useUploadDocumentModalController,useDocumentCardController}.ts`, `src/pages/document/index.tsx`
- Test: `src/pages/dashboard/core/helpers.test.ts`, `src/pages/dashboard/dashboard.test.tsx`

**Interfaces:**
- Produces:
  - `Robot({ className }: { className?: string })`: decorative image, `alt=""`, width 728 and height 639.
  - `LinkButton = createLink(Button)`: a router link that looks like an antd button, replacing every `Link` wrapping a `Button`.
  - `StateMessage({ title, description, action, robot }: { title: string; description?: string; action?: ReactNode; robot?: boolean })`: for empty and error states.
  - `ActivityItemProps = { id: string; title: string; date: Date | null; documentId: string; type: 'document' | 'quiz' }`.
  - `toRecentActivity(recent: DashboardResponse['recentActivity']): Array<ActivityItemProps>` and `getLatestDocument(documents: Array<Document>): Document | undefined`.
  - `UploadDocumentModal({ open, onCancel, documentId }: { open: boolean; onCancel: () => void; documentId?: string })`.

- [ ] **Step 1: Write the failing helper tests.** Fixtures: document `d1` last accessed 2026-12-20, `d2` 2026-12-22, quiz `q1` completed 2026-12-21, quiz `q2` with `completedAt: null`.

```ts
expect(toRecentActivity(recent).map((a) => a.id)).toEqual(['d2', 'q1', 'd1', 'q2'])
expect(toRecentActivity(recent).at(-1)?.date).toBeNull()
expect(getLatestDocument(recent.documents)?._id).toBe('d2')
expect(getLatestDocument([])).toBeUndefined()
```

- [ ] **Step 2: Write the failing page tests**, mocking `dashboardService.getDashboard`:

```tsx
it('does not invite a first upload while loading', () => {
  getDashboard.mockReturnValue(new Promise(() => {}))
  renderWithProviders(<Dashboard />)
  expect(screen.queryByText('Upload your first document')).toBeNull()
})
it('offers a retry after an error', async () => {
  getDashboard.mockRejectedValue(new Error('down'))
  renderWithProviders(<Dashboard />)
  expect(await screen.findByRole('button', { name: 'Try again' })).toBeTruthy()
  expect(screen.queryByText('Upload your first document')).toBeNull()
})
it('resumes the most recently opened document', async () => {
  getDashboard.mockResolvedValue(response)
  renderWithProviders(<Dashboard />)
  const link = await screen.findByRole('link', { name: 'Continue studying' })
  expect(link.getAttribute('href')).toContain('/documents/d2')
})
it('invites a first upload when there are no documents', async () => {
  getDashboard.mockResolvedValue(emptyResponse)
  renderWithProviders(<Dashboard />)
  expect(await screen.findByRole('heading', { name: 'Upload your first document' })).toBeTruthy()
})
it('refetches each time it is shown', async () => {
  getDashboard.mockResolvedValue(response)
  const first = renderWithProviders(<Dashboard />)
  await screen.findByRole('link', { name: 'Continue studying' })
  first.unmount()
  renderWithProviders(<Dashboard />, { queryClient: first.queryClient })
  await waitFor(() => expect(getDashboard).toHaveBeenCalledTimes(2))
})
```

- [ ] **Step 3: Run them.** Expected: FAIL.
- [ ] **Step 4: Implement.**
  - `robot.svg` is `logo-mark.svg` without `<circle cx="516" cy="679" r="308" fill="#41ac9f"/>`, with viewBox `152 261 728 639`.
  - Dashboard query uses `refetchOnMount: 'always'`; skeleton while pending, `StateMessage` with "Try again" on error.
  - Header: `h1` "Dashboard" and an "Upload document" button opening the modal. `UploadDocumentModal` currently calls `useSearch` for the documents route, which throws elsewhere: move that read into `pages/document/index.tsx` and pass `documentId`.
  - Uploading and deleting a document both invalidate `DOCUMENTS` and `DASHBOARD`. The documents list uses `refetchOnMount: (query) => !query.state.data || query.state.isInvalidated`, so an upload made from the dashboard appears there.
  - `ResumePanel`: `bg-primary-soft rounded-panel`, `h2` "Pick up where you left off", title limited to two lines, "Opened 2 hours ago", "Continue studying" (`tab: 'content'`), then links "Flashcards" (`tab: 'flashcards'`) and "Quizzes" (`tab: 'quiz'`). Robot at the right, flush with the bottom, smaller on phones. No recent document but `totalDocuments > 0`: no panel.
  - Counts: one row, icon with number and word. Activity: a `ul` of whole-row links reading "Opened {title}" or "Took quiz: {title}" with relative time, omitted when the date is null.
- [ ] **Step 5: Run the tests**, then view at 375, 768 and 1440 against screens 03 and 04. Expected: PASS, and the skeleton has the same shape as the page.
- [ ] **Step 6: Commit** `feat: redesign dashboard with resume panel and newest-first activity`

---

### Task 4: Documents

**Files:**
- Create: `src/components/MoreMenu/index.tsx`
- Modify: `src/pages/document/index.tsx`, `components/{DocumentCard,DocumentCardSkeleton,UploadDocumentModal}.tsx`, `controllers/useDocumentCardController.ts`, `core/{constants,styles}.ts`
- Test: `src/components/MoreMenu/more-menu.test.tsx`, `src/pages/document/documents.test.tsx`

**Interfaces:**
- Consumes: `StateMessage`, `renderWithProviders`.
- Produces: `MoreMenu({ label, onDelete }: { label: string; onDelete: () => void })`: an always-visible "⋮" button, at least 40px, opening a menu with a red "Delete". `handleDeleteClick: () => void` in the document card controller.

- [ ] **Step 1: Write the failing tests**

```tsx
it('deletes without triggering the parent', async () => {
  const onDelete = vi.fn(), onParent = vi.fn()
  render(<div onClick={onParent}><MoreMenu label="More options for Biology" onDelete={onDelete} /></div>)
  fireEvent.click(screen.getByRole('button', { name: 'More options for Biology' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
  expect(onDelete).toHaveBeenCalledTimes(1)
  expect(onParent).not.toHaveBeenCalled()
})
it('asks before deleting a document', async () => {
  // getDocuments mocked with one document titled 'Biology'
  renderWithProviders(<Documents />, { path: '/_authenticated/documents', initialEntry: '/documents' })
  fireEvent.click(await screen.findByRole('button', { name: 'More options for Biology' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
  expect(await screen.findByRole('dialog')).toBeTruthy()
  expect(deleteDocument).not.toHaveBeenCalled()
})
it('offers an upload when empty', async () => {
  // getDocuments mocked with no documents
  renderWithProviders(<Documents />, { path: '/_authenticated/documents', initialEntry: '/documents' })
  expect(await screen.findAllByRole('button', { name: 'Upload document' })).toHaveLength(2)
})
```

- [ ] **Step 2: Run them.** Expected: FAIL.
- [ ] **Step 3: Implement.** `MoreMenu` is an antd `Dropdown` with `trigger={['click']}` inside a wrapper that stops click propagation. Cards: bordered, title link covering the card through an `after:` overlay, with `MoreMenu` above it as a sibling; show size, upload time, and flashcard and quiz counts with icons. Remove the tooltip, gradient tile and coloured tags. Upload form labels become "Document title" and "PDF file". `DOCUMENT_FILE_RULES` prints the limit in bytes followed by "MB": change the message to "File size must be less than 10MB".
- [ ] **Step 4: Run the tests**, then view at three widths against screen 05, including a 100-character title. Expected: PASS, no overflow.
- [ ] **Step 5: Commit** `feat: redesign documents list with touch-friendly delete menu`

---

### Task 5: Document page, reading, summarize and explain

**Files:**
- Modify: `src/pages/document/document-details.tsx`, `src/routes/_authenticated/documents/$id.tsx`, `components/{PDFDocument,AIAction,AIActionSkeleton,SummaryModal,ExplainConceptModal}.tsx`, `core/{helpers,styles}.ts`
- Test: `src/pages/document/document-details.test.tsx`

**Interfaces:**
- Produces: `getActiveTab(tab: string | undefined): DocumentTab` in `core/helpers.ts`, where `DocumentTab = 'content' | 'chat' | 'ai-actions' | 'flashcards' | 'quiz'`. Tab panels fill the height below the header and scroll inside.

- [ ] **Step 1: Write the failing tests**

```tsx
expect(getActiveTab(undefined)).toBe('content')
expect(getActiveTab('nonsense')).toBe('content')
expect(getActiveTab('quiz')).toBe('quiz')

it('goes from loading to loaded without a hook error', async () => {
  // getDocument mocked with { _id: '1', title: 'Biology', filePath: 'x.pdf', ... }
  renderWithProviders(<DocumentDetails />, { path: '/_authenticated/documents/$id', initialEntry: '/documents/1' })
  expect(await screen.findByRole('heading', { level: 1, name: 'Biology' })).toBeTruthy()
  expect(screen.getAllByRole('tab').map((t) => t.textContent)).toEqual([
    'Read', 'Chat', 'Summarize and explain', 'Flashcards', 'Quizzes',
  ])
})
```

- [ ] **Step 2: Run them.** Expected: FAIL.
- [ ] **Step 3: Implement.** Remove the `useMemo` after the early returns (React Compiler covers it). Use antd `Tabs` with `renderTabBar` to place a back link named "Back to documents", the `h1` (one line, truncated) and the tab bar in one header: a row from 1024px, stacked below. Tabs scroll sideways; active tab `bg-primary-soft text-primary`, no ink bar, through the theme and `classNames`. Change tabs with `navigate({ to: '/documents/$id', params: { id }, search: { tab } })`. Replace every `calc(100vh-…)` with `h-full`, `flex-1` and `min-h-0`. Read: the PDF iframe fills the panel with "Open in new tab" above it. Summarize and explain: two plain sections with "Summarize" and "Explain" buttons and no "Powered by advanced AI" line; the concept input gets a visible label. Tab panels use `h2`.
- [ ] **Step 4: Run the tests**, then view against screens 06 and 08 at three widths. Expected: PASS, one scrollbar, last tab reachable at 375.
- [ ] **Step 5: Commit** `feat: redesign document page, reader and summaries`

---

### Task 6: Chat

**Files:**
- Modify: `src/pages/document/components/{Chat,ChatLoadingIndicator}.tsx`, `controllers/useChatController.ts`, `core/{constants,styles}.ts`
- Test: `src/pages/document/components/chat.test.tsx`

**Interfaces:**
- Produces: `CHAT_STARTERS: Array<string>` = "What are the main ideas in this document?", "Explain the hardest part in simple terms", "What should I remember for a test?". The controller adds `handleStarterClick: (question: string) => void` and `inputRef`.

- [ ] **Step 1: Write the failing tests** with `getChatHistory` mocked as `[]`:

```tsx
it('fills the input from a starter without sending', async () => {
  fireEvent.click(await screen.findByRole('button', { name: CHAT_STARTERS[0] }))
  const input = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Ask about this document' })
  expect(input.value).toBe(CHAT_STARTERS[0])
  expect(document.activeElement).toBe(input)
  expect(sendMessage).not.toHaveBeenCalled()
})
it('does not send while a word is being composed', async () => {
  const input = await screen.findByRole('textbox', { name: 'Ask about this document' })
  fireEvent.change(input, { target: { value: 'tiếng Việt' } })
  fireEvent.keyDown(input, { key: 'Enter', isComposing: true })
  expect(sendMessage).not.toHaveBeenCalled()
  fireEvent.keyDown(input, { key: 'Enter' })
  await waitFor(() => expect(sendMessage).toHaveBeenCalledTimes(1))
})
```

- [ ] **Step 2: Run them.** Expected: FAIL.
- [ ] **Step 3: Implement.** User messages `bg-primary text-white`; replies white with a line border and the small logo as avatar. Check `event.nativeEvent.isComposing` before sending. Markdown styling stays, using the new colours. Move the bounce keyframes from the inline `<style>` to `styles.css`. Scroll with `behavior: 'auto'` when reduced motion is on.
- [ ] **Step 4: Run the tests**, then view against screen 07 at 375 and 1440 with a long reply containing a code block. Expected: PASS, input always visible.
- [ ] **Step 5: Commit** `feat: redesign document chat with starter questions`

---

### Task 7: Flashcards

**Files:**
- Modify: `src/pages/document/components/{FlashCard,FlashCardReviews,FlashcardSetCard,FlashCardLoading}.tsx`, `controllers/useFlashcardSetCardController.ts`, `core/{styles,helpers}.ts`, `src/pages/flashcards/index.tsx`, `src/pages/flashcards/components/{FlashcardSetCard,FlashcardsLoading}.tsx`
- Test: `src/pages/document/components/flashcard-reviews.test.tsx`, `src/pages/document/components/flashcard-set-card.test.tsx`

**Interfaces:**
- Consumes: `MoreMenu`, `StateMessage`, `LinkButton`, `getReviewCountAndPercentage` (existing).
- Produces: `FlashCardReviews` keeps its props. `handleDeleteClick: () => void` in the set card controller.

- [ ] **Step 1: Write the failing tests.** Render `FlashCardReviews` with `vi.fn()` handlers, card 2 of 3, `isFlipped: false`; `region` is `getByRole('group', { name: 'Flashcard 2 of 3' })`.

```tsx
it('flips with Space and moves with the arrows', () => {
  fireEvent.keyDown(region, { key: ' ' })
  fireEvent.keyDown(region, { key: 'ArrowRight' })
  fireEvent.keyDown(region, { key: 'ArrowLeft' })
  expect(onFlip).toHaveBeenCalledTimes(1)
  expect(onNext).toHaveBeenCalledTimes(1)
  expect(onPrevious).toHaveBeenCalledTimes(1)
})
it('leaves Space to a focused button', () => {
  fireEvent.keyDown(screen.getAllByRole('button', { name: 'Star card' })[0], { key: ' ' })
  expect(onFlip).not.toHaveBeenCalled()
})
it('ignores keys pressed outside the card', () => {
  fireEvent.keyDown(document.body, { key: 'ArrowRight' })
  expect(onNext).not.toHaveBeenCalled()
})
it('makes only the visible side reachable', () => {
  expect(screen.getByTestId('flashcard-front').hasAttribute('inert')).toBe(false)
  expect(screen.getByTestId('flashcard-back').hasAttribute('inert')).toBe(true)
})
it('puts focus on the card when it opens', () => {
  expect(document.activeElement).toBe(region)
})
```

Set card: opening the "⋮" menu and choosing Delete shows the dialog and does not call the `onCardClick` handler.

- [ ] **Step 2: Run them.** Expected: FAIL.
- [ ] **Step 3: Implement.** The region is a `div role="group"` with `tabIndex={0}` holding the card; `onKeyDown` handles Space and arrows and returns early for Space when the target is inside a `button` or `a`. Replace the outer `role="button"`, which contained other buttons, with a "Show answer" or "Show question" button on each side; clicking the card surface still flips it. The hidden side is `inert`. Focus the region on mount and after each flip or card change, so keys keep working when a focused control disappears. Difficulty is a plain word ("Easy"); remove `getDifficultyColor`. White question side, `bg-primary-soft` answer side, `rounded-panel`, long text scrolls inside. Set cards on both pages show "Flashcard set", created date in sentence case, card count, "x of y reviewed" with the progress bar, and one "Study" action; the "⋮" menu sits outside the clickable area. The main button is "Generate flashcards".
- [ ] **Step 4: Run the tests**, then view against screens 09, 10 and 11 at three widths. Expected: PASS, and a full set can be studied using only the keyboard.
- [ ] **Step 5: Commit** `feat: redesign flashcards with keyboard control`

---

### Task 8: Quizzes

**Files:**
- Modify: `src/pages/document/components/{Quiz,Quizzes,QuizLoading}.tsx`, `controllers/useQuizController.ts`, `src/pages/quizzes/{QuizTaking,QuizResults}.tsx`, every file in `src/pages/quizzes/components/`, `src/pages/quizzes/core/{helpers,index}.ts`
- Delete: `src/pages/quizzes/core/styles.ts`
- Test: `src/pages/quizzes/quizzes.test.tsx`

**Interfaces:**
- Consumes: `MoreMenu`, `StateMessage`, `LinkButton`.
- Produces: `getScoreData(resultsData): { percentage: number; total: number; correct: number; incorrect: number }`. The `message` field goes: it looks up words by percentage and is always undefined.

- [ ] **Step 1: Write the failing tests**

```tsx
it('names each result in words', () => {
  // QuestionResultCard: options A, B, C; correct A; selected B
  expect(screen.getByText('Correct answer')).toBeTruthy()
  expect(screen.getByText('Your answer')).toBeTruthy()
  expect(screen.getByText('Incorrect')).toBeTruthy()
})
it('says when a question was not answered', () => {
  // selectedAnswer undefined, isCorrect undefined
  expect(screen.getByText('Not answered')).toBeTruthy()
})
it('names question buttons and marks the current one', () => {
  // QuestionNumber: 3 questions, index 1 current, question 0 answered
  expect(screen.getByRole('button', { name: 'Question 2' }).getAttribute('aria-current')).toBe('step')
})
it('shows a score only after a quiz is completed', async () => {
  // Quiz with completedAt null, score 0
  expect(await screen.findByRole('link', { name: 'Start quiz' })).toBeTruthy()
  expect(screen.queryByText(/score/i)).toBeNull()
})
it('sends people to the documents list when a quiz cannot load', async () => {
  // QuizTakingErrorComponent with documentId ''
  expect((await screen.findByRole('link', { name: 'Back to documents' })).getAttribute('href')).toBe('/documents')
})
```

- [ ] **Step 2: Run them.** Expected: FAIL.
- [ ] **Step 3: Implement.** Answers stay antd `Radio`s in full-width labels at least 48px tall; selected: `bg-primary-soft` and a 2px primary outline that does not shift the layout. Question numbers wrap below the Previous and Next buttons on phones. Results: percentage at 56px, "7 of 10 correct", then the question list; one "Back to document" link at the top. Remove the trophy, shimmer and "Detailed review" icon. Quiz cards: title, question count, created date, score if completed, "Start quiz" or "View results", "⋮" menu. The main button is "Generate quiz". With no document id, error pages link to `/documents`.
- [ ] **Step 4: Run the tests**, then view against screens 12, 13 and 14 at three widths with a 20-question quiz. Expected: PASS, no sideways scroll at 375.
- [ ] **Step 5: Commit** `feat: redesign quizzes and results`

---

### Task 9: Sign in, register, profile, error and not found

**Files:**
- Create: `src/pages/auth/components/AuthLayout.tsx`
- Modify: `src/pages/auth/{login,register}/index.tsx`, `src/pages/profile/index.tsx`, `src/pages/profile/components/*.tsx`, `src/pages/error/index.tsx`, `src/pages/not-found/index.tsx`
- Test: `src/pages/auth/auth.test.tsx`

**Interfaces:**
- Consumes: `Robot`, `StateMessage`, `LinkButton`.
- Produces: `AuthLayout({ title, description, children }: { title: string; description: string; children: ReactNode })`.

- [ ] **Step 1: Write the failing tests**

```tsx
it.each([[<Login />, 'Welcome back'], [<Register />, 'Create your account']])(
  'has one page heading', async (page, name) => {
    renderWithProviders(page)
    expect(await screen.findByRole('heading', { level: 1, name })).toBeTruthy()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  })
it('not found leads back to the dashboard', async () => {
  renderWithProviders(<NotFound />)
  expect(await screen.findByRole('heading', { level: 1, name: 'Page not found' })).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Back to dashboard' }).getAttribute('href')).toBe('/dashboard')
})
```

- [ ] **Step 2: Run them.** Expected: FAIL.
- [ ] **Step 3: Implement.** `AuthLayout`: from 1024px, a `bg-primary-soft` half with the robot flush to its bottom edge and a white half with the form at most 400px wide; below that, a short pale band with the robot above the form. Form fields, rules and controllers do not change. Profile: both forms at most 640px wide, titles "Your details" and "Change password", buttons "Save changes" and "Change password". Error: "Something went wrong", "Try again" (reloads) and "Back to dashboard". Extend `StateMessage` with `headingLevel?: 1 | 2` (default 2) for these pages.
- [ ] **Step 4: Run the tests**, then view against screens 01, 02, 15 and 16 at three widths. Expected: PASS.
- [ ] **Step 5: Commit** `feat: redesign sign in, register, profile and error pages`

---

### Task 10: Cleanup and full check

**Files:**
- Modify: whatever the searches find
- Test: `src/test/no-overrides.test.ts`

- [ ] **Step 1: Write a guard test** that reads every `src/**/*.tsx` except tests and `src/styles.css`, and expects no match for: a Tailwind class ending or starting with `!` inside a `className`, `ant-` selectors, `--ant-`, `shadow-`, `gradient`, `uppercase`, or default palette classes such as `text-gray-500` and `bg-blue-500`. Report `file:line` for each match.
- [ ] **Step 2: Run it**, clear every match, and delete unused exports in `core/styles.ts`. Expected: PASS.
- [ ] **Step 3: Full automated check:** `~/.bun/bin/bunx vitest run && ~/.bun/bin/bun run build && ~/.bun/bin/bunx eslint src`. Expected: all pass, and the `pendingComponent` chunks are still separate in `dist/assets`.
- [ ] **Step 4: Browser check** of all 16 screens at 375, 768 and 1440. Use the user's running backend if there is one; otherwise answer API requests in the browser session with fixtures kept outside the repo, and say so in the report. Check: no console errors, no sideways scroll, robot flush with the bottom edge, skeletons do not jump, Vietnamese text renders in Lexend.
- [ ] **Step 5: Keyboard-only pass:** open the upload dialog and choose a file, study a flashcard set, take and submit a quiz. Repeat flashcards with reduced motion on.
- [ ] **Step 6: Commit** `chore: remove leftover style overrides`, then report the branch name to the "Lighthouse audit of the site" session, which asked to rerun its audit.
