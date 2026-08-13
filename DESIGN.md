---
version: alpha
name: Tameng-Design-System
description: Design system for Tameng — an Indonesian PRD + security Build Pack generator for AI-built apps. Sentry-inspired dual-polarity system: deep violet-midnight canvas for hero/feature/marketing surfaces, white canvas for wizard, pricing, and dense reference content. Electric lime is used ONLY as a typographic highlight for "safe/protected" keywords; hot pink marks "danger/breach" moments. Open-source fonts only: Space Grotesk (display), Rubik (UI), JetBrains Mono (code). No other accent colors on the marketing canvas.

colors:
  primary: "#150f23"
  ink-deep: "#1f1633"
  on-primary: "#ffffff"
  accent-lime: "#c2ef4e"
  accent-lime-deep: "#a8d53a"
  accent-pink: "#fa7faa"
  accent-violet: "#6a5fc1"
  accent-violet-deep: "#422082"
  accent-violet-mid: "#79628c"
  surface-canvas-dark: "#1f1633"
  surface-night: "#150f23"
  surface-raised-dark: "#241a3d"
  surface-canvas-light: "#ffffff"
  surface-soft-light: "#f8f7fb"
  surface-press-light: "#f0f0f0"
  hairline-violet: "#362d59"
  hairline-cool: "#cfcfdb"
  hairline-cloud: "#e5e7eb"
  ink: "#1f1633"
  ink-press: "#1a1a1a"
  on-dark: "#ffffff"
  on-dark-muted: "#bdb8c0"
  on-dark-faint: "#3f3849"
  on-light-muted: "#625b71"
  semantic-safe: "#c2ef4e"
  semantic-danger: "#fa7faa"
  ring-focus: "#9dc1f5"

typography:
  display-hero:
    fontFamily: "Space Grotesk, Rubik, system-ui, sans-serif"
    fontSize: 88px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.5px
  display-large:
    fontFamily: "Space Grotesk, Rubik, system-ui, sans-serif"
    fontSize: 60px
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: -0.3px
  heading-xl:
    fontFamily: "Rubik, -apple-system, system-ui, sans-serif"
    fontSize: 30px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0
  heading-lg:
    fontFamily: "Rubik, system-ui, sans-serif"
    fontSize: 27px
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: 0
  heading-md:
    fontFamily: "Rubik, system-ui, sans-serif"
    fontSize: 24px
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: 0
  heading-sm:
    fontFamily: "Rubik, system-ui, sans-serif"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: 0
  body-lg:
    fontFamily: "Rubik, system-ui, sans-serif"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 2.0
    letterSpacing: 0
  body-strong:
    fontFamily: "Rubik, system-ui, sans-serif"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: 0
  body-md:
    fontFamily: "Rubik, system-ui, sans-serif"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: 0
  eyebrow:
    fontFamily: "Rubik, system-ui, sans-serif"
    fontSize: 15px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0.2px
  button-cap:
    fontFamily: "Rubik, system-ui, sans-serif"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 1.14
    letterSpacing: 0.2px
  button-cap-light:
    fontFamily: "Rubik, system-ui, sans-serif"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.29
    letterSpacing: 0.2px
  caption:
    fontFamily: "Rubik, system-ui, sans-serif"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.43
    letterSpacing: 0
  micro-cap:
    fontFamily: "Rubik, system-ui, sans-serif"
    fontSize: 10px
    fontWeight: 600
    lineHeight: 1.8
    letterSpacing: 0.25px
  code:
    fontFamily: "JetBrains Mono, Menlo, Monaco, Consolas, monospace"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0
  code-strong:
    fontFamily: "JetBrains Mono, Menlo, Monaco, Consolas, monospace"
    fontSize: 15px
    fontWeight: 700
    lineHeight: 1.6
    letterSpacing: 0

rounded:
  xs: 4px
  sm: 6px
  md: 8px
  lg: 10px
  xl: 12px
  xxl: 18px
  full: 9999px

spacing:
  xxs: 2px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  xxl: 32px
  section: 96px

components:
  button-primary-on-light:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button-cap}"
    rounded: "{rounded.md}"
    padding: 12px 16px
  button-primary-on-dark:
    backgroundColor: "{colors.on-primary}"
    textColor: "{colors.ink-deep}"
    typography: "{typography.button-cap}"
    rounded: "{rounded.md}"
    padding: 12px 16px
  button-ghost-on-dark:
    backgroundColor: "{colors.on-dark-faint}"
    textColor: "{colors.on-dark}"
    typography: "{typography.button-cap-light}"
    rounded: "{rounded.xl}"
    padding: 8px
  button-ghost-on-light:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    borderColor: "{colors.hairline-cool}"
    typography: "{typography.button-cap-light}"
    rounded: "{rounded.xl}"
    padding: 8px 16px
  button-disabled:
    backgroundColor: "{colors.hairline-cloud}"
    textColor: "{colors.on-dark-muted}"
    typography: "{typography.button-cap}"
    rounded: "{rounded.md}"
    padding: 12px 16px
  keyword-chip-lime:
    backgroundColor: "{colors.accent-lime}"
    textColor: "{colors.ink-deep}"
    rounded: "{rounded.xs}"
    padding: 0 12px
    note: "WRAPS A SINGLE KEYWORD INSIDE A DISPLAY HEADLINE ONLY. Never a button background. Never body text."
  keyword-chip-pink:
    backgroundColor: "{colors.accent-pink}"
    textColor: "{colors.ink-deep}"
    rounded: "{rounded.xs}"
    padding: 0 12px
    note: "WRAPS A DANGER WORD (hack, bocor, retas) INSIDE A DISPLAY HEADLINE. Use to dramatize the threat we prevent."
  pill-neutral-dark:
    backgroundColor: "{colors.surface-night}"
    textColor: "{colors.on-primary}"
    typography: "{typography.caption}"
    rounded: "{rounded.xs}"
    padding: 4px 8px
  badge-safe:
    backgroundColor: "{colors.accent-lime}"
    textColor: "{colors.ink-deep}"
    typography: "{typography.micro-cap}"
    rounded: "{rounded.full}"
    padding: 2px 8px
  badge-danger:
    backgroundColor: "{colors.accent-pink}"
    textColor: "{colors.ink-deep}"
    typography: "{typography.micro-cap}"
    rounded: "{rounded.full}"
    padding: 2px 8px
  text-input:
    backgroundColor: "{colors.surface-canvas-light}"
    textColor: "{colors.ink-deep}"
    borderColor: "{colors.hairline-cool}"
    typography: "{typography.body-md}"
    rounded: "{rounded.sm}"
    padding: 10px 12px
  text-input-focused:
    backgroundColor: "{colors.surface-canvas-light}"
    textColor: "{colors.ink-deep}"
    borderColor: "{colors.accent-violet}"
    typography: "{typography.body-md}"
    rounded: "{rounded.sm}"
    padding: 10px 12px
    outline: "2px {colors.ring-focus}"
  card-feature-dark:
    backgroundColor: "{colors.ink-deep}"
    textColor: "{colors.on-primary}"
    borderColor: "{colors.hairline-violet}"
    typography: "{typography.body-lg}"
    rounded: "{rounded.xxl}"
    padding: 32px
  card-spotlight-violet:
    backgroundColor: "{colors.accent-violet-deep}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body-lg}"
    rounded: "{rounded.xxl}"
    padding: 32px
  card-pricing:
    backgroundColor: "{colors.surface-canvas-light}"
    textColor: "{colors.ink-deep}"
    borderColor: "{colors.hairline-cloud}"
    typography: "{typography.body-md}"
    rounded: "{rounded.xl}"
    padding: 32px
  card-pricing-featured:
    backgroundColor: "{colors.surface-night}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.xl}"
    padding: 32px
  security-toggle-card:
    backgroundColor: "{colors.surface-canvas-light}"
    textColor: "{colors.ink-deep}"
    borderColor: "{colors.hairline-cool}"
    typography: "{typography.body-md}"
    rounded: "{rounded.xl}"
    padding: 24px
    note: "FR-005 security interview toggle. Active state: border {colors.accent-violet}, badge {badge-safe}."
  chat-bubble-user:
    backgroundColor: "{colors.accent-violet-deep}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.xl}"
    padding: 12px 16px
  chat-bubble-ai:
    backgroundColor: "{colors.surface-soft-light}"
    textColor: "{colors.ink-deep}"
    borderColor: "{colors.hairline-cloud}"
    typography: "{typography.body-md}"
    rounded: "{rounded.xl}"
    padding: 12px 16px
  code-block:
    backgroundColor: "{colors.surface-night}"
    textColor: "{colors.on-primary}"
    typography: "{typography.code}"
    rounded: "{rounded.md}"
    padding: 16px
  download-gate-panel:
    backgroundColor: "{colors.surface-soft-light}"
    textColor: "{colors.ink-deep}"
    borderColor: "{colors.hairline-cloud}"
    rounded: "{rounded.xxl}"
    padding: 32px
    note: "FR-008 email gate around the Build Pack ZIP download."
  nav-bar:
    backgroundColor: "{colors.surface-canvas-dark}"
    textColor: "{colors.on-dark}"
    typography: "{typography.body-md}"
    rounded: "{rounded.xs}"
    padding: 16px 24px
  footer:
    backgroundColor: "{colors.surface-night}"
    textColor: "{colors.on-dark-muted}"
    typography: "{typography.caption}"
    rounded: "{rounded.xs}"
    padding: 48px 24px
---

## Overview

Tameng's design language reads like a security operations room that learned to smile. Marketing surfaces sit on a violet-midnight canvas (`{colors.surface-canvas-dark}` / `{colors.surface-night}`) with a faint starfield texture and shield-themed sticker mascots (a friendly guard character holding a shield; hand-drawn outlines, never photorealistic). Transactional surfaces — the generator wizard, download gate, pricing — flip to white so users can scan, compare, and act without atmosphere getting in the way.

The headline device is the system's signature: a single keyword inside a display headline is wrapped in an electric-lime chip (`{colors.accent-lime}`) — the word TAMENG means shield, and lime marks every moment something is protected. Pink (`{colors.accent-pink}`) is reserved dramatizing the threat ("BOCOR", "HACK") in case-study headlines. Neither accent is ever a button background.

**Key Characteristics:**
- Two-polarity canvas system: violet midnight for hero/feature/marketing; white for wizard, pricing, dense reference. Never blend the two inside one band.
- Lime keyword highlight as a typographic device: wraps one protected/safe word inside a headline, like syntax highlighting for copy.
- Pink keyword highlight: wraps one threat word (bocor/hack/retas) in fear-case-study headlines only.
- Sticker mascot system: shield-guard character between sections, never inside cards.
- Uppercase eyebrow + button caps with 0.2px tracking — the console cadence.
- Single primary CTA per band: `{colors.primary}` fill on light surfaces, `{colors.on-primary}` fill on dark surfaces.
- Cards follow canvas polarity: dark sections nest dark cards with `{colors.hairline-violet}`; light sections nest white cards with `{colors.hairline-cloud}`.
- Pricing rhythm: white tiers with ONE dark inverted featured tier (`{colors.surface-night}`).

## Colors

### Brand & Accent
- **Midnight Violet** (`{colors.primary}` — `#150f23`): primary action color and deepest surface tone. Filled primary buttons on light surfaces, code-block backgrounds, strongest dark cards.
- **Ink Violet** (`{colors.ink-deep}` — `#1f1633`): marketing hero canvas; also body-text color on light surfaces.
- **Electric Lime** (`{colors.accent-lime}` — `#c2ef4e`): the safe/protected signal. Keyword highlight chip only. Also `{badge-safe}` fill. NEVER a button background.
- **Hot Pink** (`{colors.accent-pink}` — `#fa7faa`): the threat signal. Danger keyword chip, `{badge-danger}`, sticker outlines in breach case studies. NEVER a button background.
- **Violet Link** (`{colors.accent-violet}` — `#6a5fc1`): inline link emphasis, input focus border.
- **Deep Violet** (`{colors.accent-violet-deep}` — `#422082`): user chat bubble, active security-toggle-card border, spotlight cards.
- **Mid Violet** (`{colors.accent-violet-mid}` — `#79628c`): tag-chip fill on dark surfaces.

### Surface
- **Dark Canvas** (`{colors.surface-canvas-dark}` — `#1f1633`): hero/feature page background.
- **Night** (`{colors.surface-night}` — `#150f23`): cards on dark canvas, code blocks, featured pricing tier, footer.
- **Raised Dark** (`{colors.surface-raised-dark}` — `#241a3d`): hovered dark cards, wizard preview panels on dark bands.
- **Light Canvas** (`{colors.surface-canvas-light}` — `#ffffff`): wizard, pricing, download gate.
- **Soft Light** (`{colors.surface-soft-light}` — `#f8f7fb`): AI chat bubble, download-gate panel fill.

### Text
- **On Primary / On Dark** (`#ffffff`): all text on dark canvas, CTA labels on filled dark buttons.
- **Ink** (`{colors.ink}` — `#1f1633`): body text on light canvas (same hex as dark canvas, dual role).
- **On Dark Muted** (`{colors.on-dark-muted}` — `#bdb8c0`): secondary text on dark canvas.
- **On Light Muted** (`{colors.on-light-muted}` — `#625b71`): helper text on light canvas.

### Semantic
- **Safe** (`{colors.semantic-safe}` = accent-lime): success/protected states.
- **Danger** (`{colors.semantic-danger}` = accent-pink): breach/vulnerability states.
- **Focus Ring** (`{colors.ring-focus}` — `rgba(157,193,245,0.5)`): keyboard focus only.

## Typography

### Font Family
- **Space Grotesk** — display tier (hero/section openers). Open source (Google Fonts). Chunky geometric character; weights 500–700.
- **Rubik** — every UI text role: body, captions, eyebrows, buttons. Open source.
- **JetBrains Mono** — code blocks, `.cursorrules`/CLAUDE.md previews, install snippets, Build Pack file listings. Open source.

### Principles
- **Two leading worlds.** Marketing body uses line-height 2.0 (`{typography.body-lg}`) — airy prose. Functional UI uses 1.5 (`{typography.body-md}`) — console density.
- **Caps with tracking.** All button labels and eyebrows uppercase, +0.2px tracking.
- **Headlines as syntax.** Every hero headline must contain exactly one lime OR pink keyword chip — never both, never two of the same.
- **No proprietary fonts.** Everything ships from Google Fonts. No license blockers, ever.

## Layout

### Spacing System
- Base unit 8px. Tokens as in front matter. Section gap `{spacing.section}` 96px on desktop → 32–48px mobile. Card padding 32px large / 16px compact.

### Grid & Container
- Max content width 1152px, 12 conceptual columns.
- Feature card grids: 3-up desktop, 2-up tablet, 1-up mobile.
- Pricing: 3 tiers desktop (one dark featured), 1-up mobile.
- Wizard flow (generator): single centered column, max 640px — conversational focus no sidebars.

### Whitespace Philosophy
Dark surfaces breathe (mascots and starfield need room); light surfaces tighten (users are scanning and acting). Hero/feature = spacious. Wizard/pricing/download = dense.

## Elevation & Depth

| Level | Treatment | Use |
|---|---|---|
| 0 | Flat, no shadow | Default |
| 1 | `rgba(0,0,0,0.08) 0 2px 8px` | White elements lifting off dark canvas |
| 2 | `rgba(0,0,0,0.1) 0 10px 15px -3px` | Floating light cards, modals |
| 3 | `rgb(21,15,35) 0 0 8px 6px` | Glow halo around primary CTA on dark hero |

Decorative depth comes from the starfield texture (low-opacity white pinpricks on violet), sticker mascots (no shadows), and a lime squiggly divider above the footer — not from shadow stacks.

## Shapes

| Token | Value | Use |
|---|---|---|
| `{rounded.xs}` | 4px | Badges, keyword chips |
| `{rounded.sm}` | 6px | Inputs |
| `{rounded.md}` | 8px | Buttons, code blocks |
| `{rounded.xl}` | 12px | Cards, chat bubbles, toggle cards |
| `{rounded.xxl}` | 18px | Large feature cards, download gate |
| `{rounded.full}` | 9999px | Pills, avatar dots |

## Signature Patterns (DO)

1. **Hero formula:** eyebrow (uppercase, tracking) → display headline with ONE lime chip on the protection word → subtext → single CTA → product proof (Build Pack file listing in a `{code-block}` mockup).
2. **Proof of fear:** case-study band uses white text on night canvas, pink chip on the breach word, stat numbers in `{typography.display-large}`.
3. **Build Pack showcase:** always render the 7 output files as a `{code-block}` tree — this IS the product shot.
4. **Wizard:** light canvas, AI bubbles `{chat-bubble-ai}`, user bubbles `{chat-bubble-user}`, security toggles as `{security-toggle-card}` grid with safe-badges lighting up when active.
5. **Download moment:** `{download-gate-panel}` listing ZIP contents with a lime "READY" badge after email submit.

## Anti-Patterns (DON'T)

1. Don't use lime or pink as button backgrounds.
2. Don't put more than one keyword chip per headline.
3. Don't mix dark and light canvas within one band.
4. Don't use drop shadows to separate dark sections — use surface ladder + hairlines.
5. Don't introduce new accent colors (no blue/green/orange). The palette is deliberate.
6. Don't use photographic imagery of locks/hackers/padlocks — the shield mascot and starfield carry security without fear-mongering.
7. Don't render body text in pure black (`#000000`) or pure white on large areas without muted alternatives.
8. Don't set display type below weight 500.

## Accessibility

- Text on `{colors.accent-lime}` uses `{colors.ink-deep}` only (contrast passes AA for large text; chips are large-text contexts).
- Body text on dark canvas never drops below `{colors.on-dark-muted}`.
- All interactive elements: visible `{colors.ring-focus}` focus ring, WCAG AA contrast minimum.
- Lime/pink chips are decorative reinforcement — the word remains readable without color.

## Voice (copy guidelines)

- Confident protector, not fear merchant: lead with what Tameng guarantees baked-in, mention breaches as proof of need.
- Bahasa Indonesia first on marketing surfaces; generated Build Pack artifacts stay in English (per PRD §5).
- Short sentences. Console rhythm in eyebrows/buttons. No corporate filler ("solusi terdepan", "terintegrasi secara seamless" — banned).
- Human-friendly casual register: talk like a friend who knows security. Use "kamu" (never "lo/gue" on the landing), natural particles (nih, sih, banget, ya), and safe colloquials (gas, santuy, kepo, ribet, tenang, janji, jujur aja). Rhetorical questions welcome.
- Banned slang — cringe-prone or fast-expiring: anjay/anjir, bucin, pansos, delulu, skibidi, rizz, "wkwk". No emojis anywhere in UI copy.
- Technical accuracy over vibes: stats, product names (RLS, OWASP, UU PDP), and security claims must stay exact even in casual sentences. Humor never weakens a factual claim.
