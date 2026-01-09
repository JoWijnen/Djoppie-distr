# Djoppie DistCtl - Changelog v0.3.0

## Version 0.3.0 - Animated Loading Overlay

**Release Date:** 2026-01-09

### New Features

#### 1. Animated Djoppie Logo Loading Overlay

- **Full-screen animated loading indicator** featuring the official Djoppie bot logo
- **Multiple synchronized animations:**
  - Outer ring: Rotating clockwise (3s cycle)
  - Inner ring: Rotating counter-clockwise (2s cycle)
  - Robot head: Pulsing glow effect
  - Eyes: Blinking animation every 3 seconds
  - Ears/Headphones: Subtle vibration effect
- **Orange drop-shadow** with breathing glow effect
- **Backdrop blur** for enhanced visual separation

#### 2. Progress Bar Component

- **Optional progress indicator** for long-running operations
- **Real-time percentage display** overlaid on progress bar
- **Animated gradient fill** (cyan → orange → green)
- **Shimmer effect** for dynamic appearance
- **Smooth transitions** for progress updates

#### 3. Enhanced Loading Functions

- **Custom loading messages** per operation
- **Dynamic message updates** during execution
- **Progress tracking** with percentage display
- **Improved UX** for enforce and bulk operations

### Visual Improvements

#### Loading Animation

- Large, centered Djoppie logo (120x120px)
- Bouncing animated dots (...) in cyan
- Clean, modern layout with consistent spacing
- Semi-transparent overlay (0.98 opacity)

#### Theme Support

- **Dark mode:** Deep navy background with orange/cyan accents
- **Light mode:** White background with adjusted colors
- Both themes maintain animation quality and brand consistency

#### Console-Style Messages

Operation-specific loading messages:

- `[EXEC]` - General execution
- `[STATUS]` - Status checks
- `[ENFORCE]` - Software enforcement
- `[BULK]` - Bulk operations
- `[INIT]` - Initialization
- `[VERIFY]` - Verification
- `[PROCESS]` - Processing
- `[DONE]` - Completion

### Technical Details

#### New JavaScript Functions

```javascript
showLoading(message, showProgress)    // Enhanced with parameters
hideLoading()                         // Resets progress
setLoadingProgress(percent)           // Updates progress bar
updateLoadingMessage(message)         // Changes message during operation
```

#### CSS Animations Added

- `@keyframes rotate-outer` - Clockwise ring rotation
- `@keyframes rotate-inner` - Counter-clockwise ring rotation
- `@keyframes pulse-glow` - Pulsing head glow
- `@keyframes blink-eyes` - Realistic eye blinking
- `@keyframes vibrate-left/right` - Ear vibration
- `@keyframes dot-bounce` - Bouncing loading dots
- `@keyframes progress-shimmer` - Progress bar shimmer effect

#### Performance Optimizations

- GPU-accelerated animations (transform, opacity)
- Efficient SVG rendering
- Smooth transitions with hardware acceleration
- Minimal reflows/repaints

### Code Changes

#### Files Modified

1. **web/index.html**
   - Replaced simple spinner with full animated logo
   - Added progress bar structure
   - Updated version to v0.3.0

2. **web/style.css**
   - Added 200+ lines of animation CSS
   - Implemented progress bar styling
   - Added theme-specific adjustments

3. **web/app.js**
   - Enhanced `showLoading()` with parameters
   - Added `setLoadingProgress()` function
   - Added `updateLoadingMessage()` function
   - Updated `enforceProfile()` to use custom loading message

4. **docs/loading-animation.md**
   - Comprehensive documentation
   - Usage examples
   - API reference

5. **docs/changelog-v0.3.0.md**
   - This changelog

### Usage Examples

#### Basic Loading

```javascript
showLoading('[STATUS] Checking computer status...');
// ... perform operation ...
hideLoading();
```

#### Loading with Progress

```javascript
showLoading('[BULK] Processing 50 targets...', true);

for (let i = 0; i < targets.length; i++) {
  updateLoadingMessage(`[BULK] Processing ${targets[i]}...`);
  await processTarget(targets[i]);
  setLoadingProgress(((i + 1) / targets.length) * 100);
}

hideLoading();
```

### Browser Compatibility

**Fully Supported:**

- Chrome/Edge (Chromium) ✓
- Firefox ✓
- Safari ✓
- Opera ✓

**CSS Features:**

- CSS Animations (universal support)
- SVG styling (universal support)
- backdrop-filter (96%+ support)
- CSS Custom Properties (98%+ support)

### Accessibility

**Current:**

- High contrast in both themes
- Large, visible animations
- Clear percentage indicators
- Semi-transparent maintains context

**Future Considerations:**

- ARIA live regions for screen readers
- Keyboard accessibility
- Cancel/skip button for long operations
- Estimated time remaining

### Breaking Changes

**None.** This release is fully backward compatible.

### Deprecations

**None.**

### Bug Fixes

**None in this release.** This is purely a feature addition release.

### Known Issues

**None identified.**

### Migration Guide

No migration needed. The new features are automatically available:

1. **Existing code** using `showLoading()` and `hideLoading()` will automatically benefit from the new animated logo
2. **Optional parameters** can be added to leverage custom messages and progress bars
3. **No breaking changes** to existing functionality

### Examples in Codebase

#### Enforce Operation

```javascript
// Before
await apiGet(`/enforce/${hostname}`);

// After (v0.3.0)
showLoading(`[ENFORCE] Installeren op ${hostname}...`);
const response = await fetch(`/api/enforce/${hostname}`);
// ... handle response ...
hideLoading();
```

### Performance Impact

**Minimal to none:**

- SVG animations are GPU-accelerated
- No additional network requests
- CSS-only animations (no JavaScript polling)
- Efficient rendering pipeline

### Future Enhancements

**Potential additions for v0.4.0:**

- Estimated time remaining
- Cancel/abort button for long operations
- Sound effects toggle
- Custom animation speeds
- Alternative loading styles (minimal, detailed)
- Operation history/log viewer

### Credits

**Design:** Console-style aesthetic inspired by terminal interfaces
**Logo:** Official Djoppie bot (Gemeente Diepenbeek)
**Colors:** Djoppie brand orange (#E07B28) with cyan/green accents

### Feedback

For issues, suggestions, or feedback:

- Create an issue in the project repository
- Contact Gemeente Diepenbeek IT department

---

## Previous Versions

### v0.2.0 - Theme Toggle & Advanced Features

- Dark/Light mode toggle
- Bulk operations support
- Real-time monitoring
- Export/Import functionality

### v0.1.0 - Initial Release

- Core PowerShell module
- Web dashboard
- Basic operations (status, profiles, assignments, enforce)
- Software inventory

---

**Version:** 0.3.0
**Release Date:** 2026-01-09
**Type:** Feature Release
**Stability:** Stable
