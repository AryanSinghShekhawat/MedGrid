# Project memory

## Product intent & audience

- "Predictive Essential Medicine Inventory & Expiry-Prevention Grid" — showcase-level prototype for public health administrators (district health officers) managing PHCs.
- Two-layer experience: cinematic dark **landing page** (marketing/showcase) → light **operations console** (working tool with Inventory Grid, Surge Forecast, Redistribution Queue tabs).
- User wants showcase-level polish: "breathtaking" pages, interactive 3D, memorable hero moments.

## Brand personality & voice

- Dual register: landing page is bold, cinematic, mission-driven (e.g., headline "No vial expires while a patient waits"); console stays civic-operational, clear, trustworthy.
- Professional realism remains a stated priority for the console.

## Visual design & UX direction

- **Landing page**: deep teal-black dark theme with ambient glows; hero with interactive 3D supply-network globe (canvas-built from scratch: warehouse hubs, medicine batch nodes, color-coded PHC risk nodes, flowing supply lines with animated data packets; drag to rotate with momentum, hover nodes to enlarge + show labels/risk %; touch-supported); animated stat counters; rotating live-alert feed ticker; hover-lift feature cards; four-step "Sync → Detect → Decide → Dispatch" workflow section; gradient CTA into console.
- **Console** (unchanged light theme): off-white `#F7F8FA`, deep teal `#0F6E6E`, amber `#D97706` warnings, coral `#DC2626` critical; government masthead, live clock, pulsing "Live · synced" indicator; Inter, bold uppercase labels, monospace batch numbers, ledger tables, side detail panel, 4-week surge heatmap, dispatch toasts.
- View switching between landing and console with smooth transitions; "Overview" button in console header returns to landing.

## Decisions, constraints & rationale

- Vite + React + Tailwind, JSX, lucide-react icons; `@/` alias (per `.bolt/prompt`).
- 3D mesh hand-built on `<canvas>` (no three.js dependency) to honor the no-extra-packages constraint while delivering interactivity.
- No routing — landing/console switching via App-level view state; shared console state lifted to App so tabs/filters/dispatch counts persist across landing↔console round trips.
- No backend/auth/external APIs; hardcoded mock arrays in React state.
- Mock data: 7 PHCs across 3 districts, ~8–10 essential medicines, realistic batch/lot numbers; expiry dates computed relative to today; status logic centralized in shared helpers.
- Realism via synthetic operational details (masthead, clock, sync indicator, officer identity) without a backend.

## Open questions & assumptions

- Assumed filters update summary strip counts along with table — confirm vs. unfiltered totals.
- Priority score (quantity ÷ days-to-expiry) is simplistic; may need demand/urgency weighting.
- Surge risk is mock seasonal data; no real epidemiological feed.
- Redistribution source→destination mapping hardcoded; demand-based matching possible later.
- Live clock/sync is cosmetic.
- Landing page currently deviates from original light civic palette by design (showcase request) — confirm whether dark theme should extend anywhere else (e.g., dark-mode console toggle).