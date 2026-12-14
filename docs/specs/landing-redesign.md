# Landing page redesign

Status: Approved
Branch: `feature/landing-redesign` (app) · no API branch

## Why

The landing page has the right content but is flat. This builds the "Refined" design chosen on the
canvas (artifact `a5258cbd`, board "Landing page · interactive", finished-state boards beside it):
same copy and colours, with motion that shows the app working, a vertical five-step timeline in
place of the sideways carousel, and a livelier features bento.

## Scope

In:

- A page-wide backdrop: soft top light, a slow-drifting accent haze top right, a faint accent haze
  at the bottom, and film grain. No grid, no section bands.
- Header and footer with no background of their own, just a faint hairline border.
- Hero: word-by-word blur fade headline, white "payday." with an accent pen underline that draws
  in, rolling free-to-spend number, the demo ticking Birthday on its own once, cycle bar filling in.
- How it works as a vertical timeline with a preview per step, revealed in order on scroll.
- Features bento with an animation per card, revealed on scroll.
- Closing band and footer reveal; sheen hover on the landing's buttons.
- `motion` (motion/react) as a dependency, used only by the landing page (it is lazy loaded).
- A `signedout` mock scenario so the landing page can be screenshotted in mock mode.

Out (not this time):

- Copy changes, other pages, the register and sign-in pages.
- A sticky header (the user asked for it not to stick).

## How it works

All of it follows the active theme (dark and light) through the app's tokens. Reduced motion
(`MotionConfig reducedMotion="user"` plus the app's global CSS rule) shows everything in its
finished state with no movement.

**Page and backdrop.** `Landing` wraps the page in `MotionConfig` and draws `LandingBackdrop`
behind everything (absolute, `-z-10`, `pointer-events-none`, overflow clipped):

- a radial white light at the top centre (a darker tint in light theme),
- a 620px accent haze at about 14% that drifts slowly (16s loop) at the top right,
- a radial accent haze at about 9% across the bottom 900px,
- SVG `feTurbulence` grain at about 6% opacity.

The page root clips sideways overflow (`overflow-x: clip`).

**Header** (`LandingHeader`). It is not sticky and has no background, just a 1px hairline bottom
border (`border-border` at low opacity). It slides down and fades in on load. The phone layout is
unchanged: the logo, then Sign in as an outlined button. How it works, Features and Create account
are hidden below `md`.

**Hero** (`LandingHero`, `HeroDemo`).

- The eyebrow, paragraph, buttons and points rise in, staggered after the headline.
- Headline words fade in from a 12px blur and 0.3em down, 70ms apart. "payday." stays the text
  colour, and an accent SVG pen stroke under it draws from left to right (1s, starting at about
  1.1s).
- Demo card:
  - Free to spend rolls to its value as an odometer: each digit is a 0–9 strip that slides. The
    real value sits in a screen-reader-only span, and the strips are `aria-hidden`.
  - The `bg-hero-chip` circle drifts slowly.
  - Changing a tick rolls the number again.
- Cycle bar: the 36 segments fill in left to right after load. Today's segment pulses.
- Due before payday: about 3.2s after load the demo ticks Birthday, and about 3s later it unticks
  it. This runs once, and stops for good as soon as the visitor ticks anything.

**Reveal rule (below the hero).** Nothing below the hero animates in until the visitor has
scrolled once (wheel, touch, scroll, or a scroll key). After that, each block reveals when it is in
view: once it has come above the bottom 12% of the screen, so it never finishes before the visitor
gets to it. Motion `useInView` with `once` (as the Defiance site's `Reveal` does), plus a shared
"has scrolled" flag. Reduced motion shows everything at once.

**How it works** (`HowItWorks`). The carousel, its buttons and `useCarousel` are removed.

- The eyebrow pill and Get started fade up. The heading words blur-fade in, with "one tap" in
  accent.
- Below the heading, an `<ol>` of the five steps (same titles and text as now). Each row has:
  - a 44px number node: grey and scaled to 0 until revealed, then accent (green for step 5) with a
    slight overshoot;
  - a card: title and text on the left, and a 112px-tall preview on the right (the preview wraps
    below on a phone).
- Order: the steps wait until the heading has finished (about 1.1s), then reveal one after
  another, about 320ms apart, as each comes into view.
- Connector: each row draws its own half-line from its node to its top and bottom edges, so the
  line starts at 1 and ends at 5 whatever the card heights. The grey track shows with its step. The
  accent fill draws down to the next node as that step reveals.
- Previews (decorative, `aria-hidden`):
  1. **Pay:** Weekly, Fortnightly, Four-weekly and Monthly chips. Monthly turns accent.
  2. **Your accounts:** Current account £2,340.00 and Savings £4,200.00 (income colour) slide in.
  3. **Regular payments:** Rent 1st £950.00, Council tax 1st £148.00 and Salary 28th +£2,450.00
     (income colour) slide in. Each row has an initial tile.
  4. **Coming up:** a week strip from M 19 to S 25, where Tue 20 turns accent. Then a "Birthday ·
     Tue 20 Oct, £75.00" row (expense colour) slides in with an accent left edge.
  5. **Review:** Pay Monthly, Accounts 2 and Payments 6 tiles, each with a green tick that pops in.
     Then a "Start your first cycle" pill.

**Features** (`Features`). The heading blur-fades word by word. Cards rise in, staggered by
column, and lift 6px on hover. Same titles, text and grid spans as now.

1. **Payday cycles** (accent card, spans 2 columns and 2 rows):
   - a 132px ring that sweeps round in a loop, with "28 days to go" in the middle;
   - the existing "It's payday" checklist, whose rows slide in and whose ticks pop.
2. **Forecast:** an SVG line from Nov to Apr draws in, with a gradient area under it. An end dot
   and an "April · £5,880" tip pop in at the end. This replaces the bars.
3. **Accounts:** a split bar grows in: Current, Savings, and Owed in the expense colour. A
   "+£18.42" interest pill pops next to Savings. The legend reads Current, Savings, Owed.
4. **Debts:** two payoff bars grow in: "Card, Paid off Jun" and "Car loan, Paid off 2028".
5. **Reminders:** the bell rings every few seconds. Below it, a stack of reminder rows cycles every
   2.8s: Interest added (New), Car insurance renews (Coming up) and Netflix price rise (New). The
   rows come from the existing tag classes.
6. **Payment history:** three Netflix rows (October, September, August) slide in. October's amount
   flips between £10.99 and £12.99, with a "Price rise" tag. The rows keep the real Netflix logo
   through `LetterIcon`.

**Closing band** (`StartBand`). It rises in, and its circle drifts.

**Buttons.** The landing's solid buttons lift 2px on hover and brighten slightly, and a white
sheen sweeps across them (1.4s). There is no glow.

**Footer** (`LandingFooter`). Its content is unchanged, but it has no background: just a top
hairline border, so the backdrop shows through.

## Data and API

None. The new `signedout` mock scenario in `src/dev/mockClient.ts` leaves the session empty, so
`/` shows the landing page in mock mode.

## Stages

1. **Motion and backdrop** (app):
   - Add the `motion` dependency.
   - Add `landingMotion.ts` with the springs and eases, and a `useHasScrolled` hook.
   - Wrap `Landing` in `MotionConfig`, and add `LandingBackdrop`.
   - Make the header and footer transparent, with the header entrance.
   - Add the `signedout` mock scenario.
2. **Hero** (app):
   - Headline words, pen underline and staggered rises.
   - Odometer, drifting circle, cycle bar fill and the once-only auto tick in `useDueDemo` /
     `HeroDemo`.
   - Sheen button classes.
3. **How it works** (app):
   - The timeline with ordered reveals and per-row connectors, and the five previews (one
     component each).
   - Remove `useCarousel`.
4. **Features and band** (app):
   - Animated bento cards (split into one component each) and the heading.
   - The band reveal.
5. **Tests** (app): update `Landing.test.tsx` for the timeline, and cover the auto tick stopping
   once touched.

## Acceptance criteria

- **AC1** In dark and light theme, the page shows one continuous backdrop. The header and footer
  have no panel colour of their own, only a hairline border. Nothing scrolls sideways at 375px.
- **AC2** On load, the headline words blur-fade in, "payday." is the text colour, and the accent
  underline draws under it.
- **AC3** Free to spend rolls to £9,185.00. Ticking Mortgage rolls it to £9,935.00. Screen readers
  hear the value as text, not the digit strips.
- **AC4** With no interaction, Birthday ticks itself at about 3s and unticks about 3s later. If the
  visitor ticks or unticks anything first, the auto tick never runs (or stops) and their choice
  stays.
- **AC5** Below the hero, nothing animates in before the first scroll, even when it is already on
  screen.
- **AC6** How it works is a vertical list of the five steps (Pay, Your accounts, Regular payments,
  Coming up, Review), each with its preview. There is no carousel, no Previous or Next buttons and
  no sideways scroll.
- **AC7** The steps reveal only after their heading has finished, one after another. The connector
  starts at step 1's node and ends at step 5's, and its accent fill reaches each node as that step
  reveals.
- **AC8** Features shows the six cards with the titles and text above. Each animates when it scrolls
  into view, and the Reminders rows cycle.
- **AC9** With reduced motion on, every section shows its finished state at once, with no movement.
  The demo still works by tapping.
- **AC10** Header links, Create account and Sign in (header, hero, band, footer), Get started and the
  footer links go where they do today.
- **AC11** The phone header matches today's app: logo plus an outlined Sign in, nothing wrapping.

## QA notes

- At 375px, check that the step previews wrap under their text, the Features cards are a single
  column with nothing overflowing, and the odometer fits.
- Light theme: check the backdrop, grain and haze read as subtle, and the accent cards keep white
  text.
- Keyboard: tab through the header, hero, demo checkboxes, Get started, band and footer. Focus
  rings must be visible over the backdrop.
- A tall desktop screen (1440×2000), where How it works is on screen at load: AC5 must still hold.
- Leaving and coming back to `/` must not throw (timers are cleared on unmount).

## Screenshots

`npm run start:mock` with `?mock=signedout`. Full-page shots are taken after scrolling to the bottom
so every reveal has run (or with reduced motion, which shows the finished state).

| Shot                  | Route | Mock scenario | Viewport | Theme | Steps                       |
| --------------------- | ----- | ------------- | -------- | ----- | --------------------------- |
| landing-desktop-dark  | /     | signedout     | desktop  | dark  | full page, reduced motion   |
| landing-hero-dark     | /     | signedout     | desktop  | dark  | wait 2.5s (hero animations) |
| landing-mobile-dark   | /     | signedout     | mobile   | dark  | full page, reduced motion   |
| landing-desktop-light | /     | signedout     | desktop  | light | full page, reduced motion   |
| landing-hero-mobile   | /     | signedout     | mobile   | dark  | wait 2.5s                   |

## Open questions

None.

## Decisions

- 2026-12-14: The page follows the active theme (dark and light), built from tokens, rather than
  always being dark.
- 2026-12-14: Use `motion` (motion/react), as in the Defiance and F1 repos, rather than CSS plus a
  hand-written in-view hook.
- 2026-12-14: The user waived the spec approval checkpoint for this run.
- Earlier canvas decisions, all from the user:
  - The header is not sticky.
  - "payday." is white with a purple underline.
  - There is no grid in the backdrop, and no glow on buttons, only a slow sheen.
  - The steps are a vertical timeline, never a sideways carousel.
  - Below-hero content appears only after the visitor scrolls.
