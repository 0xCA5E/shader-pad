# Live Pixel Shader Editor

## Overview
A minimalist mobile-first shader editor where the shader output fills the screen and the code editor is a transparent overlay. The shader recompiles live as you type, with a collapsible red error banner on compile failure.

## Current State
The app is configured for **native development via Expo Go**. The workflow uses `--tunnel` mode to allow real devices to connect from anywhere.

### Running the App
1. Open Expo Go on your mobile device
2. Scan the QR code shown in the Replit console output
3. The app will load on your device

## Project Architecture

### Directory Structure
```
/
├── app/
│   ├── _layout.tsx      # Root layout with navigation setup
│   └── index.tsx        # Main shader editor screen
├── src/
│   ├── components/
│   │   ├── CodeEditor.tsx     # Transparent text editor with line numbers
│   │   ├── ErrorBanner.tsx    # Collapsible error display
│   │   ├── KeyboardToolbar.tsx # Toolbar above keyboard with dismiss button
│   │   ├── Menu.tsx           # Slide-out menu and modals
│   │   ├── TopBar.tsx         # Header with shader name, FPS, controls
│   │   └── WebGLCanvas.tsx    # WebGL shader rendering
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
├── babel.config.js           # Babel with worklets plugin
├── metro.config.js           # Metro bundler config
└── package.json              # Dependencies
```

### Technology Stack
- Expo (React Native) with Expo Go
- expo-gl for native OpenGL ES rendering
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

## Development Notes

### Native-First Development
This project prioritizes native development via Expo Go. The workflow is configured to:
- Use `--tunnel` mode for device connectivity
- Run Metro on port 8080
- Display a QR code for easy device scanning

### Babel Configuration
Uses `react-native-worklets/plugin` for Reanimated compatibility.

## User Preferences
- Dark theme UI
- Monospace font (SpaceMono) for code
- Mobile-first design

## Recent Changes
- Refactored KeyboardToolbar to use react-native-keyboard-accessory library for native integration
- iOS: Light gray toolbar with dark icons, system blue dismiss button (matches native keyboard)
- Android: Dark toolbar with light icons (matches Android keyboard aesthetic)
- Toolbar is conditionally imported to avoid web bundling issues
- Replaced native code editor with @rivascva/react-native-code-editor for syntax highlighting on mobile
- Web continues to use react-simple-code-editor with GLSL/Prism highlighting
- Added conditional imports to prevent web bundle conflicts
- Configured for Expo Go native development
- Added tunnel support for remote device access
- Simplified Metro config for native builds
