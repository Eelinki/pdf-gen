## Skia-Satori PDF Generation (PoC)

A high-performance proof-of-concept for generating paginated PDFs using **React components**, **Satori**, and **Skia-Canvas**.

---

### ⚠️ AI Disclaimer

This project is fully vibe coded.

---

### Technical Architecture

* **UI Layer:** React (JSX) for layout and styling.
* **Layout:** Satori for SVG generation and element height measurement.
* **Rendering:** Skia-Canvas for multi-page PDF context and export.
* **Telemetry:** `perf_hooks` for high-resolution performance monitoring.

---

### Quick Start

1. **Install:** `npm install`
2. **Asset:** Place a font at `./fonts/Inter-Regular.ttf`.
3. **Run:** `npx tsx index.jsx`

---

### Performance Metrics

The script logs timing for:

* **File I/O:** Font/asset loading.
* **Pagination:** Satori measurement loop overhead.
* **Rendering:** Drawing SVGs to the canvas.
* **Export:** PDF serialization to disk.