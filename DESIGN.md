---
name: StealthBridge
description: Private stablecoin payments on Stellar, proven by the ledger.
colors:
  ledger-ink: "#0f1c24"
  ledger-ink-hover: "#183139"
  harbour-teal: "#0d7867"
  harbour-teal-deep: "#0a5d50"
  harbour-teal-wash: "#e4f2ee"
  night-navy: "#0a1a24"
  night-navy-raised: "#132b38"
  sea-glass-mint: "#7ff0d4"
  cool-canvas: "#f5f7f8"
  paper-white: "#ffffff"
  mist-surface: "#f0f3f5"
  hairline: "#e1e7eb"
  hairline-strong: "#c9d3d9"
  slate-ink-2: "#43555f"
  slate-ink-3: "#6c7d86"
  confirmed-green: "#15784e"
  public-amber: "#96580a"
  failed-red: "#b42820"
  info-blue: "#1f5ea6"
  dark-canvas: "#0b1720"
  dark-surface: "#11222d"
  dark-ink: "#e8f2f0"
  dark-teal: "#5fe3c3"
typography:
  display:
    fontFamily: "IBM Plex Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.5rem, 1.6rem + 3.4vw, 4rem)"
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: "-0.032em"
  headline:
    fontFamily: "IBM Plex Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.75rem, 1.2rem + 1.6vw, 2.375rem)"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.024em"
  page-title:
    fontFamily: "IBM Plex Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "IBM Plex Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.012em"
  body:
    fontFamily: "IBM Plex Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "IBM Plex Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.4
  money:
    fontFamily: "IBM Plex Sans, Helvetica Neue, Arial, sans-serif"
    fontWeight: 500
    letterSpacing: "-0.01em"
    fontFeature: "\"tnum\" 1"
  id:
    fontFamily: "IBM Plex Mono, ui-monospace, Menlo, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
rounded:
  sm: "8px"
  md: "10px"
  lg: "14px"
  pill: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "24px"
  "6": "32px"
  "7": "48px"
  "8": "72px"
components:
  button-primary:
    backgroundColor: "{colors.ledger-ink}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.sm}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.ledger-ink-hover}"
  button-secondary:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ledger-ink}"
    rounded: "{rounded.sm}"
    padding: "0 20px"
    height: "44px"
  input:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ledger-ink}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "46px"
  card:
    backgroundColor: "{colors.paper-white}"
    rounded: "{rounded.lg}"
    padding: "24px"
  status-badge:
    backgroundColor: "{colors.harbour-teal-wash}"
    textColor: "{colors.harbour-teal}"
    rounded: "{rounded.pill}"
    padding: "2px 10px"
  app-sidebar:
    backgroundColor: "{colors.night-navy}"
    textColor: "{colors.sea-glass-mint}"
---

# Design System: StealthBridge

## Overview

**Creative North Star: "The Clear Ledger"**

StealthBridge looks like a well-kept ledger: calm, exact and evidence-led. Every surface is there to answer what is moving, to whom, for how much, and what proves it. Hierarchy comes from size, weight and ruled structure, not from colour or decoration. The one accent, harbour teal, marks what is verified, active or actionable, and its rarity is what makes it mean something.

The public pages persuade by showing the real product (the receipt that says what was private and what was public) rather than mood imagery. The app is quiet and dense enough to scan. Navy chrome frames the work and white or deep-slate surfaces hold it. Light and dark themes are equal citizens, both driven by the same semantic tokens.

Motion is rare and purposeful. Each marketing page has one hero entrance; everything else is feedback to the person's action: a button press, an underline drawing, a surface lifting 2px. Reduced motion removes the entrance entirely.

**Key Characteristics:**
- One typeface family (IBM Plex Sans), with Plex Mono reserved for addresses, IDs and hashes.
- Amounts in tabular figures; addresses truncated in the middle (`GAAACA…7JZX`).
- Ruled lists and definition rows instead of grids of identical cards.
- One accent colour; status colours only for status.
- Tight, precise radii (8/10/14px). Pills only for small badges.

## Colors

A cool, low-chroma slate-and-navy base with a single teal accent and semantic status colours.

### Primary
- **Ledger Ink**: the primary action fill in light mode (Sign in, Continue, Approve) and the main text colour. Primary buttons are ink, not teal, so the accent stays reserved for meaning.
- **Harbour Teal**: links, active navigation, verified and confirmed states, focus rings, step markers. In dark mode it becomes **Dark Teal** and also fills primary buttons, with near-black text on top.
- **Harbour Teal Wash**: the soft background behind active nav items, selected rows and teal badges.

### Secondary
- **Night Navy / Night Navy Raised**: the app sidebar and dark chrome. Text on navy uses the light navy text colour; the accent on navy is **Sea-Glass Mint**, which is used only on navy because it fails contrast on light surfaces.

### Neutral
- **Cool Canvas**: the page background in light mode.
- **Paper White**: cards, inputs and raised panels.
- **Mist Surface**: section bands, segmented controls and hover fills.
- **Hairline / Hairline Strong**: dividers, card borders, input borders.
- **Slate Ink 2 / Slate Ink 3**: secondary text and metadata. Slate Ink 3 is the floor for readable text; don't go lighter.
- **Dark Canvas / Dark Surface / Dark Ink**: the dark-theme equivalents of canvas, surface and ink.

### Status
- **Confirmed Green**: confirmed on Stellar.
- **Public Amber**: "public on Stellar" and in-progress states.
- **Failed Red**: failed payments and errors.
- **Info Blue**: encrypted-at-rest and informational notes.

Each status has a soft tint for its badge background.

### Named Rules
**The One Accent Rule.** Teal means verified, active or actionable. It is never decoration, never a second colour in a headline, never a background wash behind a hero.

**The Status Means Status Rule.** Green, amber, red and blue appear only on status badges, notes and validation. A privacy label always uses its fixed colour: protected teal, encrypted blue, public amber, unavailable grey.

## Typography

**Body and display font:** IBM Plex Sans (self-hosted with Next.js font loading and a size-matched fallback).
**Data font:** IBM Plex Mono, only for Stellar addresses, contract IDs, transaction hashes and code.

**Character:** Plex is engineered and neutral with unusually clear numerals, which suits a product where amounts and addresses must be read correctly the first time.

### Hierarchy
- **Display** (600, clamp 40–64px, 1.04): the marketing hero headline only, one per page.
- **Headline** (600, clamp 28–38px, 1.15): marketing section titles.
- **Page title** (600, 28px, 1.2): the title of each app screen.
- **Title** (600, 18px, 1.35): card, panel and list-item titles.
- **Body** (400, 16px, 1.6): reading text. Paragraphs are capped around 60–65ch.
- **Label** (500, 14px): form labels, nav, buttons, dense rows.
- **Metadata** (400, 13px): timestamps, captions, hints. Never smaller than 13px.
- **Money:** tabular figures (`.sb-money`), with the asset code smaller and in a muted colour beside it.
- **ID:** Plex Mono at 0.92em (`.sb-id`).

### Named Rules
**The No Eyebrow Rule.** No small uppercase label above a heading. If a heading needs context, the heading itself names it.

**The Real Sequence Rule.** Numbers ("Step 1") only on content that is genuinely ordered. Everything else is unnumbered.

**The Mono Means Machine Rule.** Monospace marks machine identifiers only, never decorative labels.

## Layout

- **Public pages:** a 72rem (1152px) centred container with 20px gutters on mobile and 32px from `md`. Sections breathe at 80px (mobile) and 112px (desktop) vertical padding and alternate canvas and raised-surface bands. The hero fills the first screen on desktop. Longer content uses a two-column split: the section heading on the left and a ruled list on the right.
- **App:** a fixed navy sidebar on desktop, with a top bar holding the theme toggle, network chip, account chip and sign-out. On mobile it becomes a bottom tab bar (Home, Send, Activity, Accounts, More). Content sits in a ~1080px column. Forms and their explanation panels sit side by side on desktop and stack on mobile.
- **Spacing:** a 4px base, with steps 4, 8, 12, 16, 24, 32, 48 and 72.
- **Responsive:** no horizontal scroll at any width. On small screens, primary CTAs go full width.

## Elevation & Depth

Mostly flat, with tonal layering. Depth comes from canvas → surface → surface-2 steps and hairline borders. Shadows are rare and soft.

### Shadow Vocabulary
- **Rest** (`0 1px 2px rgba(15,28,36,.05)`): the default card lift.
- **Raised** (`0 10px 28px -12px rgba(15,28,36,.18), 0 2px 6px rgba(15,28,36,.04)`): the hero product card and popovers.
- **Floating** (`0 28px 70px -28px rgba(10,26,36,.45)`): dialogs only.

### Named Rules
**The One Elevation Rule.** A card has one level of lift. Nested panels inside it use a border or a surface tint, never another shadow.

## Shapes

Precise, gently rounded corners suited to a financial tool:
- 8px on buttons, inputs and segmented-control items;
- 10px on inner panels, rows and inputs;
- 14px on cards.

Full pills are reserved for small status badges, chips and the avatar. Borders are 1px hairlines. Focus is a 2px teal outline offset by 2px.

## Components

### Buttons
- **Shape:** 8px radius, 44px tall (34px small, 50px large).
- **Primary:** Ledger Ink fill with white text in light mode; Dark Teal fill with near-black text in dark mode.
- **Secondary:** white fill, ink text, strong hairline border.
- **Ghost:** transparent with muted text, gaining a mist fill on hover.
- **Feedback:** colour changes over 150ms. Pressing scales to 0.98 (removed under reduced motion). Disabled buttons drop to low contrast and ignore hover.
- **Labels:** a verb and an object ("Connect a wallet", "Send privately"). A trailing arrow icon only on the main forward action.

### Inputs / Fields
- **Style:** white fill, 46px tall, 10px radius, strong hairline border, 16px text (so iOS doesn't zoom).
- **Labels:** always visible above the field, with a hint below in 13px muted text.
- **Focus:** a teal border and the 2px focus ring.
- **Error:** the message in red under the field, and focus moves to the first error. Input is kept after an error.

### Cards / Containers
- **Shape and fill:** 14px radius, white fill, hairline border, Rest shadow, 24px padding.
- **Linked cards:** the surface lifts 2px on hover; the click target stays put.

### Status badges
Pill-shaped, 12–13px, weight 600, with a soft tint background and matching text. Badges sometimes start with a 6px dot. Labels used: Confirmed, Submitted, Failed, Public, Hidden, Being built, Example.

### Navigation
- **Public header:** sticky and translucent, with the brand, four section links on the single public page (How it works, What's private, Who it's for, Questions), the theme toggle and one primary "Sign in". On mobile, the links collapse into a menu button.
- **App sidebar:** navy. The active item gets a raised navy fill with a mint icon (no side stripe).

### Private payment receipt (signature)
The defining surface:
- the amount in large tabular figures, with the asset code muted;
- a ruled definition list where every row says who can see it: recipient and amount ("Only you and the recipient"), your address ("Public on Stellar");
- deposits and withdrawals marked Public, in-pool transfers marked Hidden.

When used as marketing evidence it is labelled "Example".

### Ruled list (signature)
Two-column definition rows separated by hairlines: term in semibold ink on the left, explanation in muted body text on the right. Used for principles, roadmap, FAQ (as disclosures) and privacy facts, in place of icon-card grids.

## Do's and Don'ts

### Do:
- **Do** show the real product UI as the visual on public pages, labelled "Example" when populated with sample data.
- **Do** set every amount in tabular figures and every address in Plex Mono, truncated in the middle.
- **Do** label availability on every capability (on Testnet, being built, or planned) and say what each step makes public.
- **Do** use the semantic tokens (`--sb-*`) for every colour, so light and dark themes stay in step.
- **Do** keep one authored motion moment per page, and remove it under reduced motion.

### Don't:
- **Don't** put an uppercase eyebrow label above a heading, or colour one phrase of a headline.
- **Don't** join metadata with middle dots ("A · B · C") on customer screens; use separate elements or sentences.
- **Don't** build sections from identical icon cards, or number items that aren't a sequence.
- **Don't** fade sections in on scroll.
- **Don't** use Sea-Glass Mint on light surfaces, or teal as decoration.
- **Don't** hard-code hex colours in components; they break the dark theme.
- **Don't** show engineering detail (XDR, nonces, contract internals) on customer screens outside "Advanced details".
