# Design System — Portfolio Manhill

Extracted visual language from reference site, adapted for Engineer × Designer positioning with lime-dominant brand identity.

## Color Foundations

```css
--color-lime-brand: #CDF22B   /* Primary: buttons, emphasis words, borders, labels */
--color-blue-shock: #1E47FB   /* Rare surprise accent */
--color-void: #000000         /* Main canvas */
--color-paper: #FFFFFF        /* Text + light sections */
--color-zinc-line: #27272A    /* Subtle borders */
```

**Usage rules:**
- Lime owns ~50% of page real estate (hero, work band, Visual section, About, Contact)
- Black is depth canvas for Engineering/Physical sections
- Blue appears max 2-3 times across entire page (rare punctuation)
- No gradients, no beige/cream — strict lime/black binary

## Typography Scale

**Fonts:**
- Sans: Geist (`--font-geist-sans`) — UI, body, most headings
- Mono: Geist Mono (`--font-geist-mono`) — code, technical details

**Hierarchy:**

```
Hero name:        text-[clamp(4rem,12vw,14rem)]  leading-[0.85]
Section headings: text-6xl md:text-8xl           leading-[0.9]
Project titles:   text-3xl md:text-5xl           leading-tight
Body large:       text-xl md:text-2xl            leading-relaxed
Body:             text-base md:text-lg           leading-relaxed
Labels:           text-xs uppercase tracking-wider
```

**Type patterns:**
- Extreme scale jumps (label 12px → heading 120px+)
- Tight leading on display type (0.85-0.9)
- Relaxed leading on body (1.625)
- ALL CAPS only for micro labels (year, discipline, craft tags)
- Never use em/en dashes in UI copy (verify-home.ts enforces)

## Layout Patterns

### Section Structure

```
┌─────────────────────────────────────┐
│ Hero (lime, full viewport)          │ min-h-[100vh]
├─────────────────────────────────────┤
│ Skills Marquee + Featured Row        │ lime background
├─────────────────────────────────────┤
│ Engineering (black)                  │ py-32
├─────────────────────────────────────┤
│ Visual (lime)                        │ py-32
├─────────────────────────────────────┤
│ Physical (black)                     │ py-32
├─────────────────────────────────────┤
│ About/Education (lime)               │ py-32
├─────────────────────────────────────┤
│ Achievements (black)                 │ py-32
├─────────────────────────────────────┤
│ Contact (lime)                       │ py-32
└─────────────────────────────────────┘
```

**Spacing:**
- Vertical section padding: `py-32` (128px) desktop, `py-20` mobile
- Inner content max-width: `max-w-screen-2xl mx-auto px-6 md:px-12`
- Between cards: `gap-6 md:gap-8`
- Stack sections with no gap (background color shift is the divider)

### Grid Systems

**Bento grid (project cards):**
```css
grid-template-columns: repeat(auto-fit, minmax(320px, 1fr))
gap: 2rem
```
- Irregular sizing OK (some cards span 2 columns)
- Cards have thin border: `border border-zinc-800` on black, `border-lime-brand/20` on lime

**Featured row (3 cards):**
```css
grid-template-columns: repeat(3, 1fr)
gap: 1.5rem
@mobile: grid-template-columns: 1fr
```

## Component Patterns

### Hero

**Structure:**
- Full viewport lime background (`bg-[#CDF22B]`)
- Name "MANHILL DWINARNO" center, massive scale
- Each character wrapped in `.hero-char` for GSAP stagger
- CTAs below: "Contact" (primary) + "View Work" (secondary)
- ScrollTrigger scrub exit: chars drift/fade as user scrolls

**Motion:**
```js
// GSAP timeline
gsap.from(".hero-char", {
  opacity: 0,
  y: 100,
  rotation: -15,
  stagger: 0.05,
  duration: 1,
  ease: "power3.out"
})

// Scroll scrub exit
ScrollTrigger.create({
  trigger: ".hero",
  start: "top top",
  end: "bottom top",
  scrub: 1,
  animation: gsap.to(".hero-char", {
    y: -200,
    opacity: 0,
    stagger: 0.02
  })
})
```

### Skills Marquee

**Visual:**
- Infinite horizontal scroll
- Skill labels alternate: filled lime → outlined stroke → filled → outlined
- Typography: `text-6xl md:text-8xl font-bold`
- Pause on hover

**Implementation:**
```css
.wow-track {
  animation: wow-marquee 30s linear infinite;
  will-change: transform;
}
.wow-mask:hover .wow-track {
  animation-play-state: paused;
}
```

**Content (from lib/projects.ts `skills`):**
- Motion Graphics
- Video Editing  
- Frontend Developer
- Graphic Design
- Interface Design
- IoT Builds

### Project Cards

**Anatomy:**
```
┌──────────────────────────────┐
│ [Cover image 16:9]           │
│                               │
├──────────────────────────────┤
│ Discipline tag (lime pill)   │
│ Title (text-2xl)             │
│ TL;DR (text-sm muted)        │
│ [Craft tags] [Context tags]  │
│ Year                         │
└──────────────────────────────┘
```

**Hover states:**
- Lime border glow: `hover:border-lime-brand transition-colors`
- Image scale: `group-hover:scale-105 transition-transform duration-500`
- Card lift: `hover:-translate-y-2 transition-transform`
- Magnetic button effect (pointer: fine only)

**Tag styling:**
```css
/* Discipline (one per card) */
.discipline-tag {
  background: #CDF22B;
  color: #000;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
}

/* Craft/Context tags */
.tag-badge {
  border: 1px solid currentColor;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.75rem;
  text-transform: uppercase;
}
```

### DriftWord (section emphasis)

**Purpose:** Large outlined section word that scrub-drifts horizontally as user scrolls.

**Visual:**
- Massive scale: `text-[clamp(6rem,20vw,24rem)]`
- Outlined stroke: `-webkit-text-stroke: 2px #cdf22b` + `color: transparent`
- Positioned absolute or in flow with overflow hidden

**Motion:**
```js
gsap.to(".drift-word", {
  x: "30vw",
  scrollTrigger: {
    trigger: section,
    start: "top bottom",
    end: "bottom top",
    scrub: true
  }
})
```

**Usage:** Engineering, Visual, Physical section intros (3+ across page per verify-home.ts)

### Buttons

**Primary CTA (Contact):**
```css
background: #CDF22B
color: #000
padding: 1rem 2.5rem
font-size: 1.125rem
font-weight: 700
border-radius: 9999px
hover: scale-105 + magnetic pull (pointer: fine)
```

**Secondary CTA (View Work, Resume, GitHub):**
```css
border: 2px solid #CDF22B
color: #CDF22B
padding: 1rem 2.5rem
background: transparent
hover: background #CDF22B + color #000
```

**Magnetic effect (MagneticButton.tsx):**
- Only on `@media (pointer: fine)` (desktop)
- Mousemove calculates distance from center
- Transforms button toward cursor within radius
- Returns to center on mouseleave

### Galleries (fullscreen overlay)

**Trigger:** Click project cover → fullscreen gallery modal

**Layout:**
- Dark overlay: `bg-black/95`
- Close X top right (lime on hover)
- Images centered, respecting order field from DB
- Navigation: left/right arrows or keyboard
- Captions below if `alt` exists
- Supports images + video via Cloudinary URLs

### Navbar

**Structure:**
```
┌────────────────────────────────────┐
│ MANHILL        [Home] [Work] [☰]  │ h-16, fixed top
└────────────────────────────────────┘
```

**Behavior:**
- Transparent over hero lime
- Becomes `bg-black border-b border-zinc-800` on scroll past hero
- Logo always links to `#top`
- Hamburger opens overlay menu (mobile + desktop)

**Menu overlay:**
- Full screen: `fixed inset-0 bg-black z-50`
- Nav stack: Home, Engineering, Visual, Physical, About, Contact
- Social links at bottom
- Close X animates in

## Motion Catalog (v1 Allowed)

✅ **Allowed:**
- Lenis smooth scroll (gated by `prefers-reduced-motion`)
- GSAP hero char stagger + scroll-scrub exit
- GSAP DriftWord scrub horizontals
- Card stagger reveals (IntersectionObserver + CSS transitions)
- Skills marquee (CSS animation, pause on hover)
- Magnetic buttons (pointer: fine only)
- Image hover scales
- Page transitions (Framer Motion)
- Fullscreen galleries

❌ **Banned in v1:**
- Horizontal-scroll project mazes
- Global custom cursor
- Command palette
- Easter eggs

**Reduced motion:**
```css
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .wow-track { animation: none; }
  .reveal { opacity: 1; transform: none; transition: none; }
  /* All GSAP animations check matchMedia("(prefers-reduced-motion: reduce)") */
}
```

## Interaction Details

### Scroll Behaviors

**Hero exit:**
- ScrollTrigger scrub: `start: "top top"`, `end: "bottom top"`, `scrub: 1`
- Characters drift up and fade as hero leaves viewport

**Section reveals:**
- IntersectionObserver with threshold 0.1
- Adds `.is-in` class → triggers CSS transition
- Stagger delay via `style={{ transitionDelay: ${index * 0.1}s }}`

**Drift words:**
- Each major section has 1 drift word
- Scrubs horizontally with scroll (x: "30vw" or similar)
- Direction alternates (Engineering right, Visual left, Physical right)

### Card Interactions

**Hover (desktop):**
1. Border color shifts to lime
2. Image scales 1.05
3. Card lifts -8px
4. Magnetic button pulls toward cursor

**Click:**
- Project cards link to `/project/[slug]`
- Featured cards same behavior
- External links (GitHub, live demo) open in new tab

**Mobile:**
- No magnetic effect
- Tap shows active state (lime border immediate)
- All content/CTAs remain accessible

## Accessibility

**Keyboard:**
- All interactive elements focusable
- Focus ring: `outline: 2px solid #CDF22B, outline-offset: 3px`
- Skip to content link (visually hidden until focus)
- Gallery navigation via arrow keys

**Screen readers:**
- Semantic HTML (`<nav>`, `<main>`, `<section>`, `<article>`)
- Alt text required for all published project covers
- ARIA labels on icon-only buttons
- Live region announcements for gallery nav

**Color contrast:**
- Lime on black: 12.6:1 (AAA)
- White on black: 21:1 (AAA)
- Lime on white: fails — never use this combo
- Blue on black: 8.6:1 (AA)

## Responsive Breakpoints

```css
sm:  640px   /* Tablets portrait */
md:  768px   /* Tablets landscape, main switch */
lg:  1024px  /* Desktop */
xl:  1280px  /* Large desktop */
2xl: 1536px  /* Max content width */
```

**Key shifts:**
- Typography scale drops ~30% below md
- Grid: 1 column → 2 columns → 3 columns
- Padding: px-6 → px-12
- Hero height: min-h-[80vh] → min-h-[100vh]
- Navbar: hamburger always (even desktop OK per design)

## Performance Budget

**Hero:**
- LCP target: <1.5s (name text renders immediately, no font flash)
- Font preload: Geist Sans + Geist Mono
- No hero image (solid lime = instant paint)

**Images:**
- All via Cloudinary with auto format/quality
- Sizes: `(max-width: 768px) 100vw, 50vw`
- Loading: `lazy` except featured covers (eager)
- Placeholder: low-quality blur or solid zinc-800

**Motion:**
- GSAP context cleanup on unmount (no memory leaks)
- `will-change` only on active animations
- Lenis ticks only when scrolling

## Stack Integration

- **Tailwind CSS v4:** `@theme` token definitions in `app/globals.css`
- **shadcn/ui (installed — Base UI, style `base-nova`):**
  - Already added into `components/ui/`: `button`, `badge`, `dialog`, `tabs`, `accordion`, `input`, `select`, `checkbox`
  - Owned, editable source; add more with `npx shadcn@latest add <name>`
  - Built on `@base-ui/react` (not Radix); `cn` comes from the `cn` package via `lib/utils.ts`
  - Used for a11y focus traps (dialog gallery, mobile menu), tabs (WorkFilter), accordion (case study sections), and admin form controls
  - Styled with the lime/black palette tokens in `app/globals.css`
  - Kinetic/brand components remain bespoke: `Hero`, `WowStrip`, `DriftWord`, `ProjectCard`, `MagneticButton`, `Reveal`
- **GSAP 3 + ScrollTrigger:** kinetic headers, hero stagger + scrub, drift words
- **Lenis:** smooth scroll wrapper
- **Framer Motion:** page transitions, layout animations
- **Geist Sans + Geist Mono:** primary type system

## File Organization

```
components/
  Hero.tsx              // Bespoke: lime hero with GSAP char stagger
  DriftWord.tsx         // Bespoke: outlined scrub word
  WowStrip.tsx          // Bespoke: skills marquee
  ProjectCard.tsx       // Bespoke: individual card with hover states
  ProjectGrid.tsx       // Bespoke: bento grid wrapper
  WorkFilter.tsx        // Work filter (uses shadcn Tabs internally)
  Gallery.tsx           // Gallery modal (uses shadcn Dialog internally)
  MagneticButton.tsx    // Bespoke: CTA with magnetic pull
  SmoothScroll.tsx      // Bespoke: Lenis wrapper
  Reveal.tsx            // Bespoke: IntersectionObserver wrapper
  TagBadge.tsx          // Tag badge (or shadcn Badge styled)
  SectionHeading.tsx    // Bespoke: consistent section titles
  Navbar.tsx            // Mobile menu uses shadcn Dialog for focus trap
  Footer.tsx

  ui/                   // shadcn generated primitives (owned source)
    button.tsx
    badge.tsx
    dialog.tsx
    tabs.tsx
    accordion.tsx
    input.tsx
    select.tsx
    checkbox.tsx
```

app/
  page.tsx              // Home: all sections in order
  project/[slug]/       // Case study detail
  layout.tsx            // Root with fonts
  globals.css           // Theme + motion presets

lib/
  projects.ts           // Mock data (will become DB queries)

docs/
  design.md             // This file
  references/           // Screenshots from Lando Norris site
```

## Open Questions for Implementation

1. **Discipline section layout:** Should Visual use scattered organic layout (like reference gallery-2) or stick to bento grid?
2. **About section media:** Include personal photo or pure text + achievements grid?
3. **Contact form:** Build form or just mailto + socials?
4. **Blue accent placement:** Where do the 2-3 blue shocks land? (Recommendation: one link hover, one tag, one section accent)
5. **Mobile marquee:** Speed adjustment for smaller viewports?

## Reference Patterns NOT Adopted

- Light cream/beige sections → Manhill uses lime/black only
- Portrait photography hero → Manhill uses typographic lime hero
- Signature script → No script font in v1 (Geist only)
- Helmet collection grid → Replaced with discipline sections
- Partners marquee → Replaced with skills marquee
- Rotated card stack → Simple grid (complexity deferred)

---

**Status:** Living doc. Update as design decisions solidify during build. Visual QA via `npm run dev` + screenshot compare against references.
