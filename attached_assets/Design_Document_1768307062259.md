Live Pixel Shader Editor — Design Document

1) Summary

A minimalist mobile-first shader editor where the shader output fills the screen and the code editor is a transparent overlay. The shader recompiles live as you type, with a collapsible red error banner on compile failure. A minimal slide-out menu supports New / Save / Load / Rename / Examples / Inputs / Share. The app adds focused power features: FPS display, Play/Pause, Undo/Redo, Font size adjustment, Line numbers, and Auto-save.

Target runtime: Expo (React Native) + Expo Web, using WebGL for rendering.

⸻

2) Goals
	•	Instant feedback: live shader compilation on edit.
	•	Minimal UI: the shader is the product; UI gets out of the way.
	•	Mobile-first: gestures and lightweight menus.
	•	Safety against loss: auto-save + undo/redo.
	•	Discoverability without clutter: Examples and Inputs are one tap away.
	•	Shareable output: Share the current shader as a plain text file via the native/system share sheet.

3) Non-goals (for this scope)
	•	No online accounts, syncing, or collaborative editing.
	•	No shader “package manager” or external library imports.
	•	No full GLSL IDE features (autocomplete, refactor, multi-file).
	•	No exporting image/video (unless added later).

⸻

4) Core UX

4.1 Main Screen (default)
	•	Background: Fullscreen WebGL canvas rendering the current shader.
	•	Foreground: Transparent text editor overlay
	•	Monospace font
	•	Line numbers
	•	Top bar (only in edit mode):
	•	Shader name
	•	Menu icon
	•	FPS indicator

4.2 Gestures
	•	Double-tap anywhere: toggle between
	•	Edit Mode: text overlay + top bar visible
	•	Pure Shader Mode: hide all UI

4.3 Error Handling
	•	On compile error:
	•	Show compact red banner at top
	•	Banner is tappable to expand/collapse full error text
	•	On successful compile:
	•	Banner disappears automatically

4.4 Menu (slide-out)

Access:
	•	Subtle icon in top corner (preferred)
	•	Optional edge-swipe to open (nice, but not required)

Items:
	•	New
	•	Save
	•	Load
	•	Rename
	•	Examples
	•	Inputs
	•	Share

4.5 Examples (templates)
	•	“Examples” opens a curated list (name + one-line description; optional small preview)
	•	Tapping an example:
	•	Creates a copy (new shader instance)
	•	Opens it immediately for editing
	•	Examples are read-only source templates.

Starter examples:
	•	Gradient Wave
	•	Plasma
	•	Circle/Ripple (touch-reactive)
	•	Tunnel (raymarching intro)
	•	Noise Pattern (utility)

4.6 Inputs Panel
	•	“Inputs” opens a clean panel with toggles.
	•	Enabling an input:
	•	Inserts required uniform declarations into the shader header (or updates the internal uniform binding config)
	•	Shows a short “how to use” hint (optional)
	•	Unsupported inputs are grayed out with an explanation.
	•	Camera/audio toggles trigger permission prompts when enabled (platform-dependent).

Supported inputs:
	•	Time, Resolution
	•	Touch, Multi-touch
	•	Audio spectrum, Audio level
	•	Camera feed
	•	Gyroscope / device orientation

4.7 Controls
	•	FPS display (always visible in edit mode; optional in pure shader mode)
	•	Play/Pause
	•	Pauses time progression (freezes animation)
	•	Undo/Redo
	•	Font size adjustment
	•	Simple slider or +/- buttons (pinch-to-zoom optional)

4.8 Share
	•	“Export” is replaced with Share.
	•	Share uses the native/system share sheet.
	•	Payload: plain text file containing the current shader code (e.g., ShaderName.glsl or ShaderName.txt).

⸻

5) Architecture Overview

5.1 Frontend tech
	•	React Native (Expo)
	•	Expo Web for browser-based runtime
	•	WebGL rendering via:
	•	A <canvas> on web
	•	For native iOS/Android later: either WebGL-compatible surface or a GL wrapper (out of current scope)

5.2 Key modules
	•	Renderer
	•	Manages WebGL context, shader compilation, uniforms, draw loop
	•	Editor Overlay
	•	Transparent text editor UI
	•	Line numbers
	•	Undo/redo integration
	•	Shader Manager
	•	CRUD for shaders (new, save, load, rename)
	•	Auto-save coordination
	•	Examples Manager
	•	Template catalog + clone behavior
	•	Inputs Manager
	•	Capability detection, permissions, uniform binding
	•	Share Manager
	•	Generates a temp plain-text file and invokes system share sheet
	•	UI Shell
	•	Top bar, slide-out menu, fullscreen toggling

⸻

6) Data Model

6.1 Shader entity
	•	id (uuid)
	•	name (string)
	•	code (string)
	•	createdAt, updatedAt
	•	settings
	•	fontSize
	•	inputsEnabled (set of input keys)
	•	paused (bool)
	•	meta
	•	isExample (bool)
	•	exampleId (optional)

6.2 Storage
	•	Local-only storage (AsyncStorage / localStorage on web)
	•	Keys:
	•	shaders:index (list of shader IDs + metadata)
	•	shaders:{id} (full shader record)
	•	Auto-save writes the currently open shader after debounce.

⸻

7) Rendering + Compilation Pipeline

7.1 Live compilation
	•	On text change:
	•	Debounce (short, e.g., 150–300ms)
	•	Attempt compile
	•	If success:
	•	Swap shader program
	•	Clear error banner
	•	If fail:
	•	Keep last good program running
	•	Show error banner with compiler log

7.2 Runtime loop
	•	RequestAnimationFrame (web)
	•	Each frame:
	•	Update uniforms (if not paused)
	•	Draw full-screen quad

7.3 Uniforms + inputs binding

Core uniforms (always present):
	•	time
	•	resolution

Optional (enabled via Inputs panel):
	•	touch / touches[10]
	•	audio[256], audioLevel
	•	camera sampler2D
	•	gyro

If the user’s shader references uniforms that are disabled:
	•	Don’t block compilation purely for that; but provide guardrails:
	•	Optional lint/warning later
	•	For now: rely on templates + Inputs panel guidance

⸻

8) Editor System

8.1 Transparency + overlay
	•	Editor background is transparent.
	•	Text is readable (slight shadow or backdrop blur optional, but keep minimal).
	•	Monospace font.

8.2 Line numbers
	•	Display line numbers aligned with text.
	•	Needed for “error on line N” workflows.

8.3 Undo/Redo
	•	Use an editor component that supports history, or implement a history stack:
	•	Store operations or snapshots (snapshots are simpler but memory heavier)
	•	Recommended:
	•	Snapshot with capped history (e.g., last 200 states)
	•	Compress by debouncing snapshots (e.g., every 250ms while typing)

8.4 Font size
	•	Stored per shader (or global default with per-shader override).
	•	Simple control in menu or top bar.

⸻

9) Error Handling

9.1 Error banner behavior
	•	Compact banner shows: “Shader compile error” + short preview
	•	Tap toggles expanded full log
	•	Banner hides on successful compile

9.2 Fail-safe
	•	Never blank the screen on compile failure.
	•	Keep last successfully compiled shader program running.

⸻

10) Menu + Navigation Flows

10.1 New
	•	Creates a new shader (blank or default starter)
	•	Opens in edit mode

10.2 Save
	•	Persists current shader code + metadata to storage
	•	Auto-save means Save is mostly reassurance; still include it.

10.3 Load
	•	Shows list of saved shaders
	•	Tap loads into editor (with last saved settings)

10.4 Rename
	•	Inline rename prompt
	•	Updates storage + top bar

10.5 Examples
	•	Opens examples list
	•	Tap clones into a new shader and opens it

10.6 Inputs
	•	Opens toggles panel
	•	Toggling updates uniform bindings + optional header insertion

10.7 Share
	•	Builds plain-text file from current shader
	•	Opens system share sheet

⸻

11) Performance Considerations
	•	Debounce compile to avoid recompiling on every keystroke.
	•	Reuse buffers and avoid reallocations in the render loop.
	•	Cap undo history size.
	•	FPS display should be lightweight (moving average).
	•	Keep UI re-renders isolated from render loop:
	•	Renderer runs “outside” React where possible (refs, minimal state writes).

⸻

12) Permissions + Capability Detection
	•	Touch: always available
	•	Multi-touch: available if platform supports
	•	Audio/camera: require permissions; prompt only when enabled
	•	Gyroscope: may require permissions on some platforms

Behavior:
	•	Inputs panel shows:
	•	Enabled
	•	Disabled
	•	Unsupported (grayed out + explanation)

⸻

13) Testing Plan
	•	Unit tests
	•	Shader CRUD (save/load/rename)
	•	Auto-save debounce logic
	•	Undo/redo stack
	•	Integration tests
	•	Compile success swaps program
	•	Compile failure shows banner and retains previous output
	•	Play/Pause freezes time uniform
	•	Share generates correct file content
	•	Manual QA scenarios
	•	Rapid typing
	•	Switching shaders while errors present
	•	Permission prompts (camera/audio)
	•	Double-tap fullscreen toggling

⸻

14) Implementation Phases (focused scope)

Phase 1 — Core loop
	•	WebGL full-screen canvas
	•	Compile + hot-swap
	•	Error banner (tap expand)
	•	Transparent text overlay + line numbers
	•	Auto-save

Phase 2 — Minimal shell
	•	Double-tap fullscreen toggle
	•	Slide-out menu: New / Save / Load / Rename / Share

Phase 3 — Discoverability features
	•	Examples list + clone
	•	Inputs panel + uniform bindings + capability checks

Phase 4 — Final scoped features
	•	FPS display
	•	Play/Pause
	•	Undo/Redo
	•	Font size adjustment
	•	Replace “Export” with “Share” (plain text file)

⸻

15) Open Decisions (pick defaults, no more scope)
	•	Default shader content for “New”
	•	Exact debounce timing for compile + auto-save
	•	Editor component choice (RN-friendly, transparent background, supports line numbers)
	•	Whether “Save” is explicit or just confirmation of auto-save (keep both)

