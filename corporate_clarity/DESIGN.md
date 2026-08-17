---
name: Corporate Clarity
colors:
  surface: '#f9f9ff'
  surface-dim: '#d3daef'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f1f3ff'
  surface-container: '#e9edff'
  surface-container-high: '#e1e8fd'
  surface-container-highest: '#dce2f7'
  on-surface: '#141b2b'
  on-surface-variant: '#434655'
  inverse-surface: '#293040'
  inverse-on-surface: '#edf0ff'
  outline: '#737686'
  outline-variant: '#c3c6d7'
  surface-tint: '#0053db'
  primary: '#004ac6'
  on-primary: '#ffffff'
  primary-container: '#2563eb'
  on-primary-container: '#eeefff'
  inverse-primary: '#b4c5ff'
  secondary: '#555f6d'
  on-secondary: '#ffffff'
  secondary-container: '#d6e0f1'
  on-secondary-container: '#596372'
  tertiary: '#006242'
  on-tertiary: '#ffffff'
  tertiary-container: '#007d55'
  on-tertiary-container: '#bdffdb'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dbe1ff'
  primary-fixed-dim: '#b4c5ff'
  on-primary-fixed: '#00174b'
  on-primary-fixed-variant: '#003ea8'
  secondary-fixed: '#d9e3f4'
  secondary-fixed-dim: '#bdc7d8'
  on-secondary-fixed: '#121c28'
  on-secondary-fixed-variant: '#3e4755'
  tertiary-fixed: '#6ffbbe'
  tertiary-fixed-dim: '#4edea3'
  on-tertiary-fixed: '#002113'
  on-tertiary-fixed-variant: '#005236'
  background: '#f9f9ff'
  on-background: '#141b2b'
  surface-variant: '#dce2f7'
typography:
  display-lg:
    fontFamily: Geist
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Geist
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-sm:
    fontFamily: Geist
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
  headline-lg-mobile:
    fontFamily: Geist
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  gutter: 24px
  margin: 32px
---

## Brand & Style

The design system is engineered for high-density data environments where clarity is the primary utility. The brand personality is professional, systematic, and transparent, aimed at enterprise stakeholders who require immediate insights without visual fatigue. 

The aesthetic follows a **Corporate Modern** approach. It leverages significant whitespace to reduce cognitive load and uses a strict hierarchical structure to guide the user's eye through complex data sets. Visual elements are restrained, using high-quality typography and a precise grid to convey a sense of reliability and institutional trust. The system avoids decorative flourishes in favor of functional elegance.

## Colors

The palette is anchored by a sophisticated corporate blue, used exclusively for primary actions and key data indicators. The background utilizes a very light cool gray to differentiate the canvas from the white surface containers (cards and modals).

- **Primary (#2563eb):** Reserved for call-to-actions, active navigation states, and primary KPI highlights.
- **Surface & Background:** Use `#ffffff` for interactive components and content cards to create "lift" against the `#f9fafb` application background.
- **Functional Colors:** Success (Green), Alert (Red), and Warning (Amber) are used with high intentionality for data status and trend indicators. They should be paired with neutral backgrounds to ensure accessibility.
- **Grayscale:** A tight range of grays manages text hierarchy, with `#111827` providing maximum legibility for body copy.

## Typography

This design system uses a dual-sans-serif approach. **Geist** is utilized for headlines and display text to provide a modern, technical precision. **Inter** is used for all body copy, data tables, and labels due to its exceptional legibility in small sizes and high-density environments.

Maintain a strict vertical rhythm by adhering to the defined line heights. For data-heavy tables, use `body-sm` to maximize information density without sacrificing readability. Labels for charts and captions should utilize `label-sm` with uppercase styling to differentiate them from interactive text.

## Layout & Spacing

The layout utilizes a **12-column fluid grid** for desktop, transitioning to a **4-column grid** for mobile. 

- **Desktop (1440px+):** 12 columns, 24px gutters, 32px side margins.
- **Tablet (768px - 1439px):** 12 columns, 16px gutters, 24px side margins.
- **Mobile (< 768px):** 4 columns, 16px gutters, 16px side margins.

A 4px baseline grid governs all component-level spacing. Internal padding for cards should standardise on `lg` (24px) to ensure data visualizations have enough "breathable" space. Group related inputs using `sm` (8px) spacing, while separating distinct content sections with `2xl` (48px).

## Elevation & Depth

Hierarchy is established through a combination of **Tonal Layers** and **Low-Contrast Outlines**. 

The background (`#f9fafb`) acts as the base. Interactive or content-containing elements (cards, tables, inputs) sit on the "Surface" tier (`#ffffff`). 

- **Surface Level:** Cards use a 1px solid border in `#e5e7eb`. 
- **Soft Elevation:** Only use shadows for floating elements like dropdowns, tooltips, or modals. These shadows should be extremely diffused: `0px 4px 12px rgba(0, 0, 0, 0.05)`. 
- **Active State:** On hover, interactive cards may transition from the standard border to a slightly darker `#d1d5db` or show a very subtle `0px 2px 4px rgba(0, 0, 0, 0.03)` shadow to indicate interactivity.

## Shapes

The design system uses a **Soft** shape language to balance professional rigor with modern approachability.

- **Standard Elements:** Buttons, input fields, and small tags use `0.25rem` (4px) corner radius.
- **Containers:** Content cards and modals use `rounded-lg` (8px) to provide a clear but subtle distinction from the background.
- **Status Indicators:** Small "pills" or badges for status (e.g., "Active", "Pending") may use `rounded-xl` (12px) or full pill shapes to distinguish them from clickable buttons.

## Components

### Buttons
- **Primary:** Solid `#2563eb` with white text. 4px border radius.
- **Secondary:** White background with `#e5e7eb` border and `#4b5563` text.
- **Ghost:** No background or border; uses `#4b5563` text, transitioning to a light gray background on hover.

### Cards
- White background, 1px border (`#e5e7eb`), 8px border radius.
- Internal padding is 24px.
- Titles should use `headline-sm`.

### Data Tables
- Clean, borderless rows with a 1px `#e5e7eb` bottom divider.
- Header row uses `#f9fafb` background with `label-sm` (uppercase) text color `#4b5563`.
- Cell text uses `body-sm`.

### Input Fields
- 1px border (`#e5e7eb`), 4px radius. 
- Focus state: 1px border `#2563eb` with a 2px soft blue outer glow (halo).
- Placeholder text uses `#9ca3af`.

### Insights & Charts
- Use functional colors for trends (Green for +%, Red for -%).
- Minimalist line charts with a 2px stroke width. 
- Use subtle background fills (10% opacity of the functional color) for area charts.