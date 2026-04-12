# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

`demo-canvas-topo` is a DAG (Directed Acyclic Graph) canvas visualization library with multiple renderer backends. It provides node-based graph editing with features like zoom/pan, minimap, and layout algorithms.

## Commands

```bash
pnpm dev          # Start Vite dev server
pnpm build        # TypeScript check + Vite build
pnpm test         # Run vitest in watch mode
pnpm test:run     # Run tests once
pnpm test:ui      # Run vitest with UI
pnpm lint         # ESLint check
pnpm lint:fix     # ESLint auto-fix
pnpm prettier     # Format all files
```

## Architecture

### Core Layers

```
src/
├── core/           # Data model, layout engine, image exporter
├── events/         # DAGEventBus - unified event system (28+ event types)
├── controller/     # LinkArrangeController - node drag/connect/delete
├── renderer/       # CanvasRenderer (2D) + ThreeJSRenderer (3D) via Factory
├── demos/          # Demo components using useDAGCanvas hook
└── config/         # Theme, layout, render configurations
```

### Data Flow

```
User Interaction → Controller → Model → EventBus → Renderer
```

The `useDAGCanvas` hook (src/demos/useDAGCanvas.ts) is the main React integration point.

### Renderer System

`RendererFactory` creates renderers based on config:
- **CanvasRenderer** (2D): Zoom, pan, minimap, node/edge rendering
- **ThreeJSRenderer** (3D): 3D node visualization

Renderers implement `IRenderer` interface. 2D renderer extends to `IViewportRenderer`.

### Node Types

`circle`, `rect`, `double` (rect with image both sides), `sphere`, `cylinder`, `cube`, `polyhedron`

### Key Classes

- `DAGModel` - nodes/edges CRUD, position updates
- `DAGEventBus` - 28+ event types for node/edge/canvas/graph/zoom/pan
- `LayoutEngine` - chain layout algorithm with logging
- `ImageExporter` - PNG/JPEG/SVG export
- `LinkArrangeController` - node connection, selection, deletion

### Demo Structure

App.tsx switches between demos via menu:
- `Canvas2DDemo` - basic 2D rendering
- `Canvas2DZoomDemo` - zoom/pan/minimap features
- `NodeTypesDemo` - various node shapes
- `ComplexCardsDemo` - complex card layouts

## Type Definitions

Types are split across `src/core/types/`:
- `node.types.ts` - DAGNode, DAGNodeCircle, DAGNodeRect, DAGNodeDouble
- `edge.types.ts` - DAGEdge with arrow types
- `graph.types.ts` - DAGGraph container
- `layout.types.ts` - LayoutConfig
- `export.types.ts` - ImageExportConfig
