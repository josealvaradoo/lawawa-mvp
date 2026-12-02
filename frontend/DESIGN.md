# DESIGN.md — Wawa B2B Corporate Mobility Portal

## 1. System Overview & Architectural Rules

- **Product Scope:** Wawa B2B Corporate Portal — Fleet & Operations Management Console for managing **Drivers**, **Vehicles**, **Routes**, and **Duties (Shifts)**.
- **Core Design Philosophy:** High-density operational clarity, zero-incident safety focus, and rapid CRUD/dispatch execution.
- **Tech Stack & Styling Constraints:**
  - **Framework:** Next.js (App Router, TypeScript).
  - **Styling Engine:** Tailwind CSS utility classes mapped to semantic CSS variables.
  - **Token Architecture:** Scoped `.module.css` files (`tokens.module.css` and component-level modules).
  - **Strict Prohibition:** **NO vanilla CSS** (no global element selectors, no standalone `.css` stylesheets outside `tokens.module.css` and Tailwind's `@tailwind` directives). All styling must compose Tailwind utilities with CSS Module variables.

---

## 2. Design Tokens (`styles/tokens.module.css`)

All visual primitives must be consumed via CSS custom properties scoped inside CSS Modules and bridged into `tailwind.config.ts`.

```css
/* styles/tokens.module.css */
.themeRoot {
  /* Brand Core */
  --wawa-brand-primary: #6c2bd9;
  --wawa-brand-primary-hover: #5821b5;
  --wawa-brand-dark: #1e1136;
  --wawa-brand-tint: #f3e8ff;

  /* Surfaces & Borders */
  --wawa-surface-canvas: #f8f9fa;
  --wawa-surface-card: #ffffff;
  --wawa-surface-elevated: #ffffff;
  --wawa-border-subtle: #e5e7eb;
  --wawa-border-focus: #6c2bd9;

  /* Typography */
  --wawa-text-primary: #111827;
  --wawa-text-secondary: #4b5563;
  --wawa-text-muted: #9ca3af;
  --wawa-text-on-brand: #ffffff;

  /* Operational Status Semantics */
  --wawa-status-active-bg: #ecfdf5;
  --wawa-status-active-text: #059669;
  --wawa-status-pending-bg: #fffbeb;
  --wawa-status-pending-text: #d97706;
  --wawa-status-incident-bg: #fef2f2;
  --wawa-status-incident-text: #dc2626;
  --wawa-status-offline-bg: #f3f4f6;
  --wawa-status-offline-text: #4b5563;

  /* Spacing & Radii */
  --wawa-radius-control: 0.5rem; /* 8px: inputs, buttons */
  --wawa-radius-card: 0.75rem; /* 12px: panels, tables */
  --wawa-radius-drawer: 1rem; /* 16px: slide-over creation forms */
  --wawa-radius-pill: 9999px; /* status badges */

  /* Shadows */
  --wawa-shadow-card:
    0 1px 3px 0 rgb(17 24 39 / 0.06), 0 1px 2px -1px rgb(17 24 39 / 0.04);
  --wawa-shadow-drawer: -8px 0 24px -4px rgb(30 17 54 / 0.12);
}
```

### Tailwind Configuration Mapping (`tailwind.config.ts`)

Reference the module tokens directly in Tailwind so developers never write hardcoded hex values:

- `colors.brand.primary`: `'var(--wawa-brand-primary)'`
- `colors.brand.dark`: `'var(--wawa-brand-dark)'`
- `colors.brand.tint`: `'var(--wawa-brand-tint)'`
- `colors.surface.canvas`: `'var(--wawa-surface-canvas)'`
- `colors.surface.card`: `'var(--wawa-surface-card)'`
- `borderRadius.control`: `'var(--wawa-radius-control)'`
- `borderRadius.card`: `'var(--wawa-radius-card)'`

---

## 3. Typography & Data Formatting

- **Font Family:** `Plus Jakarta Sans` (headings/UI) + `JetBrains Mono` (license plates, route codes, duty IDs, GPS coordinates).
- **Tabular Numbers:** Every numeric metric, phone number, capacity count, and timestamp **must** include Tailwind's `tabular-nums` class.
- **Hierarchy Scale:**
  - **Page Header (`H1`):** `text-2xl font-bold tracking-tight text-[var(--wawa-text-primary)]`
  - **Drawer / Modal Title (`H2`):** `text-lg font-semibold text-[var(--wawa-text-primary)]`
  - **Table Headers (`TH`):** `text-xs font-semibold uppercase tracking-wider text-[var(--wawa-text-secondary)]`
  - **Table Cells / Body:** `text-sm font-normal text-[var(--wawa-text-primary)]`
  - **Monospace Identifiers:** `font-mono text-xs font-medium` (e.g., `AB123CD`, `RT-CCS-04`, `DT-8841`).

---

## 4. Shell Layout & Navigation Architecture

- **Persistent Left Sidebar (`w-64`, `bg-[var(--wawa-brand-dark)]`):**
  - Top: Wawa Corporate B2B Logo + Company Tenant Switcher.
  - Primary Navigation Modules:
    1. **Overview / Live Dispatch** (KPI Strip + Active Duties)
    2. **Duties (Turnos)** — _Core operational scheduling view_
    3. **Routes (Rutas)** — _Stops, geofences, and schedules_
    4. **Drivers (Conductores)** — _Compliance, licenses, and assignment_
    5. **Vehicles (Vehículos)** — _Fleet registry, capacity, and documentation_
- **Top Action Header (`h-16`, `bg-[var(--wawa-surface-card)]`, `border-b`):**
  - Breadcrumb trail on the left.
  - Primary Contextual CTA on the right (e.g., `+ New Duty`, `+ Add Driver`, `+ Add Vehicle`, `+ Create Route`) styled with `bg-[var(--wawa-brand-primary)] text-[var(--wawa-text-on-brand)] rounded-control px-4 py-2 text-sm font-semibold`.

---

## 5. Core Domain Modules & UI Specifications

### A. Drivers (`Conductores`)

- **Table Columns:** Driver Name + Avatar, National ID / License Status, Phone (`+58` / `+57` / `+502` prefix), Assigned Vehicle, Compliance Status (`Verified`, `Expiring Soon`, `Suspended`), Actions.
- **Creation Slide-Over Drawer (`w-[480px]`):**
  - Personal info (Full Name, ID/Cédula, International Phone Input).
  - Licensing & Safety Compliance (Driver's License #, Medical Certificate expiration date).
  - Optional immediate Vehicle pairing selector.

### B. Vehicles (`Vehículos`)

- **Table Columns:** Plate Number (Monospace badge), Make/Model/Year, Vehicle Type (`Van`, `Minibus`, `Bus`, `Sedan`), Passenger Capacity (`tabular-nums`, e.g., `18 pax`), Operator/Owner, Operational Status (`Active`, `Maintenance`, `Inactive`).
- **Creation Slide-Over Drawer (`w-[480px]`):**
  - Plate Number (auto-uppercase, monospace input), Brand, Model, Year, Color.
  - Seat Capacity counter (`number` input, min `1`).
  - Insurance (RCV) & Permit expiration dates.

### C. Routes (`Rutas`)

- **Split-View Layout (Desktop `grid-cols-12`):**
  - **Left Panel (`col-span-5`):** Ordered list of Waypoints/Stops (`Origin` -> `Intermediate Stops` -> `Corporate Destination`), estimated duration, and distance.
  - **Right Panel (`col-span-7`):** Interactive Map Canvas displaying polyline path and numbered stop markers.
- **Creation Flow:**
  - Route Name & Code (e.g., `Ruta Norte - Planta Valencia`).
  - Dynamic Drag-and-Drop Stop Builder (Add Stop, Geolocation pin, Estimated Arrival Offset `+00:15 min`).

### D. Duties / Shifts (`Turnos`)

- **Primary View:** Filterable Timeline / Data Grid grouped by Date and Shift Window (`Morning Check-in`, `Evening Return`, `Special Duty`).
- **Table Columns:** Duty ID, Date & Departure Time, Route Name, Assigned Driver, Assigned Vehicle (with capacity indicator `14/18 pax`), Live Compliance State (`Scheduled`, `In Transit`, `Completed — Perfect Duty`, `Delayed`).
- **Creation Slide-Over Drawer (`w-[520px]`):**
  - **Step 1 — Schedule:** Select Route + Date + Recurrence (`Single`, `Mon–Fri`, `Custom`) + Departure Time.
  - **Step 2 — Resource Assignment:**
    - Searchable Select for **Driver** (filters out unavailable or non-compliant drivers).
    - Searchable Select for **Vehicle** (displays seat capacity vs. expected route passenger load).
  - **Validation Banner:** Inline warning if `Expected Passengers > Vehicle Capacity` or if Driver/Vehicle has an overlapping duty.

---

## 6. Component Patterns & States

- **Slide-Over Drawers for Creation/Editing:**
  - Never navigate away from the operational table to add a Driver, Vehicle, or Duty. Always open a right-aligned drawer (`fixed inset-y-0 right-0 shadow-drawer bg-[var(--wawa-surface-card)]`) with sticky header and sticky footer (`Cancel` secondary button + `Save` primary button).
- **Status Pills:**
  - Compact rounded badges (`rounded-pill px-2.5 py-0.5 text-xs font-semibold inline-flex items-center gap-1.5`) with a `6px` status dot.
- **Empty States:**
  - When a tenant has 0 vehicles or 0 duties, display a centered dashed container (`border-dashed border-[var(--wawa-border-subtle)] rounded-card p-12`) with a clear single-sentence explanation and the primary `+ Add [Entity]` button.
- **Component Styling Structure (Next.js Example):**
  - Wrap root layout in `<div className={tokens.themeRoot}>` from `tokens.module.css`.
  - Use component-specific `.module.css` only when complex grid templates or custom scrollbar/animation states cannot be cleanly expressed with Tailwind utilities.
