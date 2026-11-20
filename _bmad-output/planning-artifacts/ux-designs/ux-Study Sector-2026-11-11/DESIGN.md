---
name: Study Sector
description: Website mockup where a signed-in UA student finds a study Session or publishes one.
status: final
created: 2026-11-11
updated: 2026-11-11
colors:
  paper: '#F7F4EF'
  ink: '#1C1917'
  muted: '#5C564E'
  crimson: '#9E1B32'
  crimson-foreground: '#FFFFFF'
  line: '#E4DDD4'
  official: '#3F3A36'
  student-run: '#1F4B3A'
  focus: '#1D4ED8'
typography:
  body:
    fontFamily: 'Source Sans 3, sans-serif'
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
  title:
    fontFamily: 'Source Sans 3, sans-serif'
    fontSize: 28px
    fontWeight: '600'
    lineHeight: '1.2'
  label:
    fontFamily: 'Source Sans 3, sans-serif'
    fontSize: 13px
    fontWeight: '600'
    lineHeight: '1.3'
    letterSpacing: 0.02em
rounded:
  sm: 6px
  md: 10px
  DEFAULT: 6px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '6': 24px
  gutter: 16px
  page: 24px
components:
  session-card:
    background: '{colors.paper}'
    color: '{colors.ink}'
    radius: '{rounded.md}'
    border: '{colors.line}'
    padding: '{spacing.4}'
  button:
    background: '{colors.crimson}'
    color: '{colors.crimson-foreground}'
    radius: '{rounded.sm}'
    padding: '{spacing.3}'
  field:
    background: '{colors.paper}'
    color: '{colors.ink}'
    radius: '{rounded.sm}'
    border: '{colors.line}'
  chip:
    radius: '{rounded.sm}'
    font: '{typography.label}'
---

# Study Sector

Confirmed look: a calm campus utility, not an official University of Alabama brand kit. Primary is a crimson. Type is Source Sans 3. Corners are slightly rounded. Surfaces are flat, with a hairline border instead of a shadow stack.

## Brand & Style

Study Sector should look like a tool a student opens between classes, not a campaign. Short labels. One accent. The Crimson email and the Session facts do the talking.

Do not decorate the Recommendation with illustrations, gradients, or mascots.

## Colors

`{colors.paper}` is the page. `{colors.ink}` is text. `{colors.muted}` is secondary text such as a location line when the title is the Topic outline's first line.

`{colors.crimson}` is the only filled action: Publish, and the control that opens the AI schedule screen. It is not used for body text.

`{colors.official}` and `{colors.student-run}` color the type chips only. The words Official and Student-run are always present. Color never carries the distinction alone.

`{colors.focus}` is the keyboard focus ring. It is not a brand color.

## Typography

One family, `{typography.body.fontFamily}`. `{typography.title}` is the screen title. `{typography.body}` is the Topic outline and form text. `{typography.label}` is chips, field labels, and the signed-in Crimson email.

No display serif. No all-caps sentences.

## Layout & Spacing

Desktop-first, still readable on a phone. One column under 720px. Two card columns at 720px and above. Page padding is `{spacing.page}`. Cards gap by `{spacing.gutter}`.

The signed-in Crimson email sits at the top right on every screen. Search, Publish, and Schedule are text links in that same bar. The current screen's link is `{colors.ink}`; the others are `{colors.crimson}`.

## Elevation & Depth

No drop shadows. A Session card is `{colors.paper}` on `{colors.paper}`, separated by a 1px `{colors.line}` border. The open Session is the same surface, full width, not a modal.

## Shapes

`{rounded.sm}` on buttons, fields, and chips. `{rounded.md}` on Session cards. No pills. No circles except the focus ring.

## Components

**Session card.** `{components.session-card}`. Shows the Official or Student-run chip, start time, location, and enough of the Topic outline to scan. The whole card is the hit target.

**Button.** `{components.button}`. One primary per screen.

**Field.** `{components.field}`. Label above the control. Error text under the field in `{colors.crimson}`, `{typography.label}`.

**Chip.** `{components.chip}`. Text plus `{colors.official}` or `{colors.student-run}`.

**Query field.** `{components.field}`. Label "Search sessions". Sits under the top bar on Search.

**Publish form.** Three fields stacked: Start time, Location, Topic outline. One `{components.button}` labeled "Publish session".

**Schedule form.** Fields labeled "What do you need" and "Schedule photo". The result under them is a Session card plus one sentence of body text.

## Do's and Don'ts

- Do put time, location, and Topic outline on the card and on the Session screen.
- Do keep the AI schedule screen visually the same system. It is a demonstration, not a different product.
- Don't use a login screen, a dashboard, or a sidebar.
- Don't show interview counts, ratings, or attendance.
- Don't change the result Session when the question or the uploaded image changes.
