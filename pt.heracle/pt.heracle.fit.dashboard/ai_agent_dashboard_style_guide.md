# Dashboard Style Guide for AI Agent

Use this document as the source of truth when generating new screens, components, or variants for this product. The goal is to keep every page visually consistent with the reference designs.

## 1) Overall Style

The interface is a **soft, premium, minimalist dashboard** with a clean medical/analytics feel.

Core traits:
- Light background with subtle depth
- Large rounded cards and pills
- Soft shadows, never harsh borders
- High whitespace and calm spacing
- Neon-lime accent used sparingly for emphasis
- Blue used as a secondary data color
- Typography is bold, clear, and modern
- Charts are simple and readable, not decorative

The mood should feel:
**clean, advanced, trustworthy, friendly, premium**

## 2) Visual Language

### Background
- Main canvas: very light gray or off-white
- Optional abstract blurred background shapes
- Background must stay quiet so cards remain the focus

### Cards
- Use large rounded rectangles with soft shadow
- Card corners should be highly rounded
- Card surfaces should be white or near-white
- Maintain generous internal padding
- Avoid dense borders and sharp edges

### Accent Usage
Use the accent color only for:
- Primary KPI highlights
- Selected nav item
- Active chart bars or progress indicators
- Small status badges
- Important callouts

Do not overuse the accent color. It should feel like a highlight, not a fill for everything.

## 3) Color System

### Primary Palette
- Background: very light gray / white
- Surface: pure white
- Primary accent: neon lime / yellow-green
- Secondary accent: soft sky blue
- Text primary: near-black
- Text secondary: medium gray
- Muted text and labels: light gray

### Color Behavior
- Accent green should be used for positive state, active selection, and top KPI cards
- Blue should be used as a contrast color in charts and visitor/user grouping visuals
- Neutral grays should dominate the rest of the UI
- Status colors should stay soft and pastel, not saturated or alarming

## 4) Typography

### Type Style
- Use a modern sans-serif font
- Headings should be bold and compact
- Large numeric KPIs should be prominent and easy to scan
- Labels should be small, light, and spaced cleanly

### Hierarchy
1. Page title: large and bold
2. Section title: medium bold
3. KPI number: very large and dominant
4. Supporting text: smaller and muted
5. Micro labels: light and subtle

### Rules
- Keep line lengths short
- Do not use decorative fonts
- Avoid excessive capitalization
- Numbers should be the most visually dominant content in analytics cards

## 5) Layout Structure

### Main Composition
The dashboard layout follows a clear structure:
- Left sidebar navigation
- Top utility/header area
- KPI summary cards across the top
- Main analytics section in the center
- Supporting charts and progress panels on the right or lower area

### Spacing
- Use generous outer padding
- Keep consistent gaps between cards
- Preserve visual rhythm across rows and columns
- Avoid crowded grids

### Grid Behavior
- Prefer a clean 12-column style layout
- Mix wide cards with smaller summary cards
- Use asymmetry carefully, but keep balance
- Primary content should occupy the largest visible area

## 6) Navigation Style

### Sidebar
- Slim, vertical, and minimal
- Icons paired with short labels
- Active item should have a soft filled background or accent indicator
- Inactive items should be muted and unobtrusive
- Sidebar must not feel heavy or dark

### Top Bar
- Search, profile, notifications, and quick actions should be compact
- Use rounded pills for filters and date selectors
- Keep header controls aligned and lightweight

## 7) Card Patterns

### KPI Card
Typical structure:
- Small icon at the top
- Large value in the center
- Short descriptor below
- Optional percentage or trend badge
- Optional tiny action icon in the corner

KPI cards should feel airy and premium. One card may be highlighted with the accent color while others remain neutral.

### Analytics Card
- Include a title and optional time filter
- Use simple bar charts or progress indicators
- Keep chart labels small
- Use the accent color for the most important data series
- Use blue for comparison series

### Visitor / Breakdown Card
- Circular or bubble-style grouping visuals are acceptable
- Keep the geometry soft and rounded
- Use small labels and thin supporting text
- Add compact progress bars beneath when needed

### Progress / Activity Card
- Show one leading image or illustration if helpful
- Include checklist items or tracked metrics
- Use compact status tags
- Keep content structured and easy to scan

## 8) Chart Style

### Preferred Charts
- Vertical bar charts
- Simple progress bars
- Bubble grouping visuals
- Small trend indicators

### Chart Rules
- Keep charts minimal and legible
- Round bar edges when possible
- Use limited color categories
- Highlight one data series strongly and keep others secondary
- Avoid dense grids, heavy axes, and cluttered legends

### Chart Labels
- Use short month labels or compact time labels
- Show only essential values
- Tooltips and hover states should be subtle and clean

## 9) Buttons, Chips, and Controls

### Buttons
- Rounded pill or soft rounded rectangle
- Primary buttons can be dark or accent-filled depending on context
- Secondary buttons should be light with subtle borders or shadows
- Button labels should be short

### Chips / Filters
- Use small rounded pills
- Selected chips can be filled or softly highlighted
- Unselected chips should be low contrast
- Date ranges and time filters should feel lightweight

### Icons
- Simple line icons
- Small size
- Use consistent stroke weight
- Avoid detailed or overly playful icons

## 10) Shadows, Depth, and Effects

### Shadows
- Use very soft shadows only
- Shadows should create lift, not heaviness
- Avoid strong drop shadows or sharp glows

### Highlights
- Subtle glow may be used behind active accent cards
- Keep glow diffuse and minimal
- The design should still feel refined even without glow effects

### Blur and Background Effects
- Soft blurred abstract shapes are allowed in the background
- Background effects must never reduce readability

## 11) Content Tone

The copy should be:
- Short
- Friendly
- Functional
- Professional
- Easy to scan

Examples of suitable copy tone:
- “This month”
- “Active goals”
- “Visitor breakdown”
- “Weekly progress”
- “Medical analytics”

Avoid long paragraphs, marketing-heavy language, and overly dramatic phrasing.

## 12) Interaction States

### Hover
- Slight elevation or subtle tint change
- No aggressive motion
- Keep transitions smooth and calm

### Active / Selected
- Accent fill or accent outline
- Clear but restrained contrast
- Selected state should be visible at a glance

### Disabled
- Lower opacity
- Reduced contrast
- Still readable, but clearly inactive

## 13) Responsive Behavior

When adapting to smaller screens:
- Collapse side navigation into an icon rail or drawer
- Stack cards vertically
- Keep KPI cards visible near the top
- Preserve card rounding and spacing
- Avoid squeezing charts too tightly
- Keep key metrics readable without zooming

## 14) Do / Do Not

### Do
- Use soft white cards
- Use neon-lime only for emphasis
- Keep layouts airy and balanced
- Make numbers easy to scan
- Use rounded shapes everywhere
- Keep charts simple and clear
- Maintain consistent spacing across pages

### Do Not
- Do not use harsh shadows
- Do not use heavy dark panels
- Do not overcrowd the screen
- Do not mix too many accent colors
- Do not use complex chart styling
- Do not make icons inconsistent
- Do not let text compete with key metrics

## 15) AI Generation Rules

When generating new screens, the AI agent should:
1. Preserve the same light premium dashboard atmosphere
2. Reuse the same visual hierarchy
3. Keep accent color usage consistent and limited
4. Prefer rounded cards, pills, and smooth shadows
5. Use minimal, readable analytics visualizations
6. Keep spacing and alignment highly consistent
7. Match typography scale and tone across all pages
8. Avoid introducing a new style language unless explicitly requested

## 16) Design Summary

This design language is a **soft, modern, data-rich dashboard system**. Everything should feel polished, calm, and consistent. The strongest visual cues are:
- bright accent highlights
- rounded white cards
- clean typography
- soft shadows
- simple analytics visuals

Any new screen should look like it belongs to the same product family, even if the content changes.

