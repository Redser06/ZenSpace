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
- **Drag-and-Drop Workspace Planner**: Position your standing desk, ergonomic chair, entry doors, windows, bookshelf, acoustic panels, and dedicated **Dog Bed Nook**.
- **Dynamic Room Dimension Sliders**: Adjust Room Width ($2.5\text{m} - 8.0\text{m}$) and Room Depth ($2.0\text{m} - 7.0\text{m}$) with real-time canvas scaling and room area calculation.
- **Architectural Wall-Snapping**: Fixtures (Doors 🚪 and Windows 🪟) automatically snap flush to walls when dragged near them, or via quick attachment buttons.
- **Live Clearance Metrics**: Real-time monitoring of chair pull-out radius ($\ge 0.85\text{m}$) and safe distance from PC heat exhaust to your dog's bed.

### 👁️ 2. Studio Ergonomics & Camera Setup Guide
- **Side-View Canvas Diagram**: Visualizes seated posture, $0^\circ$ eye-level sightline, monitor arm height elevation, and desk height.
- **Webcam Framing Guide**: Video feed container with an interactive **Rule of Thirds** grid overlay for optimal camera alignment.
- **Posture Checklist**: Step-by-step checklist ensuring screen top is at eye level, elbows are at $90^\circ$, and feet are flat.

### 🔌 3. Cable Routing Blueprint & Dog-Proofing Checklist
- **5-Zone Cable Pipeline**: Wall Outlet $\rightarrow$ Under-Desk Surge Strip $\rightarrow$ Wire Mesh Raceway $\rightarrow$ Monitor Arm Channels $\rightarrow$ Leg Umbilical.
- **Dog Safety Shielding**: Ensures zero hanging cords lower than $40\text{cm}$ off the floor to keep pet rest areas safe.
- **Interactive Progress Tracker**: Dynamic task checklist tracking cable organization progress.

### 💻 4. Equipment & Power Draw Tracker
- **Hardware Inventory**: Track displays, workstation computers, A/V gear, power strips, and ergonomic chairs.
- **Power & Budget Bento Metrics**: Real-time tally of estimated total budget ($), peak wattage consumption (Watts), and required cable connections.
- **Custom Hardware Modal**: Easily log new hardware items with custom pricing, wattage, mounting type, and procurement status.

### 🎨 5. Office Aesthetic Mood Board
- Curated color palettes and material swatches (American Walnut, Nordic White Oak, Stealth Matte Black, Anodized Metal).

### 🚀 6. Lovable & Supabase Integration Export
- **One-Click JSON Package Generator**: Click **"Export to Lovable"** in the top header to copy a JSON payload containing full project state and Supabase SQL migration seed scripts for database tables (`projects`, `equipment`, `floorplan_items`).

---

## 📁 Codebase Architecture & File Structure

```
zen-office-planner/
├── index.html                  # Main SPA HTML structure with Tailwind CSS design system
├── css/
│   └── main.css                # Glassmorphic UI design tokens, grid patterns, custom sliders
├── js/
│   ├── app.js                  # Main controller, navigation tab switcher, state orchestration
│   ├── floorplan.js            # HTML5 Canvas 2D floorplan editor engine with wall-snapping
│   ├── ergonomics.js           # Ergonomics side-view visualizer & camera framing calculator
│   ├── cable-router.js         # Cable routing checklist & dog safety shielding manager
│   ├── equipment.js            # Equipment tracker grid cards & budget/wattage calculator
│   └── storage.js              # LocalStorage persistence & Lovable/Supabase schema exporter
└── data/
    ├── presets.json            # Default themes, default hardware inventory, cable checklist
    └── books.json              # Curated knowledge base books & resource guides
```

---

## 🚀 Getting Started & How to Run

### Prerequisites
- Any standard web browser (Chrome, Safari, Firefox, Edge).
- Python 3 or Node.js (optional, for running a local server).

### 1. Clone the Repository
```bash
git clone https://github.com/Redser06/ZenSpace.git
cd ZenSpace
```

### 2. Run Locally

#### Option A: Using Python (Recommended)
```bash
python3 -m http.server 8000
```
Open your browser and navigate to: **`http://localhost:8000`**

#### Option B: Using Node / npx
```bash
npx serve .
```

#### Option C: Directly Open `index.html`
Double click `index.html` to open directly in your web browser.

---

## 🚀 Exporting & Handing Over to Lovable

1. Open **[Lovable.dev](https://lovable.dev)**.
2. Select **"Import from GitHub"**.
3. Connect your GitHub account and select repository: `Redser06/ZenSpace`.
4. In the running application header, click **"Export to Lovable"** to generate the Supabase SQL database seed script for backend functions.

---

## 📜 License
This project is open-source under the [MIT License](LICENSE).
