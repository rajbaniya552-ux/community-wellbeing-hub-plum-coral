# Testing checklist — complete this yourself before submission

This checklist is intentionally blank. Record only tests you actually perform.

## Functional checks
- [ ] Open each page from the homepage navigation. Record any broken links.
- [ ] Filter events by each category.
- [ ] Search events by a word in the event title and confirm the result count updates.
- [ ] Open a booking link from an event and confirm the event is preselected.
- [ ] Submit an invalid booking and confirm it is rejected.
- [ ] Submit a valid fictional booking and confirm it appears in the admin page.
- [ ] Submit an invalid contact message and confirm it is rejected.
- [ ] Submit a valid fictional contact message and confirm it appears in the admin page.
- [ ] Try the admin page with an incorrect token and confirm access is denied.
- [ ] Open `/api/health` and confirm the API returns `status: ok`.

## Responsive checks
- [ ] Desktop: approximately 1440px wide.
- [ ] Tablet: approximately 768px wide.
- [ ] Mobile: approximately 390px wide.
- [ ] Check that navigation, forms, cards and buttons do not overlap or require horizontal scrolling.

## Accessibility checks
- [ ] Navigate every page using Tab, Shift+Tab, Enter, Space and Escape.
- [ ] Confirm the skip link is visible when focused.
- [ ] Confirm focus indicators remain visible.
- [ ] Check form labels and required-field messages.
- [ ] Run Lighthouse accessibility audit and record the actual score and date.
- [ ] Run WAVE or axe and record issues actually found and fixed.

## Genuine user evaluation
Record participant code/name only with their permission, date, tasks, observed problems and suggestions. Do not invent participants or results.

| Participant / role | Date | Task | Observed issue or success | Change made |
|---|---|---|---|---|
|  |  |  |  |  |
|  |  |  |  |  |


## Usability review prompts (record your own findings)
- [ ] Can a first-time visitor identify the site's purpose within a few seconds?
- [ ] Can a visitor find services, events, contact details and booking without help?
- [ ] Is the booking action easy to identify on desktop and mobile?
- [ ] Are labels, instructions and validation messages understandable?
- [ ] Record at least two strengths and two limitations based on your own inspection.

## Colour-vision and screen-reader checks
- [ ] Check text contrast with a contrast analyser; record the actual ratios and tool used.
- [ ] View the site in greyscale or a colour-vision simulator; confirm meaning is not conveyed by colour alone.
- [ ] Inspect page headings and landmarks with a screen reader or accessibility tree.
- [ ] Confirm form labels and submission status messages are announced.
- [ ] Check that decorative symbols are not announced unnecessarily.

## Flexbox evidence
- [ ] Inspect `.header-inner` in browser developer tools and confirm `display: flex`.
- [ ] Resize the browser and observe how navigation/header items wrap or change layout.
- [ ] Capture your own screenshot of the responsive layout and CSS rule for your portfolio.
