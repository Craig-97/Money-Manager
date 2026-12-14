# Landing first-screen reveal, and motion on sign in and register

Status: Built
Branch: `feature/auth-motion` (app)

## Why

On a tall screen the landing page's How it works heading and first steps sit on the first screen
but stay hidden until the visitor scrolls, so the page looks unfinished. The sign in and register
screens look flat next to the new landing page, and register's journey doesn't match the
landing's timeline.

## Scope

In:

- Landing: sections already on the first screen reveal by themselves once the hero settles.
- Sign in, register (and forgot password, which shares the layout, panel, journey and hero card):
  landing's backdrop, drifting panel circles, panel content rising in, journey as a vertical
  timeline, mobile hero card rising in, slow sheen on the main buttons.

Out (not this time):

- Any motion on the form itself: it shows at once and never moves.
- The odometer or other landing demos on the auth screens.
- The motion library on the auth screens: their motion is CSS only, to keep it out of their bundle.

## How it works

Matches the canvas boards "Landing page · first screen reveals on load", "Sign in" and "Register"
(desktop and phone).

**Landing.** About 0.8s after the page shows (once the hero text and cards are in, without waiting for the underline), any section
part already in view reveals as it does today on scroll: the How it works heading, then each step
that is on screen, one after another, then any feature cards on screen. Anything below the fold
still waits until it scrolls into view. Scrolling before then reveals at once, as now.

**Auth backdrop.** Behind the page, the landing's soft light from the top centre and its film
grain. No accent haze. Built from the theme's text colour, so it suits dark and light.

**Brand panel (from 980px).** The panel's two circles drift slowly (about 14s and 11s, out of
step). On load the panel's heading rises in over about 0.5s, its lead follows, then its cards
(sign in's figures, register's and forgot password's journey rows) one after another.

**Journey.** A vertical timeline: each step's number sits on a line that joins the numbers. The
current step's row is highlighted, with its tag (Now, Done) as a solid pill; other tags (Next,
Optional) stay as muted text. Finished steps' numbers and the current one are solid; upcoming ones
are faint (or outlined when `ticked`, with finished ones showing a tick, as now). The line between
finished steps is solid, the rest faint, and each segment draws down as its row arrives.

**Mobile hero card** (sign in, forgot password) rises in on load.

**Buttons.** Sign in's and register's submit buttons and the "Create account" alternative get the
landing's sheen: a slow light sweep and a small lift on hover, no glow.

**Reduced motion.** Everything shows in place with no movement.

## Data and API

None.

## Stages

1. **Landing first-screen reveal** (app): the reveal gate in `src/pages/Landing/hooks` opens when
   the hero has settled or on the first scroll; tests.
2. **Shared backdrop and sheen** (app): move the top glow and grain into a shared `PageBackdrop`
   (`src/components/ui`), used by `LandingBackdrop`; move `sheenClasses` next to `buttonVariants`.
3. **Auth motion** (app): `AuthLayout` backdrop and drifting circles, `AuthPanel` rise, `Journey`
   timeline, `HeroCard` rise, sheen on the auth buttons; CSS keyframes in `src/styles/index.css`.

## Acceptance criteria

- **AC1** Landing at 1440×1600: without scrolling, the How it works heading and the steps on
  screen reveal in order after about 0.8s; steps below the fold don't until scrolled to.
- **AC2** Landing at 1440×900: nothing below the hero reveals before a scroll (the heading is
  below the fold), and scrolling reveals as before.
- **AC3** Sign in, register and forgot password show the landing's top glow and grain, with no
  accent haze, in dark and light.
- **AC4** From 980px the panel's circles drift and its heading, lead and cards rise in on load;
  the form and its fields are visible and still from the first frame.
- **AC5** Register's and forgot password's journeys are vertical timelines with numbers joined by
  a line; tags Now, Done, Next and Optional still show; the current step keeps `aria-current`.
- **AC6** At 375px the sign in hero card rises in; nothing scrolls sideways.
- **AC7** Submit and "Create account" buttons show the sheen on hover, with no glow.
- **AC8** With reduced motion nothing moves and everything is shown.
- **AC9** No motion library code is loaded on the auth routes.

## QA notes

- Tab through the auth forms right after load: focus is never on something invisible.
- Register after creating the account (Done/Next tags), forgot password after sending (ticked).
- Light theme: the panel is dark there; the pill and line must still read.
- 375px: long journey text wraps.

## Screenshots

| Shot            | Route            | Mock scenario | Viewport  | Theme | Steps              |
| --------------- | ---------------- | ------------- | --------- | ----- | ------------------ |
| sign-in         | /sign-in         | signedout     | desktop   | dark  | wait 1.5s          |
| sign-in-light   | /sign-in         | signedout     | desktop   | light | wait 1.5s          |
| sign-in-mobile  | /sign-in         | signedout     | mobile    | dark  | wait 1.5s          |
| register        | /register        | signedout     | desktop   | dark  | wait 1.5s          |
| register-mobile | /register        | signedout     | mobile    | dark  |                    |
| forgot-password | /forgot-password | signedout     | desktop   | dark  | wait 1.5s          |
| landing-tall    | /                | signedout     | 1440×1600 | dark  | wait 4s, no scroll |

## Open questions

None.

## Decisions

- 2026-12-14: The user approved the canvas boards and asked to build them, skipping the spec
  checkpoint.
- 2026-12-14: The auth backdrop uses the landing's neutral top glow, not the accent haze (user).
- 2026-12-14: On the landing, whatever is on the first screen reveals without a scroll; the rest
  waits for scrolling (user).
