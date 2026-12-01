# StealthBridge design

The original dark StealthBridge brand (`a6b3a26`, tokens `6b2d310`), rebuilt on Tailwind 4 `@theme` tokens and a small `sb-*` component layer in `src/app/globals.css`. Dark only.

## Colour

| Token | Value | Use |
| --- | --- | --- |
| canvas | `#031419` | page background |
| surface / -2 / -3 | `#092129` / `#0e2f37` / `#133a43` | panels, raised rows, inputs |
| line / line-strong | `rgba(210,255,248,.12)` / `.2` | hairlines |
| ink / ink-2 / ink-3 | `#eaf9f6` / `#a3c2c1` / `#86a9a8` | text; ink-3 only at 12px+ labels (AA) |
| mint / mint-strong | `#80f6db` / `#b5fbea` | primary action, **private** |
| public | `#f5cf86` | **public** on Stellar |
| pending | `#8cc8f5` | in progress |
| paper | `#e9f5ef` | the one light section |

Colour carries meaning but never alone: every badge and receipt row also says it in words.

## Type

Inter Tight (display, 600–650), Inter (UI, tabular figures), JetBrains Mono (addresses, hashes; 13px+, middle-truncated with copy). All via `next/font`.

| Style | Size | Line height | Tracking |
| --- | --- | --- | --- |
| `.sb-display` | clamp(44px, 6.4vw, 96px) | 0.98 | -0.04em |
| `.sb-h1` | clamp(32px, 3.2vw, 44px) | 1.08 | -0.03em |
| `.sb-h2` | clamp(30px, 3.6vw, 56px) | 1.06 | -0.03em |
| `.sb-h3` | 22–24px | 1.2 | -0.01em |
| `.sb-lead` | 18px, 60ch | 1.65 | 0 |
| `.sb-body` | 16px, 65ch | 1.6 | 0 |
| `.sb-kicker` / labels | 12px uppercase | — | 0.12em |
| `.sb-amount-lg` / `.sb-amount` | 40px / 16px tabular | — | — |

Nothing renders under 12px (tested).

## Layout

Containers 1200px (`.sb-container`), 1400px for hero art (`.sb-container-hero`). Gutters 24px mobile, 5vw desktop. 8px spacing scale. Sections 112px desktop, 72px mobile. App: 264px sidebar at ≥1024px, bottom tab bar below. One primary action per view; no nested cards.

## Components

`src/components/ui/`: Button (primary, secondary, ghost, danger; loading), AmountInput, AddressDisplay / AddressInput (copy, paste), Badge (private, public, pending, failed), Stepper, Receipt (every row says who can see it), ActivityRow, Skeleton / LoadingPanel / EmptyState / ErrorState (retry). Shell: `site-shell.tsx`, `app-shell.tsx`.

## Motion

GSAP 3 with `@gsap/react` `useGSAP`, inside `gsap.matchMedia("(prefers-reduced-motion: no-preference)")` (`src/components/site/use-site-motion.ts`):

- Hero intro once (~1.2s): kicker, headline lines (stagger 0.08, `expo.out`), lead, buttons; board settles; routes draw; one dot per route.
- Below the fold: `ScrollTrigger.batch` reveal once (opacity, y 24→0, 0.6s).
- One ambient loop (headline accent tint), paused off-screen.
- Transform and opacity only. Hero text is visible without JavaScript (the `js-motion` class is added pre-paint, with a CSS fail-safe at 2.5s).
- Reduced motion: final state, nothing hidden.
- App: 150–250ms micro-interactions and a page enter fade; proof progress is shown honestly.

## Rules

Every privacy statement must be true. Deposits and withdrawals are public. No fake data, no simulated success, no "sent" before the chain confirms.
