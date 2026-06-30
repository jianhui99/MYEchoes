# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # start dev server (Vite, hot reload)
npm run build      # tsc type-check + Vite production build
npm run preview    # serve the built dist/
```

There is no test suite.

## What This App Is

MYEchoes is a local-only (no backend), tactile photo memory app. Users upload photos, write notes, and the photos appear as Polaroid cards scattered on an infinite pan/zoom canvas, organized by month. All data lives in the browser's IndexedDB.

## Architecture

### State layers

| Layer | Owner | Notes |
|---|---|---|
| Current month | `PeriodContext` | Global React context; drives which cards are loaded |
| Card list | `App` via `useMonthlyCards` | Dexie query filtered by `yearMonth`; also kept in local state so moves/edits are instant |
| Canvas transform | `transformRef` (a plain ref) | Intentionally NOT state - avoids re-renders on every pan/zoom frame; only read when converting viewport → world coords at card creation time |
| Per-card UI | `PolaroidCard` | Flip, drag offset, edit mode, delete confirm are all local state |

### World coordinate system

The canvas is a fixed `10000 × 10000 px` div (`CANVAS_SIZE`). Card `position.x/y` are absolute coordinates in this world space. The transform wrapper (`react-zoom-pan-pinch`) maps world → screen. When creating a card via double-click, `(clientX - positionX) / scale` converts back from screen to world.

### Card dragging

`PolaroidCard` uses raw pointer events with `setPointerCapture` on `pointerdown`. Delta is accumulated in local `dragOffset` state and committed to parent (and Dexie) on `pointerup`. A click (no movement > 5px) triggers the flip instead of a drag.

### wheel event gotcha

`react-zoom-pan-pinch` registers **native DOM** wheel listeners directly on the `TransformWrapper` element. In React 17+, synthetic event handlers fire at the root - too late to stop native listeners on intermediate DOM nodes from already running. The library calls `preventDefault()` which blocks child element scrolling. Fix pattern used in `PolaroidCard`: attach a native `addEventListener('wheel', e => e.stopPropagation(), { passive: true })` directly on the element that needs to scroll, so the event is stopped at the target before it bubbles to the library.

### Breathing animation

Each card has an idle float animation. Parameters (`duration`, `delay`, `amp`) are derived deterministically from the card's UUID via a hash in `breathParamsFromId` - so every card gets a unique rhythm without storing extra data.

### Image storage

Images are compressed client-side in `utils.compressImage` (max 1200px longest side, JPEG 0.85) before being stored as base64 strings directly in IndexedDB. There is no separate blob URL approach.

### DB schema

Dexie (`EchoesDB`) has one table `cards` indexed on `id`, `yearMonth`, and `createdAt`. Version 2 added `yearMonth` with an upgrade migration that backfills it from `createdAt`.

## Key files

- `src/types.ts` - `MemoryCard` interface (single source of truth for the data shape)
- `src/db.ts` - Dexie instance and schema versions
- `src/context/PeriodContext.tsx` - month selection context
- `src/hooks/useMonthlyCards.ts` - `useMonthlyCards` (cards for current month) + `useAvailableMonths` (sidebar nav)
- `src/components/Canvas.tsx` - `TransformWrapper` wrapper; 10000×10000 world div
- `src/components/PolaroidCard.tsx` - all card interaction (flip, drag, edit, delete, month-change)
- `src/components/CreateModal.tsx` - photo upload + initial memo text
- `src/utils.ts` - image compression, noise texture CSS var generation, breathing params
