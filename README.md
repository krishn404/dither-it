## DITHR Studio — Image and Video Dithering in the Browser

An interactive, browser‑based studio for experimenting with classic and modern dithering techniques. Load an image (or extract frames from a video), tweak parameters live, compare results, and export your artwork — all client‑side, powered by Next.js and React.


### Features
- **Multiple algorithms**: Ordered Bayer (2×2, 4×4, 8×8), Floyd–Steinberg, Atkinson, Threshold, ASCII art, Halftone, CMYK Halftone, Blue‑noise.
- **Live controls**: Threshold, brightness, contrast, grayscale/invert, color levels, matrix size, dot size, ASCII density/font, gradient mapping, and more.
- **Canvas workspace**: Zoom (25–400%), pan, before/after split view, image histogram, and responsive UI.
- **History tools**: Undo/redo with keyboard shortcuts.
- **Presets**: Curated presets for quick results and repeatable looks.
- **Export**: Save processed canvases to image. Video workflow supported via frame extraction and batch processing to canvases.
- **Fully client‑side**: No uploads required; everything runs locally in your browser.


### Tech Stack
- **Framework**: Next.js 16 (App Router) + React 19
- **UI**: Tailwind CSS, Radix UI primitives, custom UI kit (shadcn/ui‑style components)
- **Type Safety**: TypeScript, Zod (forms/validation)
- **Build**: SWC, Next Image unoptimized mode (no external loader)


### Getting Started
Prerequisites:
- Node.js 18+ (recommended: 18.17+ or 20+)
- pnpm (or use npm/yarn with equivalent commands)

Install dependencies:

```bash
pnpm install
```

Run the dev server:

```bash
pnpm dev
```

Open `http://localhost:3000` to use the studio.

Build for production:

```bash
pnpm build
pnpm start
```


### Usage
1. Load an image (drag and drop into the canvas area, or use the upload control).
2. Pick a **Dithering Mode** (e.g., Ordered 4×4, Floyd–Steinberg, Halftone, ASCII).
3. Adjust parameters (threshold, brightness/contrast, color levels, matrix/dot size, etc.).
4. Toggle **Before/After** to compare results and fine‑tune.
5. Export the processed canvas.

Video workflow:
- Load a video file, set a frame range and FPS, process frame‑by‑frame to canvases, and export as needed (see `lib/video-processor.ts` for details).


### Keyboard Shortcuts
- Undo: `Ctrl/Cmd + Z`
- Redo: `Ctrl/Cmd + Y`
- Zoom In/Out: `Ctrl/Cmd + =` and `Ctrl/Cmd + -`
- Reset Zoom: `Ctrl/Cmd + 0`
- Toggle Before/After: `C`


### Key Concepts (for contributors)
- Algorithms live in `lib/algorithms/` and implement a common `DitherAlgorithm` interface.
- The orchestrator selects the algorithm via `createAlgorithm` in `lib/algorithms/index.ts` and runs `processImage` on raw pixel data.
- The main workspace UI is `components/dither-studio.tsx`, which manages zoom/pan, history, presets, and passes parameters to the `Canvas` component.
- Video handling (frame extraction and batch processing) is in `lib/video-processor.ts`.


### Project Structure (high‑level)
- `app/` — Next.js App Router entry (`page.tsx` renders `DitherStudio`)
- `components/` — UI components (canvas, controls, export, presets, dialogs, UI primitives)
- `lib/` — Algorithms, presets, types, and utilities (canvas, color, export, history)
- `public/` — Icons and static assets
- Config — `next.config.mjs`, `tsconfig.json`, `postcss.config.mjs`, `tailwind` config via `@tailwindcss/postcss`


### Development
- Lint:
  ```bash
  pnpm lint
  ```
- TypeScript settings are strict at build‑time; the app is configured to ignore type errors during Next build in `next.config.mjs` (`typescript.ignoreBuildErrors`) to keep iteration fast. Prefer fixing types where practical.
- UI components are based on Radix primitives and Tailwind; follow existing patterns for consistency.


### Configuration
No external services are required. Images are unoptimized via Next Image (`images.unoptimized = true`) so the app runs without an image loader. If you deploy to a platform with a supported image optimizer, you can adjust this in `next.config.mjs`.


### Troubleshooting
- Build fails on older Node: ensure Node 18.17+ (or 20+) is installed.
- Canvas appears blank after upload: verify the image isn’t corrupt and check browser console for errors.
- Performance on very large images/videos: reduce resolution or tweak parameters; some algorithms are more compute‑intensive.


### Roadmap Ideas
- Export to animated formats (GIF/WebM) from processed frames
- Custom Bayer matrices and user‑defined kernels
- Batch image processing
- Shareable preset links


### License
No license file is present. If you intend to open‑source this project, add a `LICENSE` file (e.g., MIT, Apache‑2.0) and update this section.


### Acknowledgments
- Classic dithering algorithms (Floyd–Steinberg, Atkinson, ordered/Bayer, halftone) and community research that inspired the implementations.


