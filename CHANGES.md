# Changelog

## Unreleased

## 1.9.4 (2026-12-28)

- Fixed an issue where a cached copy of the previous release could prevent the web app from working offline after an update.
- Choose Later to keep working, then open Update in the toolbar to review the changes again when you’re ready.

## 1.9.3 (2026-12-28)

- See the version and changes before updating. You can also find the installed version’s notes in Settings → About.
- After you change servers, sign-in and profile requests now use the same server without restarting the app.
- Fixed a startup issue that could leave the app blank after an update.
- Updated the app’s underlying libraries to address security and compatibility issues.
- [Desktop] The dashboard calendar now includes Persian dates, and the timer fits narrower windows without clipping digits.
- [Desktop] Added the Shab-e Yalda theme with seasonal colors and confetti. Removed the animated background and performance panel options.

## 1.9.2 (2026-12-10)

- Fix: Timer readout no longer overflows its card (clipped digits overlapping Today's Sessions) on mid-width windows — it now scales with the card width

## 1.9.1 (2026-12-07)

- Feat: Yalda moon matches the real moon phase on each year's Yalda night (30 Azar, Tehran) — a waxing gibbous, about 95% lit, for Yalda 1405 (2026-12-21) — with the crescent kept as a fallback before the app loads
- Feat: Richer Yalda confetti — crisp colour-matched pomegranates, arils, watermelon slices, khatam stars and pistachio leaves instead of emoji; stopping a timer fires corner bursts plus a drifting gold-star shower, and 8h+ Month Activity days pop like a split pomegranate
- Test: Add unit tests for the Yalda moon phase and the new confetti bursts

## 1.9.0 (2026-12-07)

- Feat: Shab-e Yalda (شب یلدا) theme — Persian-carpet palette (midnight indigo, pomegranate garnet, pistachio, candle gold) with a crescent moon and starfield, gilded termeh card clasps, gently falling pomegranates and twinkling khatam stars, corner pomegranate artwork, and Yalda confetti when stopping a timer or hovering 8h+ days in Month Activity (animations respect reduced-motion)
- Feat: Yalda season auto-theme — everyone gets the Yalda theme from 28 Azar to 1 Dey (Tehran time) once per year; each user's previous theme is restored afterwards, and switching away mid-season is respected
- Chore: Remove animated backgrounds (Aurora Drift, Wave, Bokeh Float, Ocean, Nebula, Lattice), their settings and the three.js dependency
- Chore: Remove the performance stats panel setting and the stats.js dependency; Settings → Behavior is desktop-only again
- Test: Add unit tests for Yalda season dates/theme restore and Yalda confetti

## 1.8.2 (2026-12-07)

- Style: Increase font sizes in the dashboard Month Activity calendar (month header, weekday labels, and Gregorian/Shamsi day numbers) for improved readability

## 1.8.1 (2026-12-07)

- Feat: Dashboard Month Activity — add Persian-script Shamsi (Jalali) calendar dates to the month header, dual-date day tiles, and hover tooltips using the bundled Vazirmatn font
- Test: Add unit tests for Shamsi/Jalali date conversion and month range formatting (including leap-year Nowruz transitions)

## 1.5.0 (2026-08-28)

- Feat: Animated backgrounds — six theme-aware variants (Aurora Drift, Wave, Bokeh Float, Ocean, Nebula, Lattice) selectable in Settings, re-tinting live with the active theme
- Feat: Ocean background — real-time spectral FFT ocean (JONSWAP spectrum, GPU FFT cascades, physical foam, Preetham sky) with a clock-driven sun, a textured self-luminous moon (vendored NASA albedo), and a moonlit night mode
- Feat: Ocean wave-character knob (calm swells ↔ stormy chop) mapped to the spectrum's wind speed
- Feat: Settings — Background style now uses the app's custom dropdown, with a memory warning for the heavy Ocean background
- Feat: Timer — suggest most-used project/tags for similar recent titles while typing, with keyboard navigation (arrows/Enter/Esc); edit tags while the timer is running; redesigned advanced options
- Feat: Page-header clock hands spin while a timer is running
- Feat: Dashboard — redesigned Recent Activity and Quick Actions cards; data-freshness indicator with hover-expand pill
- Feat: Tag admin — searchable tag input with icon/color pickers matching the admin style; tag lists and time entries render tags as proper chips
- Feat: Auto-suggest an icon and color for new tags as the title is typed in TagPicker/TagManager (`inferTagStyle`), until the user explicitly picks one
- Fix: Selected project label in the ProjectPicker now uses `text-base-content` instead of `text-neutral`, keeping it bright and legible in dark mode
- Perf: Ocean engine hot path is now allocation-free (removed per-frame Euler/array allocations); switching to light backgrounds frees ~50–110 MB heap + ~53 MB GPU with no leaks across switches
- Chore: Document the background system (variants, bridge protocol, moon, memory measurements) in `docs/background-animations.md`

## 1.4.6 (2026-04-22)

- Feat: Add `StartupWMClass=Time Tracker` to Linux `.desktop` file via custom Handlebars template, fixing taskbar icon grouping on GNOME/KDE/Wayland compositors
- Feat: Implement public feature registration check and update UI accordingly
- Feat: Trim device name in passkey registration request
- Chore: Add comprehensive tests for `RefreshController`

## 1.4.3 (2026-02-27)

- Fix: Use timezone-aware report filters (`start_date_after_tz` / `start_date_before_tz`) when loading report entries.
- Fix: Format report date range params in local date format to prevent UTC off-by-one day filtering issues.
- Fix: Align calendar heatmap monthly total hours with reports by summing raw entry durations.
- Chore: Capture JSON error payloads in Ky `beforeError` hooks for better downstream API error parsing.

## 1.4.2 (2025-02-26)

- Feat: Add Sentry/GlitchTip error tracking integration with environment-based DSN configuration
- Feat: Collect platform metadata (OS type, version, architecture) for Tauri desktop apps in Sentry
- Feat: Fetch and report user public IP for desktop apps via ipify.org
- Fix: Resolve oklch color format parsing error in chart gradients (TopTasksChart, TagDistributionChart, TimeTrendChart)
- Fix: Convert theme colors to RGB format using canvas for Chart.js compatibility
- Chore: Add PUBLIC_SENTRY_DSN environment variable support in GitHub Actions workflows
- Chore: Update sync-version.js to also update Cargo.lock file
- Chore: Add .env and .env.example for Sentry configuration

## 1.4.0 (2025-02-25)

- Feat: Add inline editing for time entry title and description on timer page
- Feat: Add inline editing for time entry title and description in detail modal
- Feat: Add 60-minute buffer feature for starting timers in the past
- Feat: Add slider and quick-select buttons for custom start time selection
- Feat: Add feature hint for buffer feature with dismissible notification
- Fix: Memory leak in timer interval cleanup on component unmount
- Refactor: Create reusable `editableEntry.ts` utility for edit state management
- Chore: Add `parseErrorResponse` utility for robust API error handling
- Chore: Update API types to support optional `start_time` parameter

## 1.0.2 (2025-11-16)

- Feat: Implement time entries viewing with cursor-based pagination
- Feat: Add option to display time entries in new window or modal dialog
- Feat: Add always-on-top toggle for time entries window
- Feat: Enhance title bar with Lucide icons and improved maximize/restore functionality
- Feat: Add logout confirmation dialog in settings
- Feat: Display app version in settings modal
- Chore: Bump project version to 1.0.1
- Chore: Add @lucide/svelte and @tauri-apps/plugin-dialog dependencies
- Chore: Update API documentation to reflect pagination changes
- Chore: Add version synchronization script

## 1.0.0 (2024-11-15)

- Feat: implement basic ci/cd config
