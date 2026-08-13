# ZenSpace 🐕📐 — Dog-Friendly Home Office & Renovation Studio Planner

> A premium, interactive web application designed for planning a home office renovation. Designed specifically to solve bad cable management, desk clutter, tight clearances, monitor & webcam ergonomics, and dedicated co-working space for a pet dog.

[![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Built for](https://img.shields.io/badge/Built%20for-Lovable%20%2B%20Supabase-75daa8.svg)](#-exporting--handing-over-to-lovable)

---

## 🎯 Project Purpose & Background

Setting up a productive home office during a house move or renovation comes with distinct spatial and ergonomic challenges:
1. **Bad Cable Management**: Tangled floor cords that collect dust and present chewing hazards for pets.
2. **Cluttered Desk**: Lack of structured layout zones for displays, docking stations, and peripherals.
3. **Tight Clearances**: Insufficient room behind the desk for chair pull-out or natural walking thoroughfares.
4. **Improper Monitor & Webcam Setup**: Neck strain caused by incorrect screen heights and unflattering video framing.
5. **Co-Working with Pets**: Providing a dedicated, safe, and comfortable nook for your dog to rest under or beside the desk without exposing them to hot PC exhaust or hanging power cables.

**ZenSpace** brings all these aspects together into a single-page web studio.

---

## 🌟 Key Features & Built Modules

### 📐 1. Interactive 2D Floorplan & Clearance Editor
- **Drag-and-Drop Workspace Planner**: Position your standing desk, ergonomic chair, entry doors, windows, and dedicated **Dog Bed Nook**.
- **Dynamic Room Dimension Inputs**: Adjust Room Width ($2.5\text{m} - 10.0\text{m}$) and Room Depth ($2.0\text{m} - 10.0\text{m}$) with real-time canvas scaling.
- **Architectural Wall-Snapping**: Fixtures (Doors 🚪 and Windows 🪟) automatically snap flush to walls when dragged near them, or via quick attachment buttons.
- **Item Rotation & Deletion**: Select an item and rotate it 90° or delete it from the properties drawer.
- **Live Clearance Metrics**: Real-time monitoring of chair pull-out clearance ($\ge 0.85\text{m}$) and safe distance from desk/heat exhaust to your dog's bed.

### 👁️ 2. Studio Ergonomics & Camera Setup Guide
- **Side-View Canvas Diagram**: Visualizes seated posture, $0^\circ$ eye-level sightline, monitor arm height elevation, desk height, and dog bed nook.
- **Rule of Thirds Framing Guide**: Static schematic overlay for optimal webcam alignment (does not access real webcam feed).
- **Posture Checklist**: Step-by-step checklist ensuring screen top is at eye level, elbows are at $90^\circ$, and cables are shielded from pets.
- **Inputs**: User height, desk height, viewing distance, and monitor size.

### 🔌 3. Cable Routing Blueprint & Dog-Proofing Checklist
- **5-Zone Cable Pipeline**: Wall Outlet $\rightarrow$ Under-Desk Surge Strip $\rightarrow$ Wire Mesh Raceway $\rightarrow$ Monitor Arm Channels $\rightarrow$ Leg Umbilical.
- **Dog Safety Shielding**: Ensures zero hanging cords lower than $40\text{cm}$ off the floor to keep pet rest areas safe.
- **Interactive Progress Tracker**: Dynamic task checklist tracking cable organization progress.

### 💻 4. Equipment & Power Draw Tracker
- **Hardware Inventory**: Track displays, workstation computers, A/V gear, power strips, and ergonomic chairs.
- **Power & Budget Bento Metrics**: Real-time tally of estimated total budget ($), peak wattage consumption (Watts), and required cable connections.
- **Custom Hardware Modal**: Log new hardware items with custom pricing, wattage, mounting type, cables needed, and procurement status.

### 🚀 5. Lovable & Supabase Integration Export
- **One-Click JSON Package Generator**: Click **"Export to Lovable"** in the top header to copy a JSON payload containing full project state and Supabase SQL migration seed scripts for database tables (`projects`, `equipment`, `floorplan_items`, `cable_checklist`, `ergonomics_profiles`).

### ⚠️ Features Not Currently Implemented
- **Office Aesthetic Mood Board**: Theme JSON data exists in `data/presets.json`, but there is no dedicated UI tab or theme-application flow.
- **Key Books & Reference Library**: The curated books data was previously unused and has been removed from this release.
- **Live Webcam Feed**: The camera framing guide is a static schematic only; it does not request or display your real webcam.

---

## 📁 Codebase Architecture & File Structure

```
zen-office-planner/
├── index.html                  # Main SPA HTML structure with Tailwind CSS design system
├── css/
│   └── main.css                # Glassmorphic UI utilities, grid patterns, custom sliders, modal/scroll styles
├── js/
│   ├── app.js                  # Main controller, navigation tab switcher, state orchestration
│   ├── state.js                # Single-source-of-truth state manager (equipment, floorplan, cables, ergonomics, theme)
│   ├── floorplan.js            # HTML5 Canvas 2D floorplan editor engine with rotation, wall-snapping, touch
│   ├── ergonomics.js           # Ergonomics side-view visualizer & camera framing calculator
│   ├── cable-router.js         # Cable routing checklist & dog safety shielding manager
│   ├── equipment.js            # Equipment tracker grid cards & budget/wattage calculator
│   └── storage.js              # LocalStorage persistence & Lovable/Supabase schema exporter
├── data/
│   └── presets.json            # Default themes, default hardware inventory, cable checklist
├── package.json                # Vite dev server + Vitest test scripts
├── vite.config.js              # Vite configuration with happy-dom test environment
├── VERSION                     # Current release version
└── CHANGELOG.md                # Release history
```

---

## 🚀 Getting Started & How to Run

### Prerequisites
- Node.js 18+ (recommended).
- Any standard web browser (Chrome, Safari, Firefox, Edge).

### 1. Clone the Repository
```bash
git clone https://github.com/Redser06/ZenSpace.git
cd ZenSpace
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run the Dev Server
```bash
npm run dev
```
Open your browser and navigate to: **`http://localhost:3000`**

### 4. Run Tests
```bash
npm test
```

### 5. Static Preview (no build step)
You can also open `index.html` directly in a browser, but some browsers block ES module `fetch()` from `file://` URLs. The app falls back to default presets if `data/presets.json` cannot be loaded.

---

## 🚀 The Lovable Rebuild

This repository is the **vanilla-JS prototype**. The production app is being rebuilt on Lovable as a
full-stack TanStack Start + TypeScript + Tailwind + shadcn/ui application with Supabase Auth and
persistence:

- **Editor**: https://lovable.dev/projects/4699c6c4-046d-47a9-b75a-df2afb5e95df
- **Live preview**: https://id-preview--4699c6c4-046d-47a9-b75a-df2afb5e95df.lovable.app

The rebuild carries over the design tokens, the three theme presets, the seed equipment inventory,
and the cable checklist from this repo, and adds email/password + Google OAuth sign-in, protected
routes, and per-user projects.

### ⚠️ On the `Export to Lovable` button

The in-app **"Export to Lovable"** button (`js/storage.js`) emits a Supabase SQL seed whose RLS
policies are **permissive stubs** — every policy is `USING (true)` for any authenticated user, which
would let any signed-in user read and write every other user's data. That SQL was **not** used for
the Lovable rebuild; the live schema uses real owner-scoped policies (`owner_id = auth.uid()`, with
child tables authorising through their parent project). Treat the exported SQL as a shape reference
only, and tighten the policies before running it anywhere.

---

## 📜 License
This project is open-source under the [MIT License](LICENSE).
