# Design before UI code

For every new UI or redesign (page, section, component, or a visible change to layout or style), finish these steps **before** editing app code:

1. Invoke the `frontend-design:frontend-design` skill to set the design direction.
2. Read `docs/superpowers/specs/2026-12-22-ui-redesign-design.md`. It is the approved design, "Calm teal", and wins over a mockup when they differ.
3. Create or update the screen with the Stitch MCP:
   - Project: `15354996354063173350` ([open](https://stitch.withgoogle.com/projects/15354996354063173350))
   - Design system: `assets/3149d5219eca4608892bd3f1eca34144` ("Calm teal")
   - Use `list_screens` first. Change an existing screen with `edit_screens`; use `generate_screen_from_text` only for a new one.
   - Cover phone and desktop, and the loading, empty and error states that apply.
4. Check the result against the spec and fix it in Stitch.
5. Tidy the canvas (see below), then give the user the project link and screen names.
6. Implement it in the app, following `.claude/rules/architecture.md`.

## Stitch canvas

The visible canvas shows only the current design, in the order a user moves through the app.

- **Order by flow.** Label screens `NN Name`, numbered in flow order: sign in, register, dashboard, documents, document tabs, flashcards, quizzes, profile, error pages. Lay them out left to right, then top to bottom, 1400 px apart horizontally, with rows that don't overlap. Put a new screen at its step in the flow and renumber the ones after it. Put a phone version right after its desktop version.
- **Show the whole flow.** When a change adds or alters a step, update every screen it affects, so buttons, navigation and names match from one screen to the next.
- **Hide replaced screens.** Once the new version is ready, label the old one `OLD Name`, set `hidden: true` and move it below the current screens (`y` of 9000 or more). Hide rejected variants too. Don't delete screens.
- Labels, positions and `hidden` are set with `update_project` (`screenInstances`, `updateMask: ["screen_instances"]`). Read the current instances with `get_project` first, send the full list back so none are lost, then read it again to confirm.

If the Stitch MCP or the skill is unavailable, say so and ask how to continue. Don't skip the step silently.

Not covered: logic-only changes, copy edits, and fixes that restore the existing design.

When implementing:

- Treat Stitch output as a visual reference. Don't paste its HTML; build with antd and the existing components.
- Colours, radii and fonts come from `@theme` in `src/styles.css` and `src/integrations/antd/tokens.ts`. Keep the two equal.
- Style antd through `src/integrations/antd/theme.ts`; use Tailwind for layout and spacing. `src/test/no-overrides.test.ts` rejects `!` overrides, `.ant-*` selectors, shadows, gradients and colours outside the palette.
- Check the page in a browser at 375, 768 and 1440 px wide, and by keyboard.
