# 02 · Refine the monochrome workspace

Extend the existing light and dark themes into a consistent recruiting workspace. Start by capturing the current app populated, empty and mid-edit. Keep the fastest path from a contact to a reviewed draft visible.

- Use Inter, 14–16px body text, 12px metadata, 28–34px page titles and an 8px spacing rhythm. Start with #fafafa canvas, #ffffff panels, #171717 text, #616161 secondary and #e5e5e5 dividers. In dark mode use #101010 canvas, #191919 panels, #fafafa text and #b8b8b8 secondary. Keep one high-contrast primary action per task, 8–14px corners, thin borders and restrained motion. Avoid decorative charts, gradients and oversized headers.
- Extract theme tokens and reusable navigation, form, dialog, filter and status components from src/main.jsx and src/style.css. Add routes for Outreach, Contacts, Follow-ups and Settings. Preserve selection and filters on Back. Never put addresses or draft text in URLs.
- Desktop uses a searchable queue beside a readable editor with a collapsible evidence panel. Mobile uses a list and full-screen detail with Back, retained scroll position and a keyboard-safe approval bar. Add a discoverable search shortcut, accessible tooltips and an undo for draft replacement.
- Cover loading, offline, empty, denied consent, expired token, unsaved changes and retry states. Make pending work and the active sender obvious. Do not imply that a saved draft was sent.

Verify keyboard-only navigation, focus restoration, reduced motion, 200% zoom, WCAG AA contrast and screen reader labels. Add Playwright screenshots for 375, 768 and 1440px in both themes. Check long names, long URLs and 500 contacts. Inspect screenshots and fix clipping or horizontal scrolling.
