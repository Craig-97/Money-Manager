# Sticky landing header

Status: Built
Branch: `feature/sticky-landing-header` (app)

## Why

The landing page is long, and its header scrolls away with the hero. Keeping it in view means a
visitor can sign in, create an account or jump between sections from anywhere on the page.

## Scope

In:

- The landing page's header stays at the top of the screen while the page scrolls.
- "How it works" and "Features" stop below the header rather than under it.

Out (not this time):

- Highlighting the current section in the nav, hiding the header on scroll down, a mobile menu.
- Headers on any other page.

## How it works

- Desktop and mobile: `LandingHeader` sticks to the top of the screen. Its links, labels,
  hairline and slide-down on load don't change. On desktop it slims from 93px to 77px, now that
  it's always on screen; on mobile it stays 69px.
- It gets the page's background colour at 95% opacity with a blur, so what scrolls under it doesn't
  clash with the links. 95% rather than 80%: in light mode the muted links over the black cards
  have 3.5:1 contrast at 80% and 4.9:1 at 95% (the minimum is 4.5:1).
- In-page links and keyboard focus leave room for the header: scroll padding of 84px on mobile and
  96px on desktop, set on the page's root by `useSmoothScroll` only while the landing page is open.
- Opening `/#how` or `/#features` goes straight to that section. The page shows too late for the
  browser to do it, so a small hook (`useOpenAtSection`) does.
- Tabbing to the header's links leaves the page where it is.
- The logo still scrolls to the very top.
- Links from one page to another start the new page at its top, as the header's Sign in and Create
  account can now be used from anywhere down the page. Back and forward still return to where you
  were. `useWindowTopOnNavigate`, in `RootLayout`, does this for every page that scrolls the window,
  and replaces the Privacy page's own version.

## Data and API

None.

## Stages

1. **Sticky header** (app): `LandingHeader.tsx` (sticky, background, blur), `useSmoothScroll.ts`
   (scroll padding), `useOpenAtSection.ts` (opening at a section), and tests, including that
   the padding is there on the landing page and gone after it.
2. **New pages start at the top** (app): `useWindowTopOnNavigate`, used in `RootLayout.tsx`, with
   tests; `Privacy.tsx` drops its own version.

## Acceptance criteria

- **AC1** At any scroll position on the landing page, the header is at the top of the screen, above
  the page's content, at 1440px and 375px.
- **AC2** "How it works" and "Features" in the header bring their section's heading fully into view
  below the header. Opening `/#how` or `/#features` at 375px does too.
- **AC3** The header's text has at least 4.5:1 contrast over any part of the page, dark and light.
- **AC4** The logo returns to the very top.
- **AC5** Leaving the landing page removes the smooth scrolling and the scroll padding.
- **AC6** No sideways scroll at 375px, and with reduced motion the header is there with no slide.
- **AC7** Sign in, Create account and Privacy open at their top from any scroll position on the
  landing page, and going back returns to that position.

## QA notes

Tab backwards up the page: focused links and the demo's checkboxes aren't hidden under the header.
Hover lift on cards passing under the header. Short landscape phones.

## Real app check

No: layout and styling only.

## Screenshots

| Shot                           | Route | Mock scenario | Viewport | Theme | Steps                       |
| ------------------------------ | ----- | ------------- | -------- | ----- | --------------------------- |
| landing-top-desktop            | /     | signedout     | desktop  | dark  |                             |
| landing-how-desktop            | /     | signedout     | desktop  | dark  | click "How it works"        |
| landing-features-desktop-light | /     | signedout     | desktop  | light | click "Features"            |
| landing-hero-desktop-light     | /     | signedout     | desktop  | light | scroll the black card under |
| landing-scrolled-mobile        | /     | signedout     | mobile   | dark  | scroll past the hero        |
| landing-scrolled-mobile-light  | /     | signedout     | mobile   | light | scroll past the hero        |

## Open questions

None.

## Decisions

- 2026-12-21: The desktop header slims from 93px to 77px. Mobile stays at 69px.
- 2026-12-21: Fix pages opening part-scrolled from the landing page here too (AC7), found in QA.
