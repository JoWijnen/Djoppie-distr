# Djoppie DistCtl - Animated Loading Overlay

## Overview

The Djoppie Dashboard now features an **animated loading overlay** with the official Djoppie bot logo that provides visual feedback during operations. The loading animation includes rotating rings, pulsing glow effects, blinking eyes, and an optional progress bar.

## Features

### Animated Djoppie Logo

- **Outer ring:** Rotates clockwise (3s cycle)
- **Inner ring:** Rotates counter-clockwise (2s cycle)
- **Robot head:** Pulsing glow effect
- **Eyes:** Blinking animation every 3 seconds
- **Ears/Headphones:** Subtle vibration effect
- **Overall:** Orange drop-shadow with breathing glow

### Loading Indicators

- **Animated dots:** Three bouncing dots (cyan)
- **Custom messages:** Operation-specific status messages
- **Progress bar:** Optional progress indicator with percentage
- **Backdrop blur:** Subtle blur effect on background

### Visual Design

- **Size:** 120x120px logo
- **Colors:** Djoppie orange (#E07B28) with glow effects
- **Background:** Semi-transparent overlay (0.98 opacity)
- **Spacing:** Clean, centered layout with 24px gaps

## Usage

### Basic Loading (No Progress)

```javascript
// Show loading overlay with default message
showLoading();

// Hide loading overlay
hideLoading();
```

### Custom Loading Message

```javascript
// Show loading with custom message
showLoading('[ENFORCE] Installeren op PC-0123...');

// Later, hide loading
hideLoading();
```

### Loading with Progress Bar

```javascript
// Show loading with progress bar
showLoading('[BULK] Processing 50 targets...', true);

// Update progress
setLoadingProgress(25);  // 25%
setLoadingProgress(50);  // 50%
setLoadingProgress(75);  // 75%

// Update message during operation
updateLoadingMessage('[BULK] Processing target 35/50...');

// Complete
setLoadingProgress(100);
hideLoading();
```

## JavaScript API

### `showLoading(message, showProgress)`

Shows the loading overlay with animated Djoppie logo.

**Parameters:**

- `message` (string, optional) - Custom message to display (default: `'[EXEC] Processing request...'`)
- `showProgress` (boolean, optional) - Show progress bar (default: `false`)

**Example:**

```javascript
showLoading('[STATUS] Checking computer status...', false);
```

### `hideLoading()`

Hides the loading overlay and resets the progress bar.

**Example:**

```javascript
hideLoading();
```

### `setLoadingProgress(percent)`

Updates the progress bar fill and percentage text.

**Parameters:**

- `percent` (number) - Progress percentage (0-100)

**Example:**

```javascript
setLoadingProgress(66.7);  // Shows "67%" and fills bar to 66.7%
```

### `updateLoadingMessage(message)`

Updates the loading message without hiding/showing the overlay.

**Parameters:**

- `message` (string) - New message to display

**Example:**

```javascript
updateLoadingMessage('[ENFORCE] Installing package 3/10...');
```

## Animation Details

### Logo Animations

**Rotating Outer Ring:**

```css
animation: rotate-outer 3s linear infinite;
```

- Full 360° rotation clockwise
- 3 second duration
- Smooth linear timing

**Rotating Inner Ring:**

```css
animation: rotate-inner 2s linear infinite reverse;
```

- Full 360° rotation counter-clockwise
- 2 second duration
- Creates dynamic contrast with outer ring

**Pulsing Head:**

```css
animation: pulse-glow 2s ease-in-out infinite;
```

- Opacity: 1 → 0.85 → 1
- Glow: 8px → 16px → 8px
- Creates breathing effect

**Blinking Eyes:**

```css
animation: blink-eyes 3s ease-in-out infinite;
```

- Blink occurs at 93-97% of cycle
- ScaleY: 1 → 0.1 → 1 (vertical squash)
- Subtle opacity change

**Vibrating Ears:**

```css
animation: vibrate-left/right 1.5s ease-in-out infinite;
```

- Slight horizontal movement (±2px)
- Small rotation (±5deg)
- Opposite directions for left/right

### Text Animations

**Bouncing Dots:**

```css
animation: dot-bounce 1.4s ease-in-out infinite;
```

- Three dots with staggered delays (0s, 0.2s, 0.4s)
- Vertical movement: 0 → -10px → 0
- Opacity change for emphasis

### Progress Bar Animations

**Shimmer Effect:**

```css
animation: progress-shimmer 2s linear infinite;
```

- Light gradient sweeps across progress bar
- Translates from -100% to 100%
- Creates dynamic, active appearance

**Gradient Fill:**

- Cyan (#00d9ff) → Orange (#E07B28) → Green (#00ff88)
- Smooth color transition across width
- Console-style color scheme

## Implementation Examples

### Example 1: Simple API Call

```javascript
async function checkStatus() {
  const hostname = document.getElementById('hostname').value;

  showLoading('[STATUS] Checking status...');

  try {
    const response = await fetch(`/api/status/${hostname}`);
    const data = await response.json();
    displayResults(data);
  } catch (error) {
    showToast('Status check failed', 'error');
  } finally {
    hideLoading();
  }
}
```

### Example 2: Operation with Progress

```javascript
async function bulkOperation(targets) {
  showLoading(`[BULK] Processing ${targets.length} targets...`, true);

  let completed = 0;

  for (const target of targets) {
    updateLoadingMessage(`[BULK] Processing ${target}...`);

    await processTarget(target);

    completed++;
    const percent = (completed / targets.length) * 100;
    setLoadingProgress(percent);
  }

  hideLoading();
  showToast('Bulk operation complete!', 'success');
}
```

### Example 3: Multi-Step Process

```javascript
async function complexOperation() {
  showLoading('[INIT] Initializing...', true);

  // Step 1
  setLoadingProgress(0);
  await step1();

  // Step 2
  updateLoadingMessage('[VERIFY] Verifying data...');
  setLoadingProgress(33);
  await step2();

  // Step 3
  updateLoadingMessage('[PROCESS] Processing results...');
  setLoadingProgress(66);
  await step3();

  // Complete
  updateLoadingMessage('[DONE] Finalizing...');
  setLoadingProgress(100);
  await finalize();

  hideLoading();
}
```

## Theme Support

### Dark Mode (Default)

- Background: `rgba(10, 14, 39, 0.98)` (deep navy, semi-transparent)
- Text: Djoppie orange (#E07B28)
- Dots: Cyan (#00d9ff)
- Progress bar: Cyan → Orange → Green gradient

### Light Mode

- Background: `rgba(255, 255, 255, 0.98)` (white, semi-transparent)
- Text: Djoppie orange (#E07B28) - unchanged for brand consistency
- Dots: Adjusted cyan (#0099cc)
- Progress bar: Same gradient (adjusted colors)

Both themes maintain:

- Same animations and timing
- Same logo styling
- Same layout structure
- Backdrop blur effect

## Browser Compatibility

**Tested & Working:**

- Chrome/Edge (Chromium) ✓
- Firefox ✓
- Safari ✓
- Opera ✓

**CSS Features Used:**

- CSS Animations
- SVG with CSS styling
- Backdrop-filter (blur)
- CSS Custom Properties
- Transform origin
- Gradient backgrounds

## Performance Notes

### Optimizations

- SVG renders efficiently at any size
- CSS animations use GPU acceleration (transform, opacity)
- Backdrop-filter has good browser support
- Progress bar uses width transition (GPU-accelerated)

### Best Practices

- Always call `hideLoading()` in `finally` blocks
- Reset progress bar by calling `hideLoading()` (handles cleanup)
- Use progress bar for operations > 2 seconds
- Update messages for long operations to show progress

## Accessibility

### Considerations

- High contrast in both themes
- Large, visible logo (120px)
- Clear text labels
- Percentage displayed in progress bar
- Semi-transparent overlay maintains context

### Future Enhancements

- Add ARIA live region for screen readers
- Keyboard trap prevention
- Skip/cancel button for long operations
- Estimated time remaining

## Files Modified

**v0.3.0 Loading Animation:**

- `web/index.html` - Updated loading overlay structure with SVG logo
- `web/style.css` - Added animations and progress bar styles
- `web/app.js` - Enhanced loading functions with progress support
- `docs/loading-animation.md` - This documentation

## Code Reference

### HTML Structure

```html
<div id="loading" class="loading-overlay hidden">
  <div class="loading-content">
    <div class="loading-logo">
      <svg viewBox="0 0 384 384" class="djoppie-loader">
        <!-- Djoppie logo SVG elements -->
      </svg>
    </div>
    <div class="loading-text">
      <p id="loading-message">[EXEC] Processing request...</p>
      <div class="loading-dots">
        <span>.</span><span>.</span><span>.</span>
      </div>
    </div>
    <div id="loading-progress" class="progress-container hidden">
      <div class="progress-bar-fill" id="loading-progress-fill"></div>
      <span class="progress-text" id="loading-progress-text">0%</span>
    </div>
  </div>
</div>
```

### CSS Classes

- `.loading-overlay` - Full-screen overlay container
- `.loading-content` - Centered content wrapper
- `.loading-logo` - Logo container (120x120px)
- `.djoppie-loader` - SVG logo with animations
- `.loading-text` - Message and dots container
- `.loading-dots` - Animated bouncing dots
- `.progress-container` - Progress bar wrapper
- `.progress-bar-fill` - Gradient fill with shimmer
- `.progress-text` - Percentage overlay

## Console Integration

The loading messages follow the console-style format:

```
[EXEC]    General execution/processing
[STATUS]  Status checking operations
[ENFORCE] Software enforcement
[BULK]    Bulk operations
[INIT]    Initialization
[VERIFY]  Verification steps
[PROCESS] Processing data
[DONE]    Completion
```

---

**Feature:** Animated Loading Overlay with Progress Bar
**Version:** 0.3.0
**Logo:** Djoppie Bot (Orange Robot)
**Animations:** Rotating rings, pulsing glow, blinking eyes
**Date:** 2026-01-09
