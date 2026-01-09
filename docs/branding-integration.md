# Djoppie Branding Integration

## Logo Implementation

The official Djoppie bot logo has been integrated into the console-style dashboard design.

### Logo Design

- **Type:** Orange robot/bot icon with circular design
- **Style:** Minimalist robot face with headphones/ears
- **Color:** #E07B28 (Djoppie Orange)
- **Format:** SVG (scalable vector graphic)
- **File:** `web/favicon.svg`

### Logo Components

```
- Outer circle ring
- Inner circle ring
- Robot head/face (rounded rectangle)
- Two circular eyes (white)
- Two ear pieces/headphones
```

## Brand Colors

### Primary Djoppie Orange

```css
--accent-orange: #E07B28;
```

**Usage in UI:**

- Logo glow effect
- Header cursor prompt (>)
- Section title prefixes (#)
- Form label prefixes (>)
- Brand accents throughout

### Color Hierarchy

1. **Cyan** (#00d9ff) - Primary interactive elements, links, active states
2. **Orange** (#E07B28) - Brand identity, prompts, prefixes
3. **Green** (#00ff88) - Success states, online status
4. **Red** (#ff5555) - Errors, offline status
5. **Amber** (#ffb86c) - Warnings, partial status

## Logo Placement

### Header Logo

- **Position:** Top left in header, before title
- **Size:** 32x32 pixels
- **Animation:** Subtle glow pulse (3s cycle)
- **Effect:** Orange drop-shadow that pulses

```css
.paw-icon {
  width: 32px;
  height: 32px;
  animation: logoGlow 3s ease-in-out infinite;
  filter: drop-shadow(0 0 4px rgba(224, 123, 40, 0.5));
}
```

### Favicon

- **File:** `favicon.svg`
- **Browser Tab:** Shows in all browser tabs
- **Bookmarks:** Appears in bookmark listings

## Brand Typography

### Title Treatment

```html
<h1>Djoppie DistCtl</h1>
```

- **Font:** Monospace (console style)
- **Case:** Title case
- **Color:** Cyan (#00d9ff)
- **Size:** 18px
- **Prefix:** $ (green)

### Subtitle

```
v0.2.0 | Gemeente Diepenbeek
```

## Console Prompts with Branding

**Orange-colored prompts:**

- `>` - Blinking cursor (header)
- `#` - Section headers
- `>` - Form field labels

**Green-colored prompts:**

- `$` - Command prefix in title

**Cyan-colored elements:**

- Primary buttons
- Active links
- Table headers
- Info states

## Animation Details

### Logo Glow

```css
@keyframes logoGlow {
  0%, 100% { filter: drop-shadow(0 0 4px rgba(224, 123, 40, 0.5)); }
  50%      { filter: drop-shadow(0 0 8px rgba(224, 123, 40, 0.8)); }
}
```

- **Duration:** 3 seconds
- **Easing:** ease-in-out
- **Loop:** Infinite
- **Effect:** Subtle breathing glow

### Cursor Blink

```css
@keyframes blink {
  0%, 49%  { opacity: 1; }
  50%, 100% { opacity: 0; }
}
```

- **Duration:** 1.5 seconds
- **Color:** Orange (#E07B28)
- **Loop:** Infinite

## Brand Voice

**Console/Terminal Style:**

- Professional IT tool
- Minimalist design
- Technical precision
- Efficient workflows
- System-level control

**Message Formatting:**

```
[OK]    Success operations
[ERR]   Error states
[WARN]  Warning messages
[INFO]  Information
[EXEC]  Processing
[SYS]   System messages
```

## Files Modified for Branding

1. **web/favicon.svg** - Created Djoppie bot logo
2. **web/style.css** - Added orange color variable and animations
3. **web/index.html** - Integrated logo image in header
4. **docs/branding-integration.md** - This documentation

## Brand Consistency Guidelines

### DO

✓ Use orange for brand identity markers (prompts, logo)
✓ Maintain console/terminal aesthetic
✓ Keep compact, efficient design
✓ Use monospace fonts
✓ Uppercase labels and commands
✓ Animate subtly (glows, blinks)

### DON'T

✗ Overuse orange (keep it accent-only)
✗ Add decorative elements
✗ Use gradients (flat design only)
✗ Deviate from monospace typography
✗ Add non-functional animations

## Future Branding Opportunities

**Potential enhancements:**

- Orange accent on primary button hover
- Orange border on focused inputs
- Orange success state variant
- Boot screen with animated logo
- ASCII art version of logo
- Loading spinner with orange accents

---

**Brand Identity:** Djoppie Bot by Gemeente Diepenbeek
**Color:** #E07B28 (Orange)
**Style:** Minimalist Console/Terminal
**Version:** 0.2.0
**Date:** 2026-01-09
