---
version: "alpha"
name: "AURA | Wear The Statement"
description: "Aura Wear Background Effect is designed for delivering a visual treatment or immersive background effect. Key features include atmospheric visuals, motion depth, and flexible presentation layering. It is suitable for visual-first pages, motion studies, and atmospheric hero treatments."
colors:
  primary: "#C8A96E"
  secondary: "#BFDBFE"
  tertiary: "#3B82F6"
  neutral: "#FFFFFF"
  background: "#C8A96E"
  surface: "#FFFFFF"
  text-primary: "#A0A0A0"
  text-secondary: "#FFFFFF"
  border: "#FFFFFF"
  accent: "#C8A96E"
typography:
  display-lg:
    fontFamily: "Bebas Neue"
    fontSize: "144px"
    fontWeight: 400
    lineHeight: "122.4px"
    letterSpacing: "-0.05em"
  body-md:
    fontFamily: "Inter"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "22.75px"
  label-md:
    fontFamily: "Inter"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: "16px"
    letterSpacing: "1.2px"
    textTransform: "uppercase"
rounded:
  md: "0px"
spacing:
  base: "4px"
  sm: "1px"
  md: "4px"
  lg: "8px"
  xl: "10.22px"
  gap: "4px"
  card-padding: "8px"
  section-padding: "24px"
components:
  button-primary:
    backgroundColor: "{colors.neutral}"
    textColor: "#000000"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: "12px"
  button-secondary:
    textColor: "{colors.neutral}"
    rounded: "{rounded.md}"
    padding: "32px"
  button-link:
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: "0px"
  card:
    rounded: "{rounded.md}"
    padding: "16px"
---

## Overview

- **Composition cues:**
  - Layout: Grid
  - Content Width: Bounded
  - Framing: Glassy
  - Grid: Strong

## Colors

The color system uses dark mode with #C8A96E as the main accent and #FFFFFF as the neutral foundation.

- **Primary (#C8A96E):** Main accent and emphasis color.
- **Secondary (#BFDBFE):** Supporting accent for secondary emphasis.
- **Tertiary (#3B82F6):** Reserved accent for supporting contrast moments.
- **Neutral (#FFFFFF):** Neutral foundation for backgrounds, surfaces, and supporting chrome.

- **Usage:** Background: #C8A96E; Surface: #FFFFFF; Text Primary: #A0A0A0; Text Secondary: #FFFFFF; Border: #FFFFFF; Accent: #C8A96E

- **Gradients:** hover:bg-gradient-to-b hover:from-white/20 hover:to-transparent, bg-gradient-to-t from-primary to-transparent, bg-gradient-to-r from-primary to-transparent via-primary/80, bg-gradient-to-t from-primary to-primary/30 via-transparent

## Typography

Typography pairs Bebas Neue for display hierarchy with Inter for supporting content and interface copy.

- **Display (`display-lg`):** Bebas Neue, 144px, weight 400, line-height 122.4px, letter-spacing -0.05em.
- **Body (`body-md`):** Inter, 14px, weight 400, line-height 22.75px.
- **Labels (`label-md`):** Inter, 12px, weight 600, line-height 16px, letter-spacing 1.2px, uppercase.

## Layout

Layout follows a grid composition with reusable spacing tokens. Preserve the grid, bounded structural frame before changing ornament or component styling. Use 4px as the base rhythm and let larger gaps step up from that cadence instead of introducing unrelated spacing values.

Treat the page as a grid / bounded composition, and keep that framing stable when adding or remixing sections.

- **Layout type:** Grid
- **Content width:** Bounded
- **Base unit:** 4px
- **Scale:** 1px, 4px, 8px, 10.22px, 12px, 16px, 24px, 32px
- **Section padding:** 24px, 32px, 48px, 96px
- **Card padding:** 8px, 16px, 24px, 32px
- **Gaps:** 4px, 8px, 16px, 24px

## Elevation & Depth

Depth is communicated through glass, border contrast, and reusable shadow or blur treatments. Keep those recipes consistent across hero panels, cards, and controls so the page reads as one material system.

Surfaces should read as glass first, with borders, shadows, and blur only reinforcing that material choice.

- **Surface style:** Glass
- **Borders:** 0.67px #FFFFFF
- **Shadows:** rgba(255, 255, 255, 0.06) 0px 0px 0px 1px, rgba(255, 255, 255, 0.06) 0px 1px 1px -0.5px, rgba(255, 255, 255, 0.06) 0px 3px 3px -1.5px; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0.5) 0px 24px 24px -12px
- **Blur:** 2px, 4px, 8px

### Techniques
- **Gradient border shell:** Use a thin gradient border shell around the main card. Wrap the surface in an outer shell with 4px padding and a 8px radius. Drive the shell with linear-gradient(rgba(255, 255, 255, 0.1), rgba(0, 0, 0, 0)) so the edge reads like premium depth instead of a flat stroke. Keep the actual stroke understated so the gradient shell remains the hero edge treatment. Inset the real content surface inside the wrapper with a slightly smaller radius so the gradient only appears as a hairline frame.

## Shapes

Shapes rely on a tight radius system anchored by 4px and scaled across cards, buttons, and supporting surfaces. Icon geometry should stay compatible with that soft-to-controlled silhouette.

Use the radius family intentionally: larger surfaces can open up, but controls and badges should stay within the same rounded DNA instead of inventing sharper or pill-only exceptions.

- **Corner radii:** 4px, 8px, 9999px
- **Icon treatment:** Linear
- **Icon sets:** Solar, Simple Icons

## Components

Anchor interactions to the detected button styles. Reuse the existing card surface recipe for content blocks.

### Buttons
- **Primary:** background #FFFFFF, text #000000, radius 0px, padding 12px, border 0px solid rgb(229, 231, 235).
- **Secondary:** text #FFFFFF, radius 0px, padding 32px, border 0px 0px 0.666667px solid rgba(255, 255, 255, 0.1).
- **Links:** text #A0A0A0, radius 0px, padding 0px, border 0px solid rgb(229, 231, 235).

### Cards and Surfaces
- **Card surface:** border 0px solid rgb(229, 231, 235), radius 0px, padding 16px, shadow none.
- **Card surface:** radius 0px, padding 16px, shadow none.
- **Card surface:** radius 0px, padding 32px, shadow none.

### Iconography
- **Treatment:** Linear.
- **Sets:** Solar, Simple Icons.

## Do's and Don'ts

Use these constraints to keep future generations aligned with the current system instead of drifting into adjacent styles.

### Do
- Do use the primary palette as the main accent for emphasis and action states.
- Do keep spacing aligned to the detected 4px rhythm.
- Do reuse the Glass surface treatment consistently across cards and controls.
- Do keep corner radii within the detected 4px, 8px, 9999px family.

### Don't
- Don't introduce extra accent colors outside the core palette roles unless the page needs a new semantic state.
- Don't mix unrelated shadow or blur recipes that break the current depth system.
- Don't exceed the detected expressive motion intensity without a deliberate reason.

## Motion

Motion feels expressive but remains focused on interface, text, and layout transitions. Timing clusters around 150ms and 300ms. Easing favors ease and 0. Hover behavior focuses on color and text changes. Scroll choreography uses GSAP ScrollTrigger for section reveals and pacing.

**Motion Level:** expressive

**Durations:** 150ms, 300ms, 700ms, 500ms, 25000ms

**Easings:** ease, 0, 0.2, 1), cubic-bezier(0.4, cubic-bezier(0

**Hover Patterns:** color, text, opacity, stroke, gap

**Scroll Patterns:** gsap-scrolltrigger

## WebGL

Reconstruct the graphics as a full-bleed background field using canvas-backed effect. The effect should read as retro-futurist, technical, and meditative: dot-matrix particle field with amber on black and sparse spacing. Build it from dot particles + soft depth fade so the effect reads clearly. Animate it as slow breathing pulse. Interaction can react to the pointer, but only as a subtle drift. Preserve dom fallback.

**Id:** webgl

**Label:** WebGL

**Stack:** WebGL

**Insights:**
  - **Scene:**
    - **Value:** Full-bleed background field
  - **Effect:**
    - **Value:** Dot-matrix particle field
  - **Primitives:**
    - **Value:** Dot particles + soft depth fade
  - **Motion:**
    - **Value:** Slow breathing pulse
  - **Interaction:**
    - **Value:** Pointer-reactive drift
  - **Render:**
    - **Value:** Canvas-backed effect

**Techniques:** Dot matrix, Breathing pulse, Pointer parallax, Noise fields, DOM fallback

**Code Evidence:**
  - **HTML reference:**
    - **Language:** html
    - **Snippet:**
      ```html
      <!-- WebGL/Canvas Laser Background -->
      <canvas id="laser-canvas" class="fixed inset-0 pointer-events-none z-0 opacity-60"></canvas>

      <!-- Progressive Bottom Blur -->
      ```
