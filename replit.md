# Live Pixel Shader Editor

## Overview
A minimalist mobile-first shader editor where the shader output fills the screen and the code editor is a transparent overlay. The shader recompiles live as you type, with a collapsible red error banner on compile failure.

## Current State
The app is fully functional with all core features implemented:
- WebGL shader rendering (works when deployed or accessed directly; Replit preview iframe has WebGL restrictions)
- Live shader compilation with error feedback
- Transparent code editor overlay with line numbers
- Auto-save functionality
- Slide-out menu with New/Save/Load/Rename/Examples/Inputs/Share
- FPS display, Play/Pause, Undo/Redo, Font size adjustment
- Double-tap to toggle fullscreen mode
- 5 example shaders included

## Project Architecture

### Directory Structure
```
/
├── app/
│   ├── _layout.tsx      # Root layout with navigation setup
│   └── index.tsx        # Main shader editor screen
├── src/
│   ├── components/
│   │   ├── CodeEditor.tsx    # Transparent text editor with line numbers
│   │   ├── ErrorBanner.tsx   # Collapsible error display
│   │   ├── Menu.tsx          # Slide-out menu and modals
│   │   ├── TopBar.tsx        # Header with shader name, FPS, controls
│   │   └── WebGLCanvas.tsx   # WebGL shader rendering
│   ├── data/
│   │   ├── examples.ts       # Shader example templates
│   │   └── inputs.ts         # Available shader inputs
│   ├── hooks/
│   │   └── useUndoRedo.ts    # Undo/redo history management
│   ├── types/
│   │   └── shader.ts         # TypeScript interfaces
│   └── utils/
│       ├── storage.ts        # AsyncStorage CRUD operations
│       └── uuid.ts           # UUID generation
├── assets/                   # Images and fonts
├── app.json                  # Expo configuration
└── package.json              # Dependencies
```

### Technology Stack
- Expo (React Native) with Expo Web
- WebGL for shader rendering
- AsyncStorage for local persistence
- TypeScript

### Key Features
1. **Live Compilation**: Shaders compile with debounce (200ms) as you type
2. **Error Handling**: Failed compilations keep last good shader running
3. **Auto-save**: Code saves automatically with 1s debounce
4. **Undo/Redo**: History stack with 200 state limit
5. **Examples**: 5 starter templates (Gradient Wave, Plasma, Ripple, Tunnel, Noise)
6. **Inputs Panel**: Toggle shader inputs (time, resolution, touch, etc.)
7. **Share**: Export shader as .glsl file

### Shader Uniforms
- `u_time` - Elapsed time in seconds
- `u_resolution` - Canvas size in pixels
- `u_touch` - Touch/mouse position (0-1 normalized)

## User Preferences
- Dark theme UI
- Monospace font (SpaceMono) for code
- Mobile-first design

## Recent Changes
- Initial implementation complete
- All 4 phases implemented per design document
