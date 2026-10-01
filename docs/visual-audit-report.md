# Visual Fidelity Audit Report
Date: 2026-10-01  
Comparison: Portfolio sections vs. landonorris.com references

## Section-by-Section Analysis

### 1. Hero
**Reference**: landonorris-hero-section.png  
**What reference does**: Full-viewport lime with centered portrait photo, decorative hand-drawn lime signature overlay crossing the image, kinetic type wrapping edges ("HOME WE DID IT / WEEKEND IS HERE FOREVER"), lime text accent on select words  
**What we do**: Full-viewport lime with centered kinetic name type ("MANHILL DWINARNO"), small availability badge above, two-line tagline below, CTAs at bottom  
**Gap**: **LOW**  
**Cause**: Intentional differentiation per design.md (pure kinetic type hero vs portrait motif). Scale/whitespace/hierarchy correct.

---

### 2. Manifesto Strip
**Reference**: landonorris-partner-marquee-section.png (closest analog)  
**What reference does**: Off-white section with large serif headline "PARTNERS & CAMPAIGNS" + hand-drawn lime signature flourish, body copy on right, then horizontal scrolling marquee of partner logos (PlayStation, Quadrant, Hilton, Uber, etc.)  
**What we do**: Black section with horizontal scrolling text marquee of manifesto sentence fragments ("Software that lands" / "Hardware you can hold" / etc.) in outlined lime/white type  
**Gap**: **MED**  
**Cause**: No spec for manifesto visual treatment. Current implementation: flat marquee text without typographic hierarchy. Reference uses large static headline + decorative element + logo strip with vertical rhythm.

---

### 3. Skills Marquee + Featured Row
**Reference**: landonorris-partner-marquee-section.png (marquee), landonorris-below-hero-section.webp (card grid)  
**What reference does**: Marquee has generous top/bottom padding (~80px), partner logos scaled large with good breathing room. Card section below uses bento-style asymmetric grid with lime highlight frame on featured card.  
**What we do**: Skills marquee tightly packed (smaller padding), then "SELECTED" eyebrow + "Featured work" heading + body + 3-column card grid with DirectionalReveal  
**Gap**: **LOW**  
**Cause**: Correct hierarchy. Featured cards match reference scale/spacing.

---

### 4. WorkFilter (Discipline Tabs)
**Reference**: No direct analog (landonorris.com uses top nav, not mid-page filter tabs)  
**What reference does**: N/A  
**What we do**: Lime band with "ALL WORK" eyebrow, "Work by discipline" headline, body, shadcn Tabs with pill-style buttons ("All", "Engineering", "Visual", "Physical"), then 3-column grid below  
**Gap**: **LOW**  
**Cause**: Original design (no reference). Hierarchy + spacing correct.

---

### 5. Engineering Section
**Reference**: landonorris-below-hero-section.webp (general card grid pattern)  
**What reference does**: Asymmetric bento grid with one large hero card (left 2/3 width) + smaller cards stacked right. Cards have thin borders, notch-style year badge on corner, hover lime frame overlay.  
**What we do**: Black section with outlined "ENGINEERING" drift word, section heading, feature layout (large left card + 2 smaller right cards). Cards have rounded borders, notch tab with title+year, lime hover frame.  
**Gap**: **LOW**  
**Cause**: Matches reference pattern. Notch-pop animation added.

---

### 6. Visual Section  
**Reference**: Same as Engineering  
**What reference does**: (see above)  
**What we do**: Lime background with outlined "VISUAL" drift word, bento grid (large first card + grid of smaller cards)  
**Gap**: **LOW**  
**Cause**: Matches reference pattern with lime tone-shift.

---

### 7. Physical Section
**Reference**: Same as Engineering  
**What reference does**: (see above)  
**What we do**: Black section with "PHYSICAL" drift word, standard 3-column grid  
**Gap**: **LOW**  
**Cause**: Matches reference. Grid spacing correct.

---

### 8. About Section
**Reference**: No close match (landonorris.com has "WHAT'S UP ON SOCIALS" with fanned photo cards, not info cards)  
**What reference does**: Serif headline + fanned photo cards with rotation + scattered layout  
**What we do**: Lime section with "PROFILE" eyebrow, "About" headline, body, then 3-column card grid. Cards have emoji icons (📚, ⚡, 🎨), lime accent borders, tight hierarchy (icon → title → body).  
**Gap**: **MED**  
**Cause**: Generic card grid vs reference's scattered visual approach. **Emoji icons present** (📚 Education, ⚡ Build, 🎨 Visual). Cards lack visual interest — flat grid, no rotation/scatter, predictable layout.

---

### 9. Achievements Section  
**Reference**: landonorris-experience-section.png  
**What reference does**: Off-white/cream section with large serif headline "EXPERIENCE", subtitle, then 3 large rounded cards in horizontal row. Each card shows helmet product photo with lime highlight badge, title + year in corner. Cards have subtle hover tilt.  
**What we do**: Black section with outlined "PROOF" drift word, "COMPETITIONS AND HACKATHONS" eyebrow, "Achievements" headline, body, then 3 dark cards in row with title + year (lime accent) + body text. FanStack applies rotation at rest → scrub upright.  
**Gap**: **MED**  
**Cause**: Reference uses **product imagery as primary visual** (helmets fill ~70% card area), text secondary. We use **text-only cards** with no visual anchors. FanStack rotation present but cards lack the reference's bold image-first approach. Scale contrast weak (all text ~same size).

---

### 10. Contact Section
**Reference**: landonorris-contact-section.png  
**What reference does**: Off-white section with serif headline "CONNECT", two large rounded white cards side-by-side. Each card has icon cluster (helmet photos in fanned arrangement), large title ("BUSINESS ENQUIRIES" / social platform names), lime hover overlay on entire card, arrow indicator.  
**What we do**: Lime section with outlined "CONTACT" drift word, "Start with a hello" headline, body, then 2 white rounded cards (Email / GitHub) with title + handle + arrow. Clean card hover (border + bg shift to lime).  
**Gap**: **LOW**  
**Cause**: Matches reference structure. Cards simpler (no icon clusters) but hierarchy correct.

---

### 11. Footer
**Reference**: landonorris-footer-and-marquee-section.png  
**What reference does**: Black footer with massive serif headline "ALWAYS BRINGING THE FIGHT" (white + lime accents), hand-drawn lime signature overlay, centered helmet product photo below headline, sitemap columns (left: PAGES, right: FOLLOW ON), partner logo marquee strip at very bottom, lime accent line border on bottom edge.  
**What we do**: Black footer with lime 3-side frame, large sans headline "BUILD. DESIGN. DELIVER." (white + lime on last word), 2-column layout (left: headline, right: sitemap grid), skills pill strip below, copyright line.  
**Gap**: **MED**  
**Cause**: Reference uses **hero product image as focal point** below headline + decorative signature overlay. We have text-only footer. Headline animation now working (chars visible). Missing: visual anchor (product shot or graphic element), decorative overlay. Hierarchy correct but lacks reference's bold centerpiece.

---

## Elements with NO Coverage in docs/design.md

1. **Manifesto Strip visual treatment** — current implementation is plain marquee text; no spec for typographic hierarchy, decorative elements, or how it should differ from skills marquee  
2. **About card layout** — no spec for scattered vs grid, rotation, or card visual treatment beyond "profile cards"  
3. **Achievement card imagery** — PRD mentions "fanned cards" but no spec for whether cards should contain images, text-only, or product shots  
4. **Footer focal point** — design.md mentions "giant headline + skills strip" but no spec for centerpiece element (product shot, graphic, or decorative overlay)  
5. **Contact card icons** — no spec for icon treatment (simple text vs clustered imagery)  
6. **Section background color scrub timing** — created component but no spec for exact start/end trigger points or easing  
7. **Mobile card stacking** — no spec for how fanned/scattered layouts collapse on narrow viewports  

---

## Emoji/Decorative Icons Found

**Location**: About section, 3 cards  
- 📚 (books emoji) — Education card, lime circle badge  
- ⚡ (lightning emoji) — Build card, black circle badge  
- 🎨 (palette emoji) — Visual card, lime circle badge  

**Recommendation**: Replace with abstract geometric shapes or remove badges entirely. Emoji breaks the bold/lime-dominant visual language and reads as generic SaaS landing page. Reference site uses product photography and custom lime flourishes, never emoji.

---

## Summary by Gap Severity

### HIGH: None

### MED (3)
1. **Manifesto Strip** — flat marquee vs reference's hierarchical headline + marquee pattern  
2. **About cards** — generic grid vs reference's scattered/rotated photo layout  
3. **Achievements cards** — text-only vs reference's image-first product showcase  
4. **Footer** — text-only vs reference's hero product image centerpiece  

### LOW (7)
- Hero, Skills marquee, Featured row, WorkFilter, Engineering, Visual, Physical, Contact — all match reference composition/hierarchy  

---

## Recommendations (Do NOT fix yet)

1. **Remove emoji from About cards** — replace with abstract shapes or icon-free design  
2. **Manifesto Strip**: add large static headline above marquee, increase vertical padding  
3. **About cards**: explore scattered layout with subtle rotation (but avoid literal photo fan — differentiate)  
4. **Achievements**: consider adding abstract graphic element or color block per card (not product imagery, but visual anchor)  
5. **Footer**: add large abstract graphic or lime shape element as centerpiece below headline  
6. **Spec gaps**: document manifesto treatment, about layout, achievement visuals, footer focal point in design.md before implementation  

---

End of audit.
