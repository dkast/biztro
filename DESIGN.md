---
name: Biztro
description: Calm, precise digital menu operations for hospitality teams.
colors:
  background: "oklch(1 0 0)"
  foreground: "oklch(0.145 0 0)"
  card: "oklch(1 0 0)"
  card-foreground: "oklch(0.145 0 0)"
  primary: "oklch(68.5% 0.169 237.323)"
  primary-foreground: "oklch(0.969 0.016 293.756)"
  secondary: "oklch(0.97 0 0)"
  secondary-foreground: "oklch(0.205 0 0)"
  accent: "oklch(0.97 0 0)"
  accent-foreground: "oklch(0.205 0 0)"
  muted: "oklch(0.97 0 0)"
  muted-foreground: "oklch(0.556 0 0)"
  destructive: "oklch(0.577 0.245 27.325)"
  destructive-foreground: "oklch(0.985 0 0)"
  border: "oklch(0.922 0 0)"
  input: "oklch(0.922 0 0)"
  ring: "oklch(82.8% 0.111 230.318)"
  sidebar: "oklch(0.985 0.002 247.839)"
  sidebar-foreground: "oklch(43.9% 0 0)"
  sidebar-accent: "oklch(0.922 0 0)"
  sidebar-accent-foreground: "oklch(0.205 0 0)"
  info: "var(--color-blue-500)"
  success: "var(--color-emerald-500)"
  warning: "var(--color-amber-500)"
  dark-background: "oklch(0.145 0 0)"
  dark-card: "oklch(0.205 0 0)"
  canvas: "var(--color-taupe-100)"
  dark-canvas: "var(--color-taupe-950)"
  landing-accent: "var(--color-orange-600)"
  landing-orange: "var(--color-orange-700)"
  landing-published: "var(--color-green-800)"
  chart-1: "oklch(0.488 0.243 264.376)"
  chart-2: "oklch(0.696 0.17 162.48)"
  chart-3: "oklch(0.769 0.188 70.08)"
  chart-4: "oklch(0.627 0.265 303.9)"
  chart-5: "oklch(0.645 0.246 16.439)"
typography:
  display:
    fontFamily: "var(--font-be-vietnam-pro), ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 500
    lineHeight: 1.111
    letterSpacing: "-0.025em"
    fontVariation: "'wdth' 112.5"
  headline:
    fontFamily: "var(--font-inter), ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.333
    letterSpacing: "-0.025em"
  title:
    fontFamily: "var(--font-inter), ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "normal"
  body:
    fontFamily: "var(--font-inter), ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.429
    letterSpacing: "normal"
  label:
    fontFamily: "var(--font-inter), ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.333
    letterSpacing: "normal"
  landing-headline:
    fontFamily: "var(--font-allo), sans-serif"
    fontSize: "6rem"
    fontWeight: 740
    lineHeight: 0.98
    letterSpacing: "-0.025em"
    fontVariation: "'ROND' 25"
  landing-display:
    fontFamily: "var(--font-allo), sans-serif"
    fontSize: "3rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.025em"
    fontVariation: "'ROND' 25"
  landing-body:
    fontFamily: "var(--font-allo), sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
    fontVariation: "'ROND' 10"
rounded:
  sm: "calc(var(--radius) - 4px)"
  md: "calc(var(--radius) - 2px)"
  lg: "var(--radius)"
  xl: "calc(var(--radius) + 4px)"
  full: "9999px"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "0.5rem 1rem"
    height: "2.5rem"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "0.5rem 1rem"
    height: "2.5rem"
  input-default:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0.25rem 0.75rem"
    height: "2.25rem"
  card-default:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-foreground}"
    rounded: "{rounded.lg}"
  badge-neutral:
    backgroundColor: "var(--color-gray-50)"
    textColor: "var(--color-gray-600)"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0.25rem 0.5rem"
  badge-success:
    backgroundColor: "var(--color-emerald-50)"
    textColor: "var(--color-emerald-700)"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0.25rem 0.5rem"
  alert-warning:
    backgroundColor: "var(--color-amber-50)"
    textColor: "var(--color-amber-800)"
    rounded: "{rounded.lg}"
    padding: "1rem"
  dialog-default:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    padding: "1.5rem"
  sidebar-default:
    backgroundColor: "{colors.sidebar}"
    textColor: "{colors.sidebar-foreground}"
    width: "16rem"
  waitlist-submit:
    backgroundColor: "{colors.landing-orange}"
    textColor: "#ffffff"
    typography: "{typography.landing-body}"
    rounded: "{rounded.full}"
    padding: "0 1rem"
    height: "2.75rem"
  waitlist-submit-light:
    backgroundColor: "{colors.landing-orange}"
    textColor: "#ffffff"
    typography: "{typography.landing-body}"
    rounded: "{rounded.full}"
    padding: "0 1rem"
    height: "2.75rem"
---

# Design System: Biztro

<!-- impeccable:design-map -->
Name: Biztro
Colors: primary: primary oklch(68.5% 0.169 237.323); tertiary: destructive oklch(0.577 0.245 27.325); neutral: background oklch(1 0 0); primary: ring oklch(82.8% 0.111 230.318) (+25 more in the sidecar)
Fonts: var(--font-be-vietnam-pro) (display); var(--font-inter) (headline, title, body, label); var(--font-allo) (landing-headline, landing-display, landing-body)
Type sizes: display 2.25rem, headline 1.5rem, title 1rem, body 0.875rem, label 0.75rem, landing-headline 6rem, landing-display 3rem, landing-body 1rem
Spacing: xs 0.25rem, sm 0.5rem, md 1rem, lg 1.5rem, xl 2rem
Radius: sm calc(var(--radius) - 4px), md calc(var(--radius) - 2px), lg var(--radius), xl calc(var(--radius) + 4px), full 9999px
North Star: "The Mise en Place"
Rules:
- The Landing Type Rule. On the homepage and blog only, use Allo throughout.
- The Landing Color Rule. Against warm cream or deep taupe, use orange to connect the QR promise, early-access button, and demo controls.
- The Draft and Published Rule. Keep the draft price in the floating white control panel and the published price on the photographed phone.
- The One Action Color Rule. Service Sky identifies commitment and active state; do not spread it across passive decoration.
- The Semantic Color Rule. Green, amber, red, violet, pink, and secondary blues communicate meaning; they are not alternate brand themes.
- The Operational Body Rule. Inter owns controls and repeated reading; Be Vietnam Pro appears only where a page needs a distinct voice.
- (+7 more)
Elevation:
- Whisper: 0 1px 2px 0 rgb(0 0 0 / 0.05)
- Resting Surface: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)
- Overlay: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)
- Modal: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)
Don't:
- Don't use neon dashboards, glow effects, or saturated gradients as an operational background.
- Don't turn routine saves or edits into gamified celebrations.
- Don't wrap every section in a card; spacing and separators are often enough.
- Don't raise resting cards on hover unless the entire surface is interactive.
- Don't use semantic colors as decorative alternate themes.
- Don't use backdrop blur as a default card treatment.
- Don't use display typography for dense forms, tables, or navigation.
- Don't introduce a new radius, shadow, or spacing step when an existing token fits.
- Don't use em dashes in user-facing interface copy.
Components (13): Buttons, Badges, Alerts, Navigation, Primary Button, Outline Button, Text Input, Operational Card, Neutral Badge, Success Badge, Warning Alert, Sidebar Navigation, Dialog Surface
Full: .impeccable/design-full.md (read a section when you need its detail)
