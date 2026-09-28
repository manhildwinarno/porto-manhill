# Visual Design System — v3 (landonorris-inspired)

Source: 19 screenshots from landonorris.com in `docs/references/`, analyzed 2026-09-24.

## Color (from screenshots)

- **Dominant**: lime `#CDF22B` — fills ~60% of viewport across hero + major sections
- **Canvas**: pure black `#000000` — text containers, nav overlay, footer
- **Accent**: white for primary text, rare blue `#1E47FB` for CTAs (kept from v2)
- **Hover overlays**: their site uses lime-tinted masks; we use scale + brightness to avoid direct copy

## Typography (screenshot analysis)

- **Sans family**: single weight range (500–700), tighter tracking on display sizes
- **Hierarchy**: 
  - Hero name: 12–18vw (clamps ~10rem desktop), line-height 0.85–0.9
  - Section headlines: 4–6rem, tight tracking
  - Body: 15–16px, relaxed leading (1.6–1.7)
  - Micro labels (year tabs, captions): 10–11px uppercase, wide tracking
- **No serif mixing** in their UI (poster images may have serif, UI does not)

## Layout Patterns (screenshot analysis)

### Hero (3 refs: hero-section, hero-section-2-animated, hero-animation)
- Full viewport, centered portrait with reveal wipe (reference mechanic — NOT used)
- Giant name split across 2 lines, slight offset between words
- Minimal lower-third with role + scroll prompt

**Our adaptation**: pure typographic hero, MANHILL / DWINARNO split, availability status badge, discipline ticker, lime CTAs below. No portrait image.

### Below Hero (below-hero-section)
- **Manifesto strip**: 2-line statement, key words in italic (same family), no color change
- Flows directly into next section with no gap

**Our adaptation**: "I build software that moves. Visual systems that land. Hardware you can hold." — skill keywords in italic, same Geist Sans.

### Work Grid (showoff, experience-section + hover variants)
- **Notched cards**: top-left notch with title + lime year tab
- Hover: lime 2px border frames the whole card + tab expands slightly
- Images fill card, no internal padding
- 3-column on desktop, stacks on mobile

**Our adaptation**: same notch + tab structure, lime border on hover, discipline badge inside tab instead of generic year.

### Gallery (gallery-section, gallery-section-2)
- Horizontal scroll with centered images
- One image marked with a circled number badge
- Captions below in small caps: "LOCATION, YEAR"

**Our adaptation**: vertical scroll (Lenis-friendly), lime circled index on featured image, same caption style with real locations.

### Contact (contact-section, contact-hovered-card-section)
- Grid of rounded cards with icon + label
- Hover lifts card + adds lime glow shadow
- White background cards on lime section

**Our adaptation**: same card lift, use for email/GitHub/resume links, lime background reversed (white cards on lime).

### Footer (footer-and-marquee-section, footer-contact-hovered)
- Giant closing statement above footer proper
- 3-column footer: links left, social center, legal right
- Skills marquee at bottom edge with lime separator line above
- Lime frame border around entire footer block

**Our adaptation**: same structure, our closing line, sitemap/social/legal columns, skills strip with lime top border.

### Nav (hamburger variants)
- Hamburger icon (not hovered: white lines, hovered: lime fill behind icon)
- Fullscreen menu: giant stacked links, lime strike-through on hover (scribble style)
- Cycling background preview (blurred project images)

**Our adaptation**: same fullscreen + giant links, character-scatter hover via GSAP SplitText (radial push, elastic return), cycling project thumbnails with blur.

## Motion Mechanics (interaction notes + GSAP plan)

All motion with GSAP ScrollTrigger + Lenis, `prefers-reduced-motion` fallback = instant visibility.

### Implemented (v2)
- Hero char stagger (GSAP stagger 0.045s)
- Scroll-scrub parallax (yPercent + opacity)
- Drift words (xPercent scrub on section titles)
- Card stagger reveals (IntersectionObserver)
- Skills marquee (CSS animation, pause on hover)

### New (v3, from refs)
- **Hero name rise**: character stagger from yPercent 110 → 0 (0.035s stagger, 1s expo.out)
- **Manifesto rise**: word-by-word stagger from below (yPercent 30 → 0, 0.08s stagger)
- **Notch pop**: card notch tab scales from 0.9 → 1 on viewport entry
- **Fan tilt**: Achievements cards rotate(-2 to 2deg), scrub-straighten on scroll proximity
- **Menu link character-scatter**: GSAP SplitText radial push on cursor entry (±15px X / ±20px Y, ±8° rotation, 0.4s power3.out, 12ms stagger, elastic.out(1,0.5) return, reduced-motion fallback to static text)
- **Directional scroll reveal**: content blocks enter from off-viewport on an axis-specific direction (right-to-left for image clusters, bottom-up as default) at their scroll trigger point - distinct from the existing card stagger opacity reveal. Vary entry axis per section type: project cards bottom-up, gallery images side-in.
- **Background color scrub**: section background transitions gradually along scroll progress (black canvas warming toward a lime-tinted dark tone at discipline section boundaries, scoped strictly to locked lime/black tokens without introducing new hues).
- **Gallery highlight pulse**: lime circle badge scale loop (1 → 1.15 → 1, 2s ease-in-out infinite)
- **Footer headline char reveal**: similar to hero, smaller stagger (0.03s)

### Differentiation Log
| Their mechanic | Our version | Why different |
|---|---|---|
| Lime hover tint on images | Scale 1.05 + brightness 1.1 | Avoid identical lime overlay use |
| Scribble strike-through | Character-scatter radial push (GSAP SplitText) | Completely different mechanic class (radial dispersion vs line effect), not a line-effect variant |
| Uniform scroll entry direction | Directional scroll reveal (axis-specific) | Varies per section type (cards bottom-up, gallery side-in) for intentional rhythm vs uniform entry |
| Multi-hue background scrub | Background color scrub (lime/black locked) | Scoped strictly to existing lime/black tokens without introducing new hues |
| Partner logo marquee | Skill labels marquee | Different content domain |
| Helmet portrait motif | Pure kinetic type hero, no image | No face in hero, type-first identity |
| Numbered gallery badge (plain circle) | Lime stroke circle + index | Visual weight adjusted |
| Serif + sans mixing | Single sans family (Geist) | Consistency with existing theme |

## Component Inventory

Bespoke (keep, extend):
- `Hero` — typographic char-stagger + scroll-scrub exit (no portrait)
- `DriftWord` — keep as-is
- `WowStrip` — keep, add second instance for footer
- `MagneticButton` — keep
- `ProjectCard` — rebuild with notch + tab + lime hover frame
- `Reveal` — extend with delay prop (already done)
- `SmoothScroll` — keep (Lenis)
- `Navbar` — rebuild as hamburger + fullscreen menu with cycling bg

shadcn (wire in):
- `Dialog` — wrap Gallery fullscreen, wrap mobile menu focus trap
- `Tabs` — keep WorkFilter, consider for project detail page sections
- `Accordion` — project detail case-study blocks (Problem / Build / Results collapsible on mobile)

New bespoke:
- `ManifestoStrip` — italic keyword highlighting, word-stagger reveal
- `NotchedCard` — replaces current ProjectCard implementation
- `FanStack` — Achievements as fanned tilted cards with scrub-straighten
- `HamburgerMenu` — fullscreen with giant links + character-scatter hover + cycling bg
- `FooterMarquee` — duplicate WowStrip logic, skills at bottom

## Accessibility Checks

- Hero name: `aria-label` on each word wrapper, chars `aria-hidden`, reads "MANHILL DWINARNO" once
- Manifesto italic: semantic `<em>` not `<i>`, preserved in reading order
- Notched cards: focus ring outside lime border, tab year readable (WCAG AA contrast)
- Fan stack: keyboard nav reaches all cards despite visual tilt, focus brings card front
- Fullscreen menu: focus trap (Dialog primitive), Escape closes, restores scroll position
- Gallery: Dialog focus trap, left/right arrow nav between images, close on Escape/backdrop click

## Stack Reality Check

✅ Installed: Next.js 16.3.5, GSAP, Lenis, Framer Motion, shadcn (Base UI), Tailwind v4  
✅ Picsum placeholders until real Cloudinary URLs  
❌ Not installed: any Cloudinary SDK, `@vercel/analytics` (add in v4)  
📋 To add: real project covers, achievement photos for fan stack
