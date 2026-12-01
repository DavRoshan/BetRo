---
name: Liquid Glass Acoustic
colors:
  surface: '#131313'
  surface-dim: '#131313'
  surface-bright: '#393939'
  surface-container-lowest: '#0e0e0e'
  surface-container-low: '#1b1b1b'
  surface-container: '#1f1f1f'
  surface-container-high: '#2a2a2a'
  surface-container-highest: '#353535'
  on-surface: '#e2e2e2'
  on-surface-variant: '#c7c7bf'
  inverse-surface: '#e2e2e2'
  inverse-on-surface: '#303030'
  outline: '#90918a'
  outline-variant: '#464742'
  surface-tint: '#c8c6c2'
  primary: '#ffffff'
  on-primary: '#30312e'
  primary-container: '#e4e2dd'
  on-primary-container: '#656461'
  inverse-primary: '#5e5e5b'
  secondary: '#ffb3b6'
  on-secondary: '#68001a'
  secondary-container: '#d5003f'
  on-secondary-container: '#ffe6e6'
  tertiary: '#ffffff'
  on-tertiary: '#2f3034'
  tertiary-container: '#e3e2e7'
  on-tertiary-container: '#646469'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e4e2dd'
  primary-fixed-dim: '#c8c6c2'
  on-primary-fixed: '#1b1c19'
  on-primary-fixed-variant: '#474744'
  secondary-fixed: '#ffdada'
  secondary-fixed-dim: '#ffb3b6'
  on-secondary-fixed: '#40000c'
  on-secondary-fixed-variant: '#920028'
  tertiary-fixed: '#e3e2e7'
  tertiary-fixed-dim: '#c7c6cb'
  on-tertiary-fixed: '#1a1b1f'
  on-tertiary-fixed-variant: '#46464b'
  background: '#131313'
  on-background: '#e2e2e2'
  surface-variant: '#353535'
typography:
  display-hero:
    fontFamily: Outfit
    fontSize: 56px
    fontWeight: '700'
    lineHeight: 64px
    letterSpacing: -0.03em
  display-hero-mobile:
    fontFamily: Outfit
    fontSize: 38px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-xl:
    fontFamily: Outfit
    fontSize: 40px
    fontWeight: '600'
    lineHeight: 48px
    letterSpacing: -0.025em
  headline-xl-mobile:
    fontFamily: Outfit
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Outfit
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-sm:
    fontFamily: Outfit
    fontSize: 20px
    fontWeight: '500'
    lineHeight: 28px
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Manrope
    fontSize: 17px
    fontWeight: '400'
    lineHeight: 26px
    letterSpacing: -0.01em
  body-md:
    fontFamily: Manrope
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 22px
    letterSpacing: 0em
  body-sm:
    fontFamily: Manrope
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
    letterSpacing: 0.005em
  label-lg:
    fontFamily: Manrope
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Manrope
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-xs:
    fontFamily: Manrope
    fontSize: 10px
    fontWeight: '700'
    lineHeight: 12px
    letterSpacing: 0.06em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-desktop: 1.5rem
  margin: 1rem
  margin-tablet: 2rem
  margin-desktop: 3rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
  space-2xl: 3rem
---

## Brand & Style

This design system blends deep acoustic luxury with fluid computational optics. Designed for premier digital sound stages and immersive audio interfaces, it balances pure physical presence with ethereal weightlessness.

### Aesthetic Principles
- **Acoustic Obsidian & Milk Light:** Absolute obsidian (`#000000`) surfaces form an infinite sonic void, illuminated by warm, high-luminance milk white (`#FAF8F3`) typography and highlights.
- **Optic Liquid Glass:** Translucent panes with refractive edge highlights, deep backdrop saturations, and specular borders simulate precision-cast acoustic glass.
- **Fluid Resonance:** Dynamic accentuation in Apple Red (`#FA2D55`) signals playback states, resonant frequencies, and fluid interaction ripples without overpowering the content-first audio artwork.
- **Sensory Balance:** Elements feel like precision hardware—sleek, grounded, and cool to the touch, reacting to sonic pressure and physical taps.

## Colors

The palette operates in strict chromatic hierarchy, driven by infinite contrast and selective chromatic intensity:

- **Primary (`#FAF8F3` - Milk White):** Primary text, dominant specular refractions, prominent controls, and high-fidelity glyphs. Delivers warm, non-fatiguing luminance compared to stark digital white.
- **Secondary (`#FA2D55` - Apple Red / Sonic Crimson):** The active resonance color. Denotes active playback scrubbers, dynamic fluid peaks, live broadcast signals, and primary action confirmation.
- **Tertiary (`#86868B` - Muted Alloy):** Secondary labels, inactive timeline tracks, structural wirelines, and metadata tags.
- **Neutral (`#000000` - Absolute Obsidian):** The base ground. Preserves pure AMOLED power savings and allows vibrant album artwork to cast natural atmospheric radiance.

### Translucent Glass Fill & Border Tiers
- **Glass Base:** `rgba(255, 255, 255, 0.04)` to `rgba(255, 255, 255, 0.08)` fill over deep black.
- **Glass Specular Border:** `rgba(255, 255, 255, 0.22)` top/left inner rim falling off to `rgba(255, 255, 255, 0.06)` bottom/right.
- **Liquid Sheen Highlight:** Linear specular gradient at 135° with stop points `rgba(255, 255, 255, 0.35)` to `transparent`.

## Typography

Typography establishes an architectural acoustic rhythm. **Outfit** serves as the headline and display voice, delivering sculptural geometric authority with open circular counters. **Manrope** anchors body copy, metadata, and track listings with crisp vertical metrics and natural legibility under heavy optical blur.

### Scaling & Legibility Rules
- For display sizes over `32px`, tracking compresses tightly (`-0.02em` to `-0.03em`) to mimic physical compression.
- Body text remains uncompressed with neutral tracking to avoid letter collisions across translucent glass backgrounds.
- High-saturation artwork backdrops demand an underlaid dynamic luminance drop or localized vignette (`linear-gradient(rgba(0,0,0,0.6), transparent)`) to maintain AA contrast compliance.

## Layout & Spacing

The spatial architecture adheres to an exacting 8px baseline rhythm across fluid responsive column grids:

- **Mobile (0–599px):** 4 fluid columns, `16px` (`margin`) outer boundary margin, `16px` (`gutter`) column separation. Compact controls hug the thumb reach zone in the bottom 40% of the viewport.
- **Tablet (600–1023px):** 8 fluid columns, `32px` (`margin-tablet`), `20px` gutters. Split-view player/queue transitions begin here.
- **Desktop (1024px+):** 12 fluid columns with centered max-width constraint of `1440px`, `48px` (`margin-desktop`), and `24px` (`gutter-desktop`).

### Spatial Rhythm
- **Micro-Gaps (`space-xs` = 4px, `space-sm` = 8px):** Used exclusively for icon-to-label offsets, track duration badges, and scrubber handles.
- **Component Padding (`space-md` = 16px, `space-lg` = 24px):** Standard inner breathing room for glass capsules, bottom sheets, and floating mini-players.
- **Structural Separation (`space-xl` = 32px, `space-2xl` = 48px):** Section breaks between album discography tracks, hero artwork banners, and related acoustic lists.

## Elevation & Depth

Visual depth is achieved through optical physics rather than heavy drop shadows: frosted refractive layering, chromatic saturation boosting, and selective dual-edge borders.

### The Optical Glass Continuum
1. **Level 0 (Void Ground):** `#000000` AMOLED raw surface. No blur, no transparency.
2. **Level 1 (Sub-glass Sheen):** Dynamic background artwork blurred at `32px` to `64px` with a `140%` saturation boost.
3. **Level 2 (Liquid Glass Panel):** `rgba(255, 255, 255, 0.08)` base fill, `backdrop-filter: blur(24px) saturate(180%)`, and an ultra-fine border: `1px solid rgba(255, 255, 255, 0.22)`.
4. **Level 3 (Floating Acoustic Capsule):** Floating modal player or active track controls. Base fill elevated to `rgba(255, 255, 255, 0.12)`, `backdrop-filter: blur(32px) saturate(200%)`. Soft, highly diffused atmospheric drop: `box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.35)`.
5. **Level 4 (Resonant Overdrive):** Tapped or scrubber-active elements emitting subtle dynamic halo glow using the active red accent: `0 0 24px rgba(250, 45, 85, 0.45)`.

## Shapes

The design system employs **Level 2 (Rounded)** geometric curvature:

- **Base Radius (`0.5rem` / 8px):** Micro tags, scrub thumbs, context popovers, and mini list thumbnails.
- **Intermediate Radius (`1rem` / 16px - `rounded-lg`):** Album artwork cards, modal action menus, volume housings, and player capsules.
- **Outer Shell Radius (`1.5rem` / 24px - `rounded-xl`):** Primary player sheets, floating navigation islands, and oversized media hero displays.
- **Continuous Pill Curvature:** Universal for interactive pill buttons, transport controls, and dynamic live tags (`border-radius: 9999px`).

## Components

### 1. Liquid Glass Capsule Buttons
- **Primary:** Full pill shape, filled with Milk White (`#FAF8F3`), label set in `#000000` (`Outfit 600`). On active touch, scale depresses to `0.97` with a rapid liquid expansion ripple.
- **Secondary (Glass):** Backdrop blur `24px`, background `rgba(255, 255, 255, 0.08)`, border `1px solid rgba(255, 255, 255, 0.22)`. Text `#FAF8F3`. Hover/press illuminates the glass to `rgba(255, 255, 255, 0.16)`.
- **Destructive/Sonic Accent:** Liquid crimson tint `rgba(250, 45, 85, 0.2)` with a solid `#FA2D55` border and glowing halo.

### 2. Audio Cards & Player Archetypes
- **Liquid Glass Classic:** Frosted floating rectangular panel with 16px inner radius, dual-layer top-edge highlight, displaying track metadata, elapsed time, and airplay routing.
- **Full Art Fade:** Edge-to-edge album visual fading via a seamless cubic gradient into obsidian black at the lower 40%, placing playback scrubbers directly on top of dark glass scrims.
- **Vinyl Disc Style:** High-gloss rotating circular disc visual (`border-radius: 9999px`) featuring grooved circular concentric rings (`rgba(255, 255, 255, 0.05)`), projecting out of a frosted glass sleeve envelope.

### 3. Track Lists & Cells
- **Row Architecture:** 56px height, transparent background at rest. On press, a localized water-drop ripple expands from the contact point as `rgba(255, 255, 255, 0.08)`.
- **Typography Matrix:** Track title in `#FAF8F3` (`body-md`), artist/album subtext in `#86868B` (`body-sm`). Active track swaps title color to `#FA2D55` paired with an animated 3-bar fluid acoustic equalizer.

### 4. Audio Inputs & Scrubbers
- **Timeline & Volume Sliders:** 4px tall obsidian track with `rgba(255, 255, 255, 0.15)` unplayed fill. Active progress filled with continuous `#FAF8F3` (or `#FA2D55` in live modes).
- **Fluid Scrubber Handle:** 16px circular bead, Milk White glass with a specular drop-shadow. Touching the scrubber expands it fluidly to a 24px water-droplet capsule with time indicators floating above.

### 5. Selection Controls (Checkboxes, Radios, Toggles)
- **Toggles:** 50px x 30px pill enclosure. Off state: `rgba(255, 255, 255, 0.1)`. On state: `#FA2D55` glowing backing with a solid `#FAF8F3` floating physical glass puck.
- **Checkboxes & Radios:** Minimalist rings with a `1.5px` border of `rgba(255, 255, 255, 0.3)`. Selected state fills with milk-glass luminance and a sharp obsidian checkmark icon.