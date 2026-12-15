# Visual Design System — v3 (landonorris-inspired)

Source: 19 screenshots from landonorris.com in `docs/references/`, analyzed 2026-09-24.

## Color (from screenshots)

- **Dominant**: orange `#FF5A1F` — fills ~60% of viewport across hero + major sections
- **Canvas**: pure black `#000000` — text containers, nav overlay, footer
- **Accent**: white for primary text, rare blue `#1E47FB` for CTAs (kept from v2)
- **Hover overlays**: their site uses orange-tinted masks; we use scale + brightness to avoid direct copy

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

**Our adaptation**: pure typographic hero, MANHILL / DWINARNO split, name only (no badge, tagline, or CTAs). Background is a single global `TopoBackground` — fixed full-viewport canvas with `mix-blend-multiply` (z-40, below navbar, mounted once in root layout), ported from `components/ui/terrain-erosion-carve.tsx`: marching-squares topographic contours with slow ambient drift plus a cursor-proximity ripple (one window `pointermove` listener, fine pointers only). Black strokes darken only light surfaces — faint "samar" lines on orange, inert on black. No per-section instances; no portrait image.

**Perf gates**: decorative only (`aria-hidden`, `pointer-events: none`, never blocks LCP text paint); 0.7x backing store (CSS-upscaled); rAF loop throttled to ~30fps; `prefers-reduced-motion` and coarse pointers render one static frame; no `IntersectionObserver` needed (fixed element is always in viewport; rAF auto-pauses in background tabs).

**Exit**: GSAP ScrollTrigger `pin: true` + `pinSpacing: true`, `start: "top top"`, `end: "+=120%"`, `scrub: 1` tied to a shrink-to-center timeline (`.hero-stack` → `scale: 0.2`, `opacity: 0`, `power2.inOut`). Screen locks on the Hero while the title compresses to center; scroll releases to Manifesto only after the exit completes.

### Manifesto Strip (below-hero-section)
- **Reference pattern**: 2/3 left column with large multi-line statement (~64-80px, line-height 1.15, ~120px leading), certain keywords in italic (same sans family, orange color in reference); 1/3 right column with small body copy (~14px, ~280px measure); ~120px top padding from hero, ~80px between columns; dark background with geometric line art
- **Type roles**: Statement 64-80px tight tracking (-0.02em), white with italic orange keywords; body 14px gray; scale ratio ~5:1
- **Motion**: Word-by-word stagger reveal from `yPercent: 30, opacity: 0` → visible (0.08s stagger, 0.6s expo.out per word, trigger: section enters 80vh); italic keywords have slight scale pulse on reveal (1→1.05→1, 0.4s elastic.out, one-shot); body copy delayed fade (+0.4s delay, 0.8s opacity 0→1)
- **Parallax opportunity**: Statement words at 0.92x scroll speed inside container (subtle layered depth), body copy at 1x

**Our adaptation**: Single-line statement "I build software systems that *land*. Visual systems that *pop*. Hardware you can *hold*." — italic keywords in orange, rest white. Word-stagger choreography with italic highlighting. **No hand-drawn signature flourish** (banned). Solid orange section; contours come from the same global overlay, so Hero → Manifesto reads as one continuous field.

**Differentiation**: Word-stagger choreography with italic orange highlighting (they use static italic in same family); we add kinetic rhythm. Avoids signature flourish approach entirely.

### Work — editorial index + sticky preview (Redesign v3)
- **Direction**: the v2.2 clipped circular dial (Cathedral geometry) felt elegant/modern against this site\u2019s graphic-eccentric language (Kiln wordmark, folio-fold menu, topo field) and its 16:9 object-cover frame cropped+softened the project shots. Replaced with a typographic editorial index in the same hover language as the navbar/footer. Structure reference: 21st.dev list-with-hover-preview patterns (Project Showcase / Hover Image List / Project Index) — layout adapted, visuals are ours.
- **Structure**: oversized Work. headline (orange dot) with discipline filter chips (All / Engineer / Visual / Physical) at its right. Below, a two-column grid: left = stacked title rows (year \u00b7 discipline meta right-aligned, hairlines between, asymmetric per-row indents, no index numbers, no mono); each row is a direct case-study link. Right = sticky tilted preview card (\u22122\u00b0, orange hard offset shadow, orange/50 border) with meta, title, TL;DR, and View case study pill (no arrow icon).
- **Preview**: flips (rotationX 55\u00b0\u21920, 450ms) whenever the active row changes (hover or focus); the image renders object-contain on a near-black matte inside a 16:10 frame at quality={90} with accurate sizes — screenshots and posters show in full, never cropped or upscaled-blurry.
- **Hover**: orange wipe block (350ms, origin-right\u2192left) with title inverting to black and sliding 8px; siblings dim to 40% (shared menu/footer hover system).
- **Mobile** (<lg): rows become stacked cards — title, meta, TL;DR, and the project image (object-contain on matte, 16:10, quality 90) inside the tapped row. No sticky preview.
- **Entrance**: rows stagger-rise once on scroll into view (GSAP ScrollTrigger, reduced-motion skipped).
- **Retired here**: circular dial + wheel-lock input, AgencyPrismLight layer, thumbnail strip, circular prev/next buttons, 16:9 object-cover frame, WorkHeading, shadcn tab bar, notched cards, DirectionalReveal grid, circular arrow CTA. No WORK drift word, no eyebrow.
- **Image handling (sitewide)**: Work frame, navbar preview, detail hero, and detail gallery all render object-contain on #0A0A0A matte with quality={90} and display-accurate sizes; Cloudinary delivery is c_limit,w_1920,q_auto:good,f_auto so sources are never upscaled.


### Project detail — case study (Redesign v2)
- **Route**: `/project/[slug]`, statically generated from `getPublished()`. Same black canvas, single sans family, no `font-mono` anywhere (removed from the page and from `Gallery`).
- **Structure**: top rule with pill `Back to work` (left, min-h-11) and `Prev` / `Next` pills (right, min-h-11); `year · discipline · role` line in orange at 12–14px with tabular figures; title `clamp(2.6rem,6vw,5.5rem)` at -0.05em; TL;DR at 16–18px / white 65; craft + context pills; then a big CTA row (min-h-[48px] pills: `Live site` orange-solid primary, `Repository` / `Firmware & OTA releases` / `Video` / `Video — Greenhouse tank` bordered) — external links live here, not in the aside. Then the slideshow (below), then a two-column case study (`240px` sticky aside + accordion).
- **Slideshow (replaces static hero + archive grid)**: `components/ProjectSlideshow.tsx` — tilted frame (−1°, orange hard offset shadow) with every project photo crossfading on a 4.5s autoplay; clickable progress segments with linear fill, `01 / NN` counter, 44px arrow buttons, expand button opening the Dialog lightbox (keyboard arrows, focus returns), and a filmstrip of contain-fit thumbnails below (orange border on active). Pauses on hover/focus, offscreen, tab-hidden, or lightbox-open; reduced motion = manual only. All frames `object-contain` on `#0A0A0A` at `quality={90}` — nothing is cropped. The old archive `Gallery` grid is retired (component deleted).
- **Aside**: sticky at `top-24` on `lg+`, stacked above the accordion below it. Year, discipline, role, context, tools pills only (external links moved to the hero CTA row).
- **Case study blocks**: Base UI `Accordion`, single-open by default, first block expanded on load. Labels come from `getCaseStudyBlocks(project)` — Engineering: Problem / Build / Stack / Results; Visual: Intent / Process / Results & Use; Physical: Problem / Hardware & BOM / Build / Results. Numbers are `01…04` at 12px white/35; labels 18–20px medium at -0.02em; body 15px white/60 capped at 68ch.
- **Process gallery**: retired as a separate archive grid — all `project.media` photos (cover first) live in the hero slideshow + filmstrip + lightbox above. Single-photo projects show a static stage with no segments/arrows/filmstrip.
- **Bottom stepping**: `Previous` / `Next` cards (right-aligned next) plus a `Back to all work` text link. No arrow icons, matching the Work CTA language.
- **Back to Work fix**: hash targets are root-relative (`/#work`, `/#about`, `/#achievements`, `/#contact`) so they resolve from nested routes. `SmoothScroll` watches `usePathname` + `hashchange`, then after two frames calls `ScrollTrigger.refresh()` and scrolls via the shared Lenis instance (native `window.scrollTo` fallback, instant under reduced motion), with a second pass at 120ms once pin spacers settle. Compact top `Prev`/`Next` use `scroll={false}`; the hash effect owns the final position. **Route-change scroll reset**: the persistent Lenis instance otherwise drags its old animated scroll value onto the new route (clicking a project from mid-page Work landed near the footer) — on pathname change without a hash, `SmoothScroll` force-resets to the top (`immediate: true`), skipped on first mount so reload restoration survives.
- **Navbar on nested routes**: gains a `border-b border-white/10 bg-black/80 backdrop-blur-md` treatment only when `pathname !== "/"` so page content does not collide with the transparent home header.
- **Motion**: no new GSAP; only hover transitions and the accordion panel animation. Reduced motion inherits the global overrides.

### About Section (WHAT'S UP ON SOCIALS analog)
- **Reference pattern**: Off-white section, serif headline, fanned photo cards with rotation + scattered layout (~3-5 cards), each card rotated -8° to +8°, organic placement with overlaps
- **Type roles**: Headline ~80px serif centered, card captions ~16px sans
- **Motion**: Card fan-in — photos rotate from spread positions → cluster on reveal (estimate: rotation variance → tight group, 0.6s elastic.out)

**Our adaptation**: Orange background section, "PROFILE" eyebrow + "About" headline (sans, not serif for consistency), **scattered card layout with subtle rotation** (-3° to +3° variance, not literal fan-in but irregular grid placement). **Abstract geometric icons** replace emoji (Education: 3 stacked bars, Build: 2×2 grid with enlarged dot, Visual: concentric circles/focal target). Cards have orange accent borders, maintain white/black bg contrast per tone. **No photo clusters, no emoji** per audit requirement.

**Motion**: Cards enter with DirectionalReveal bottom-up, subtle rotation variance applied on mount (GSAP `rotation: gsap.utils.random(-3, 3)` per card, one-shot), no scrub animation.

**Differentiation**: Scattered layout with abstract icons vs photo-heavy fanned clusters. Maintains bold visual rhythm but avoids portrait-showcase aesthetic.

### About — Experience (Redesign v2, pinned horizontal scrub)
- **Reference**: `docs/references/landonorris-gallery-section-2 (scrolled).webp` — horizontal gallery band with staggered cards along a line (asset missing from repo; built from the spec description).
- **Layout**: horizontal track, cards in alternating top/bottom positions around a horizontal year line, **sorted oldest → newest**. Uniform 420px columns + 48px gaps (even spacing by construction). Each column is a two-half flex column whose height is viewport-driven (`h-[clamp(500px,calc(100dvh-232px),600px)]`) so header + track always fit inside the pinned viewport at any browser zoom; the year node is absolutely centered on the column (`md:top-1/2 md:-translate-y-1/2`), so the rail, dot, and year label stay on the line even when neighbouring cards differ in height. Cards sit a fixed 24px off the rail (`md:pb-6` / `md:pt-6`) with a 16px connector stem between card edge and dot, and `max-h-full` on the card guarantees it can never overflow its slot into the header.
- **Rail**: 2px rounded base (zinc) + orange progress fill (`scaleX` scrub, rounded caps). Year nodes are hollow rings centered exactly on the rail (`dot cy === rail cy`, verified); year labels offset 14px from the rail — above the line for bottom cards, below it for top cards — never on the stroke.
- **Viewport frame**: section is `min-h-screen flex justify-center overflow-hidden`; the track starts at the content gutter (`ps-[max(2rem,calc((100vw-1600px)/2+2rem))]`) and ends with a 30vw right pad so the last card rests inside the frame when the pin releases.
- **Motion**: GSAP ScrollTrigger `pin: true`, single scrubbed x transform (`0.72 × viewportWidth` → `−travel`, `scrub: 1`). A separate pre-pin approach driver (`top bottom` → `top top`) already slides the track from `0.95 × viewportWidth` to the entry offset while the section scrolls into place, so the first card is visibly travelling as it enters and arrives ~1/4 in from the right exactly as the pin engages — no stationary peek, no jump. The approach is written via direct `gsap.set` in its ScrollTrigger `onUpdate` (no scrub lag): two scrub-lagged tweens on the same `x` fight at the pin boundary during fast scrolls and blink; each writer owns one scroll region. Pin distance = entry offset + travel; locks until the last card, then releases. Reduced-motion/mobile: static stacked list, no pin — the year node returns to flow above each card (dot + year row), the rail and stems are hidden, and columns cap at 34rem so text keeps a reading measure on desktop.
- **Header**: `TextMorph` in controlled `index` mode cycling job titles in card order; the active title switches **exactly when a card's center crosses the viewport center** (`onUpdate`, rects include the scrub transform) — never a wall-clock interval, never ahead of the card. The last card's rest position sits right of center, so it is force-activated at 97% pin progress.
- **Entry backdrop**: `SectionBackgroundScrub` (`rgba(255,90,31,0.93)` → `rgba(0,0,0,1)`, `top bottom` → `top top`) so color + alpha land opaque black exactly at pin start; TopoBackground multiply overlay is inert on black.
- Real CV data — mock retired.

### About — Education (Redesign v2, vertical scrub)
- **Layout**: vertical card stack beside a vertical year line on the left edge.
- **Motion**: year line grows downward on scrub (`scaleY: 0 → 1`); cards fade + slide from top (`opacity: 0, y: 40` → visible, `power3.out`). Reduced-motion: static stack.
- **TopoBackground**: faded to a 32% whisper while the section is ≥25% visible (`topo:suppress` with opacity detail) — full-strength contours over the orange field crossed the card text; at 32% they remain barely-there texture.
- Real CV data — mock retired.

### Achievements Section (experience-section fanned cards)
- **Reference pattern**: Off-white/cream section, serif headline "EXPERIENCE", 3 large rounded cards in row, each card shows **helmet product photo** filling ~70% card area (centered, ~600×400px), title + orange year in corner notch, subtle hover tilt
- **Type roles**: Headline ~80px serif, card title ~28px sans in notch, year ~28px orange
- **Motion**: Card stagger reveal from `scale: 0.92, opacity: 0`, notch tab pop (0.9→1, elastic), hover tilt

**Our adaptation**: Black section with "PROOF" drift word, "COMPETITIONS AND HACKATHONS" eyebrow, "Achievements" headline (sans). **FanStack rotation -4.5° to +4.5° at rest** (locked, do not change), scrub-to-upright on scroll proximity (trigger: top 85%, end: center 55%, scrub: 1). **Large abstract color-block visual anchor per card** (not product photos, not text-only): Each card has a decorative geometric element (orange circle expanding on hover from corner, or abstract gradient block background, or outlined shape overlay). Text remains primary (title + body + year), but visual anchor adds focal weight.

**Differentiation**: Text-primary cards with abstract geometric visual anchors (expanding circles, gradient blocks) vs image-first product showcase. Maintains bold card presence but avoids product photography dependency. FanStack rotation mechanic preserved.

### Certification & Achievements (Redesign v2 — FanStack retired here)
- The `"PROOF"` drift word is removed (component deleted, not just unmounted), along with the eyebrow/`SectionHeading`. Section is `<section id="achievements">` in `components/Certifications.tsx`.
- **Headline**: `components/ui/flipping-word-swap.tsx` rendered inside the `h2`, `word1="Certification"`, `word2="Achievements"`, 400ms / 44ms stagger, `toClassName="text-[#FF5A1F]"`. Hover or focus flips to the orange second word; touch taps toggle; reduced motion flips instantly. A short sans line (`Awards, certifications, and competition results. Click the front sheet to read its caption.`) sits right-aligned beside it on `md+`.
- **Gallery**: `components/ui/card-hand-gallery.tsx` (`CardHandGallery`) with `cardWidth={300}`, `cardRatio={1.4}` (landscape-native, matching the A4-landscape scans — no matte padding, no document crop), `showLabels={false}`, controlled `activeId` + `onSelect`, and `onOpen`. Fan geometry, drag-to-select, spring and reduced-motion behaviour stay as shipped (`stepDeg ≤ 9°`, active card lifted, fine-pointer drag only).
- **Caption bar + ghost**: under the fan, the active sheet's title + `issuer · year` (orange tabular year) with clickable segment indicators (orange active bar) — the identity is readable without opening anything. A giant outlined ghost word of the active issuer (CISCO / AWS / FIT, orange stroke ~13%) sits behind the fan and swaps per selection, filling the black void with brand texture.
- **Clean documents**: the section fades the global TopoBackground out while ≥30% visible (`topo:suppress/unsuppress` events) so contour lines never cross the certificates; the layer returns on scroll-away.
- **Caption in Dialog**: clicking the lifted (active) card fires `onOpen` and opens a `Dialog` at `min(820px, 92vw)` with the full sheet (`object-contain`, cream backing, `62vh`), then title, `issuer · year`, and the long caption. Titles are also announced via each card button's `aria-label`; Escape and the close button dismiss. Dialog content gets `pt-12` so the white close icon lands on black, not on the cream sheet.
- **Variable item count**: the fan, arc spacing, segments, and shrink-to-container logic are driven by `certifications.length` in `lib/certifications.ts` (real Cloudinary scans); adding an item is one array entry. `font-mono` was removed from `CardHandGallery`'s counter (single sans family everywhere).

### Gallery (gallery-section, gallery-section-2)
- Horizontal scroll with centered images
- One image marked with a circled number badge
- Captions below in small caps: "LOCATION, YEAR"

**Our adaptation**: vertical scroll (Lenis-friendly), orange circled index on featured image, same caption style with real locations.

**Layered parallax**: Gallery images at 1.1x scroll speed inside `overflow-hidden` frame, same spec as Featured row cards above.

### Contact (contact-section, contact-hovered-card-section)
- Grid of rounded cards with icon + label
- Hover lifts card + adds orange glow shadow
- White background cards on orange section

**Our adaptation**: same card lift, use for email/GitHub/resume links, orange background reversed (white cards on orange).

### Footer (footer-and-marquee-section, footer-contact-hovered)
- **Reference pattern**: Black background with orange frame border (2px solid, 3 sides: left/right/bottom); massive serif headline centered "ALWAYS BRINGING / THE FIGHT." (~120-140px line-height), **hand-drawn orange signature overlay crosses center**, **centered helmet product photo below headline** (~600px height); 2-column grid (left: PAGES nav, right: FOLLOW ON social); horizontal scrolling partner logo marquee at bottom edge (orange separator line above); micro legal text
- **Type roles**: Headline ~120-140px serif white + orange keywords tight leading; nav links ~40-60px sans; social links ~28px; marquee logos ~60-80px; micro legal 11px gray
- **Motion**: Headline char stagger (yPercent 110→0, 0.03s stagger, 1s expo.out, trigger: top 90vh); signature flourish draw (1.5s ease-out, follows headline); product photo fade+scale (scale 0.95→1, opacity 0→1, 1s expo.out); marquee continuous loop (60s linear); nav link character-scatter hover per AGENTS.md spec

**Our adaptation (Redesign v2 + Kiln closing panel)**: Two stacked blocks in `components/Footer.tsx` (`#contact`, mounted globally in `app/layout.tsx`).
1. **Contact block**: eyebrow (`Open for internships & freelance`), then headline "BUILD. / DESIGN. / DELIVER." as a `components/ui/text-morph.tsx` sequence (`words: ["BUILD.", "DESIGN.", "DELIVER."]`, `interval` 2600ms, `morphDuration` 680ms gooey blur/threshold morph with SVG filter; stage auto-sizes to the widest word; reduced-motion shows the first word statically; `aria-label` announces the current word). One-line sub, then socials: magnetic email CTA (`MagneticButton` orange) + icon buttons with magnetic hover (reuse `MagneticButton` ghost). **Deviation (necessary)**: `lucide-react` 1.x removed brand icons (`Github`/`Instagram`/`Linkedin` no longer export), so `Mail` stays Lucide and the three brand marks are inline feather-style stroke SVGs in `Footer.tsx`.
2. **Kiln closing panel** (`components/ui/kiln-wordmark-footer.tsx`, 21st.dev `@kedhareswer/kiln-wordmark-footer`): procedural SVG alphabet draws a giant lowercase `manhill` wordmark (letters rise on first view via IntersectionObserver, swell under the pointer via a weight lens, stamp flat on click; reduced-motion rests at base weight). Two-line motto (`Frontend` / `Engineer & Designer`), back-to-top pill key (wired to Lenis `scrollToTop()` in `SmoothScroll.tsx`), address column, an `Index` column of section anchors, a `Follow` text-link column, and a pill-outlined legal bar (© year + registry line, no dead legal links). **Deviation from the earlier lock**: the Kiln panel does carry page/anchor links (single `Index` column, root-relative `/#work` etc.) — accepted when the Kiln direction was chosen. Behind it all sits the disc-and-slab tile backdrop, which leans toward the pointer and cycles composition on panel click.
   - **Retokenized via props, no new hues**: `deep #000000`, `ink #FF5A1F` (motto, columns, wordmark, key, legal border), `surface #161616` (disc/slab — a quiet near-black disc so the orange wordmark keeps its contrast), `paper #000000` (key arrow). Link hover inverts to ink block / surface text.
   - **React Compiler lint fixes** (behavior identical): letter-weight sync moved from render-time ref mutation into a `useLayoutEffect` before paint; backdrop initial attrs from a static `renderTile` state snapshot instead of `anim.current`; glyph `d` initialized from base weight (paint loop owns it after mount); fade stagger delays precomputed as an array instead of a render-time counter; `queueMicrotask` for the no-IntersectionObserver fallback.

No SVG path-draw animation, no clipped framing, no product photo, no hand-drawn signature. (The wordmark letters are SVG paths filled as shapes — geometry, not a stroke-draw effect.)

**Differentiation**: gooey text-morph headline + magnetic icon socials on top, procedural variable-weight wordmark + pointer-leaning disc tile below vs serif headline + signature flourish + product photo + sitemap/social text columns.

### Nav (hamburger variants)
- Hamburger icon (not hovered: white lines, hovered: orange fill behind icon)
- Fullscreen menu: giant stacked links, orange strike-through on hover (scribble style)
- Cycling background preview (blurred project images)

**Our adaptation (Redesign v2, folio-fold adapted)**: fullscreen menu in `components/Navbar.tsx` after @kedhareswer's 3D Fold Fullscreen Menu — **the page itself folds**: opening drops `#page-stage` (main + footer wrapper in `app/layout.tsx`) down and tips it back (`rotationX 10°`, scale .94, radius 20px, perspective 1200) while links rise into the vacated top space. Structure is a fragment: sticky header (logo mix-blend, black HIRE ME, morphing hamburger) + sibling fixed overlay — **sibling, not child**, because the header's `backdrop-blur-md` on nested routes becomes a containing block for fixed descendants and clipped the overlay to 64px (pre-existing bug, fixed). Overlay sits at z-45: above TopoBackground (z-40, which Navbar pauses via `topo:pause/resume` CustomEvents while open), below the header bar (z-50). Stage overflow is hidden only while folded (rounded corners); all props clear on close.
- **Mode selection (at open time)**: FOLD only when opened at the hero top (home route, scrollY < 30% viewport height); CURTAIN everywhere else (scrolled home, project pages). The fold's orange hero sheet otherwise swallows the white links and collides with section content mid-page. Scroll lock is real in both modes: `lenis.stop()` alone (verified wheel delta = 0 while open, scrolling back immediately after close; overflow:hidden on ancestors breaks sticky and is not used). The fold animation is gated on load+fonts settled: clicks before that apply the pose instantly with an absorbing `ScrollTrigger.refresh()`, so late load-driven refreshes can't blink the hero mid-fold. SmoothScroll's async Lenis init is cancellation-guarded — a StrictMode zombie instance previously overwrote `activeLenis` and broke `stop()`.
- **Open/close (GSAP timeline, reversible)**: stage folds over 0.6s (`y` = 34% viewport height on mobile, 40% on desktop — measured from the viewport, not the long page's height, so the pose matches the reference on a multi-screen site); link rows rise (`y 56→0`, opacity, 0.32s, stagger 0.05s from 0.18s); preview card enters (y/opacity/rotation 5→−3°) overlapping the folded sheet's corner; social pills stagger-up. Close reverses the same playhead at 2.6× (links leave first, sheet lifts — reference close order), anchor scroll fires only on reverse-complete. Hamburger lines morph to X in sync (CSS). Reduced motion: drop without tilt/scale (reference reduced pose), timeline jumps to end/start.
- **Layout**: black void, giant sans links (clamp 2.1–4rem — sized to fit the vacated strip) with **asymmetric per-row indents** (0 / 3rem / 1.25rem / 4rem at md) — no decorative index numbers, no mono. Preview card (aspect 4/5, −3°, orange hard offset shadow, xl+ only) overlaps the sheet corner showing a per-link visual (Work = project cover, Experience = orange years panel, Achievements = certificate sheet, Contact = "manhill" panel), flipping `rotationX 55°→0` on hover/focus change. Socials are dark pills (readable over both black void and the orange sheet). Mobile: drop 34dvh, links + pills only, no preview card.
- **Hover (footer-aligned × reference dimming)**: orange wipe block `scaleX` origin-right→left 350ms with text inverting to black (same language as Kiln `.kwf-link`), a leading tick bar widening 0→2rem, **sibling rows dim to 40%** (reference hover behavior), plus a neat split-char wave on entry (GSAP SplitText chars lift on a Gaussian bump centered on the cursor x, ±5px horizontal nudge, no rotation — replaced the earlier random radial scatter). Scatter clipping fixed via `.nav-link-text` padding-block headroom (globals.css) and AbortController-cleaned listeners (no handler stacking across opens). Fold mode adds a black gradient backing (`62dvh`) behind the links so white/dimmed text stays readable over the orange hero sheet; desktop fold drop is 46dvh so the last row clears the sheet edge.
- **Labels/anchors**: WORK `/#work`, EXPERIENCE `/#about-experience`, ACHIEVEMENTS `/#achievements`, CONTACT `/#contact` (old ABOUT pointed at the now-deleted unused `About.tsx`; PROOF retired with the section). HIRE ME is solid black `#000000`, hover orange.
- **A11y**: scroll lock while open, focus moves to first link on open, Tab traps across header+overlay, Escape closes and returns focus to the hamburger, overlay is `inert` when closed.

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
- **Hero pinned exit**: `pin: true` + `pinSpacing: true`, `end: "+=120%"`, `scrub: 1` → `.hero-stack` scale 0.2 + fade (`power2.inOut`); lock until exit completes
- **TopoBackground**: WebGL fragment-shader contour field (same 2-octave value-noise height/drift/ripple math as the retired Canvas2D marching-squares version, terrain-erosion-carve port): drift ~10s cycle + hash-cell sediment specks; ES 3.00 on WebGL2 / ES 1.00 + derivatives extension on WebGL1, Canvas2D static fallback if WebGL fails; backing 0.62x with DPR cap 1.75, runs at display refresh (60–144fps, GPU-bound, no CPU throttle tiers); paused by the navbar menu (`topo:pause/resume` — last frame holds), faded out over the certificates section (`topo:suppress/unsuppress`, IntersectionObserver in Certifications), static frame on reduced-motion/coarse pointers. Alpha minor 0.12 / major 0.22 (every 5th line), derivative anti-aliased. **Photo exclusion zones**: surfaces marked `data-no-topo` (Work preview + mobile thumbs, detail hero, gallery frames, certificate fan) are passed to the shader as up to 8 CSS-px rects each frame and the contour alpha fades to 0 inside them (6px feather) — lines never cross photographs, while page backgrounds and hover wipes keep the texture. Suppression supports a target opacity via the event detail (certificates 0, education 0.32 whisper). NOTE: never call `loseContext()` in cleanup — StrictMode remounts reuse the same canvas and a lost context never recovers.
- **Experience pinned scrub**: horizontal right → left, cards/line from invisible, alternating top/bottom layout, lock until last card
- **Education scrub**: year line `scaleY` grow + cards fade/slide from top
- **FlippingWordSwap headlines**: per-char rotationX flip ±82°, 400ms/44ms, hover/focus, reduced-motion instant
- **TextMorph footer headline**: BUILD. → DESIGN. → DELIVER., 2600ms hold, 680ms gooey morph, reduced-motion static
- **Manifesto rise**: word-by-word stagger from below (yPercent 30 → 0, 0.08s stagger)
- **Notch pop**: card notch tab scales from 0.9 → 1 on viewport entry
- **Fan tilt**: Achievements cards rotate(-2 to 2deg), scrub-straighten on scroll proximity
- **Menu link character-scatter**: GSAP SplitText radial push on cursor entry (±15px X / ±20px Y, ±8° rotation, 0.4s power3.out, 12ms stagger, elastic.out(1,0.5) return, reduced-motion fallback to static text)
- **Directional scroll reveal**: content blocks enter from off-viewport on an axis-specific direction (right-to-left for image clusters, bottom-up as default) at their scroll trigger point - distinct from the existing card stagger opacity reveal. Vary entry axis per section type: project cards bottom-up, gallery images side-in.
- **Background color scrub**: section background transitions gradually along scroll progress (black canvas warming toward an intermediate tone derived from the orange token at discipline section boundaries, no new hues).
- **Gallery highlight pulse**: orange circle badge scale loop (1 → 1.15 → 1, 2s ease-in-out infinite)
- **Footer headline char reveal**: similar to hero, smaller stagger (0.03s)

### Differentiation Log
| Their mechanic | Our version | Why different |
|---|---|---|
| Orange hover tint on images | Scale 1.05 + brightness 1.1 | Avoid identical orange overlay use |
| Scribble strike-through | Character-scatter radial push (GSAP SplitText) | Completely different mechanic class (radial dispersion vs line effect), not a line-effect variant |
| Uniform scroll entry direction | Directional scroll reveal (axis-specific) | Varies per section type (cards bottom-up, gallery side-in) for intentional rhythm vs uniform entry |
| Multi-hue background scrub | Background color scrub (orange/black derived) | Intermediate tone derived from orange token without introducing new hues |
| Partner logo marquee | Skill labels marquee | Different content domain |
| Helmet portrait motif | Pure kinetic type hero, no image | No face in hero, type-first identity |
| Numbered gallery badge (plain circle) | Orange stroke circle + index | Visual weight adjusted |
| Serif + sans mixing | Single sans family (Geist) | Consistency with existing theme |
| Static section titles | FlippingWordSwap char-flip on hover/focus | Kinetic headline interaction vs static type |
| Static footer headline | TextMorph gooey word cycle | Ambient motion headline vs fixed statement |
| FanStack tilt cards for proof | CardHandGallery arc fan with lifted active card | Selectable certificate fan with side detail vs decorative tilt stack |

## Component Inventory

Bespoke (keep, extend):
- `Hero` — typographic char-stagger + pinned scroll-scrub exit (no portrait)
- `TopoBackground` — ambient contour-field canvas ported from `terrain-erosion-carve` (no interaction)
- `AboutExperience` — pinned horizontal scrub, staggered top/bottom cards + year line
- `AboutEducation` — vertical scrub, growing year line + card stack
- `DriftWord` — keep as-is (PROOF instance removed with achievements rework)
- `WowStrip` — keep, add second instance for footer
- `MagneticButton` — keep
- `ProjectCard` — rebuild with notch + tab + orange hover frame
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
- `FanStack` — fanned tilted cards with scrub-straighten (retired from Achievements; kept for potential reuse)
- `HamburgerMenu` — fullscreen with giant links + character-scatter hover + cycling bg
- `FooterMarquee` — duplicate WowStrip logic, skills at bottom

21st.dev-sourced (under `components/ui/`, owned source — read before use, keep orange/black tokens):
- `flipping-word-swap` — Work + Achievements headlines
- `card-hand-gallery` — Achievements certificate fan (3 placeholders)
- `text-morph` — Footer BUILD./DESIGN./DELIVER. sequence
- `terrain-erosion-carve` — source port for `TopoBackground` (ambient layer only)

## Accessibility Checks

- Hero name: `aria-label` on each word wrapper, chars `aria-hidden`, reads "MANHILL DWINARNO" once
- Manifesto italic: semantic `<em>` not `<i>`, preserved in reading order
- Notched cards: focus ring outside orange border, tab year readable (WCAG AA contrast)
- Fan stack: keyboard nav reaches all cards despite visual tilt, focus brings card front
- Fullscreen menu: focus trap (Dialog primitive), Escape closes, restores scroll position
- Gallery: Dialog focus trap, left/right arrow nav between images, close on Escape/backdrop click

## Stack Reality Check

✅ Installed: Next.js 16.3.5, GSAP, Lenis, Framer Motion, shadcn (Base UI), Tailwind v4  
✅ Picsum placeholders until real Cloudinary URLs  
❌ Not installed: any Cloudinary SDK, `@vercel/analytics` (add in v4)  
📋 To add: real project covers, achievement photos for fan stack
