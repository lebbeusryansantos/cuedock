# Holiday Party Deck — Event Soundboard & Intermission Player

**Holiday Party Deck** is a clean, zero-backend web app for running live sound effects and intermission music or video at any party or live event (built first for a Christmas party, and reusable for birthdays, trivia nights, graduations, or game nights without touching any code). Everything runs directly inside your web browser—there is **no server database**, **no backend API**, and **no environment variables or secret keys** to configure. You customize every pad, track, shortcut, and timestamp cue by editing one plain-text file (`src/data/sounds.json`), and you can deploy it for free on **GitHub + Vercel**.

---

## Table of Contents

1. [5-Minute Visual Tour (Walking Through Every Part of the Screen)](#1-5-minute-visual-tour-walking-through-every-part-of-the-screen)
2. [How the Audio Engine Actually Works (Beginner Demo)](#2-how-the-audio-engine-actually-works-beginner-demo)
3. [Keyboard Shortcuts Cheat Sheet](#3-keyboard-shortcuts-cheat-sheet)
4. [Complete Project Folder & File Map](#4-complete-project-folder--file-map)
5. [File-by-File & Function-by-Function Walkthrough (Every Function Explained)](#5-file-by-file--function-by-function-walkthrough-every-function-explained)
6. [Complete Field Reference for `src/data/sounds.json`](#6-complete-field-reference-for-srcdatasoundsjson)
7. [Step-by-Step Beginner Tutorials](#7-step-by-step-beginner-tutorials)
8. [Troubleshooting Guide (Common Beginner Issues & Fixes)](#8-troubleshooting-guide-common-beginner-issues--fixes)
9. [Beginner Glossary](#9-beginner-glossary)

---

## 1. 5-Minute Visual Tour (Walking Through Every Part of the Screen)

Imagine opening the app on a laptop or phone right before a party starts. Here is every single part of the screen, from top to bottom and left to right, using the exact labels you see live.

### Top Header Bar
Pinned at the top of the screen with a frosted-glass background so it stays visible while you scroll:

| On-Screen Element | What It Does |
| :--- | :--- |
| **Brand badge, Title & Subtitle** (`Holiday Party Deck` / `Christmas Soundboard & Intermission Player`) | Driven directly by `eventTitle` and `eventSubtitle` in `src/data/sounds.json`. The subtitle hides on very small phone screens to save space. |
| **`Overlay + Auto-Duck` \| `Strict Cut`** *(desktop `lg+` screens)* | Switches how sound effects interact with background intermission music. In **`Overlay + Auto-Duck`** (default), music smoothly dips to 25% volume while a sound effect plays, then rises back to 100%. In **`Strict Cut`**, triggering any sound effect immediately pauses the background music. |
| **`About` button** (`Info` icon) | Opens the dedicated [`/about`](/about) showcase & case-study page describing the architecture, tools, and evolution log. |
| **`Mixer` button** (`SlidersHorizontal` icon) | Opens the floating **Audio Mixer & Channels** popover (also available on phones, where the desktop channel switcher is tucked inside this popover). |
| **`Keep Awake` / `Awake` button** (`EyeOff` / `Eye` icon) | Uses the browser's Screen Wake Lock feature to stop your phone or laptop screen from dimming or locking mid-party. Turns green and changes label to **`Awake`** while active. Automatically disabled (grayed out) if a browser does not support Wake Lock. |
| **Theme Toggle** (`Sun` / `Moon` icon) | Switches between **Dark Mode** (default, great for dim party rooms) and **Light Mode**. Your choice is saved in `localStorage` under `soundboard:theme`. |

#### Inside the `Audio Mixer & Channels` Popover
Click **`Mixer`** to open this panel (click the `×` icon or anywhere outside the panel to close it):

| Control Inside Popover | Default | What It Does |
| :--- | :--- | :--- |
| **Channel Behavior** (`Overlay + Duck` \| `Strict Cut`) | `Overlay + Duck` | Same channel mode toggle as the desktop header, plus a 1-sentence live description underneath. Saved under `soundboard:channelMode`. |
| **`SFX Volume` slider** (`0%`–`100%`) | `85%` | Master volume for all sound effect pads. Adjusts currently playing sound effects live in real time. Saved under `soundboard:sfxVolume`. |
| **`Player Volume` slider** (`0%`–`100%`) | `75%` | Master volume for the Intermission Player. Adjusts playing background music/video live in real time (while still respecting auto-ducking). Saved under `soundboard:playerVolume`. |
| **`Placeholder Synth` switch** (`Play subtle tone if SFX file is missing`) | **ON** (`true`) | When ON, tapping a pad whose `.mp3` file has not been added yet plays a gentle synthesized tone via Web Audio API so you can still test progress bars, channel overrides, ducking, and `Stop All`. Turn OFF once all real `.mp3` files are loaded. Saved under `soundboard:fallbackSynth`. |
| **`Keyboard Shortcuts` hint** *(desktop `md+` only)* | Read-only | Quick reminder showing `1–9` Trigger SFX, `Space` Play/Pause, `Esc` Stop All. |

---

### Left Pane — Soundboard Controls & Pads
This is your live sound-effect trigger board:

1. **Category Filter Pills** (`All`, `Reactions / SFX`, `Games`, `General`):
   - Generated **dynamically** from categories present on the configured SFX pads in `src/data/sounds.json` (so empty categories never appear). `All` is always first.
   - Tapping a category hides every pad outside that category—perfect for switching between game-show cues and crowd reactions in one tap.
2. **`Search SFX...` Bar**:
   - Filters pads in real time by **title**, **subtitle**, **category**, or **hotkey**.
   - Shows a quick clear (`×`) button once you type something.
   - If nothing matches, the grid displays **`No matching sound pads`** with a **`Reset filters`** button that restores `All` and clears the search box.
3. **Each Sound Pad (Squircle Button — 2-column mobile, clean 3×3 desktop grid):**
   - **Icon badge** (top-left): Color-tinted icon from Lucide React.
   - **Desktop keycap badge** (top-right, shown on `md+` screens when idle): Displays the assigned keyboard key (`1`–`9`).
   - **Title & Subtitle** (bottom): Bold pad name plus optional short hint (e.g., `Fail Trombone` / `Wah-wah-waaah`).
   - **While playing (Active State):**
     - A **glowing colored accent ring** surrounds the pad.
     - A **live horizontal translucent progress fill** sweeps smoothly left-to-right across the entire button, paired with a crisp 3px progress bar along the bottom edge.
     - The top-right keycap turns into a **3-bar animated equalizer** plus a live **remaining-time countdown** (e.g., `-0:02`).
   - **Press feedback:** Springs inward slightly (`active:scale-95`) and triggers a subtle 10 ms vibration on supported Android phones.

---

### Right Pane — Intermission Player
Built to replace YouTube during party breaks—plays both audio (`.mp3`, `.wav`, `.m4a`, `.ogg`) and video (`.mp4`, `.webm`, `.mov`):

- **Player Header:**
  - Title: **`Intermission Player`**
  - **`+ Add Local File`** button: Opens your device's file picker to load `.mp3`/`.wav`/`.m4a`/`.mp4`/`.webm` files straight into temporary browser memory (no upload or redeploy needed).
  - **`TV Mode`** button: Expands the player to fill the entire screen (`fixed inset-0 bg-black`) and hides the soundboard grid and page header—ideal for connecting a laptop to a TV over HDMI or casting.
- **Drag-and-Drop Zone:** Drag any audio (or optional video) file from your computer onto the Intermission Player card to trigger a frosted blue overlay (**`Drop .mp3 (or .mp4) to play now`** / `Stored temporarily in browser memory · resets on refresh`). Dropping the file immediately adds it to the playlist and starts playing it.
- **Visual Stage:**
  - For **audio tracks** (all 3 starter intermission tracks: `Christmas Aesthetic Lo-Fi`, `Cozy Fireplace & Carols`, and `Upbeat Holiday Jazz`): Displays a dark ambient stage with a glowing music badge, track title, artist name, and 5 animated equalizer bars while playing.
  - For **optional video tracks** (if you configure one or drop a local `.mp4`/`.webm`): Displays the live video (`object-cover` in card view, `object-contain` in TV Mode so nothing gets cropped).
  - **Missing-file placeholder:** If a track's file is not yet in `public/`, the stage stays clean and displays **`Media file not found yet`**, the exact missing path (e.g., `public/audio/christmas-aesthetic-lofi.mp3`), and a **`Drop or Pick Local .mp3`** button.
  - **Top-left live status badges** *(standard card view)*: Automatically shows **`Local · Resets on refresh`** (amber) for temporary local files, **`Auto-Ducked 25%`** (blue) while an SFX is ducking the music, and **`Fading Out…`** (violet) during a fade-out.
- **Scrub Bar & Time Readouts:**
  - Interactive slider lets you scrub to any point in the track.
  - **Amber vertical tick marks** on the scrub bar show where each named timestamp cue sits.
  - Below the slider: **Current time** on the left (e.g., `0:00`), **Total duration + percentage** in the middle (e.g., `Total 3:15 · 0%`), and **Remaining time** on the right (e.g., `-3:15`).
- **Clickable Named Timestamp Cue Chips:**
  - Pill buttons beneath the scrub bar defined in `sounds.json` (for example on `Christmas Aesthetic Lo-Fi`: **`0:00 Warm Intro`**, **`0:42 Chorus`**, **`1:15 Beat Drop`**, **`2:30 Calm Outro`**).
  - Clicking any chip immediately jumps to that exact second and starts playing in one tap. The currently active segment lights up in blue while playing.
- **Transport & Playback Mode Row:**
  - Left side: **`10s`** (skip back `-10s`), large **Play / Pause** button, **`10s`** (skip forward `+10s`).
  - Right side *(standard card view)* — three toggle pills (icon-only on medium widths; icon + text label on `xl+` screens, with hover tooltips always available):
    - **`Loop`** (`Repeat1` icon · tooltip: *Loop current track* · default **OFF**): Replays the current track forever when it finishes.
    - **`Playlist`** (`Repeat` icon · tooltip: *Loop entire playlist* · default **ON**): Wraps back to Track 1 after the last track ends so the room never goes silent.
    - **`Auto-Next`** (`SkipForward` icon · tooltip: *Auto-Next when track finishes* · default **ON**): Automatically starts the next track in the playlist when the current one ends.
- **Compact Playlist Switcher (`Playlist (3)`):**
  - Lists every track from `sounds.json` plus any dropped local files, showing an Audio/Video icon, track title, `AUDIO` or `VIDEO` label, and cue count (e.g., `4 cues`).
  - Temporary dropped files show an amber **`Local · Temp`** badge and a **trash can button** to remove them from memory.
- **Optional `Spotify Quick Launch` Row:**
  - Rendered below the playlist **only when `spotifyPlaylists` in `src/data/sounds.json` has at least one entry** (hidden by default so zero clutter shows until you paste real URLs).
  - Each green pill opens your Spotify playlist in a new tab (`target="_blank" rel="noopener noreferrer"`), with an unobtrusive `External tab · no Auto-Duck` reminder that Spotify plays outside the in-app `Auto-Duck` / `Stop All` engine.
- **Inside `TV Mode` (Clean Fullscreen Presentation):**
  - Top bar shows track title, artist, **`Fullscreen`** / **`Windowed`** (triggers native browser Fullscreen API), and **`Exit TV Mode`**.
  - Bottom HUD shows the scrub bar, cue chips, `-10s` / Play-Pause / `+10s`, **`Fade 1.5s`**, and red **`Stop All`**.
  - **Auto-hide behavior:** While playing in TV Mode, both the top and bottom HUD bars smoothly fade out after **3.2 seconds (`3200 ms`)** of inactivity. Moving the mouse or tapping anywhere brings them right back.

---

### Sticky Bottom Dock
Pinned along the bottom edge of the screen on both phones and laptops so emergency controls never scroll away:

| Element | What It Shows / Does |
| :--- | :--- |
| **Mini Status Icon** | Pulses a speaker icon (`Volume2`) when an SFX is playing, or spins a disc icon (`Disc3`, 4s rotation) when Intermission music is playing. |
| **Now Playing Status** | Top line displays the active SFX title + **`SFX -0:02`** countdown pill (or the selected Intermission track title / `Ready`). Bottom line displays a green dot + `Intermission playing` (or `BG: <track>` when both play together) along with **`Ducked 25%`** or **`Fading…`** pills—or `Demo synth preview` / `SFX channel active` / `Intermission paused`. |
| **Quick Play / Pause** | Toggles the Intermission Player (`Space`). |
| **`Fade 1.5s`** *(changes to **`Fading…`** while active)* | Smoothly lowers the Intermission Player volume to `0` over 1.5 seconds, then pauses it and resets the volume back so your next Play starts at normal loudness. Disabled when the player is paused or already fading. |
| **Red `Stop All` Panic Button** | Generously sized thumb button (`Esc`) that instantly stops every SFX pad, cancels any fade or duck animation, pauses the Intermission Player, and vibrates `[15, 25, 15]` ms on supported Android phones. |

---

### Toast Notifications
- Appear in the **top-right corner** (`ToastStack`) as frosted-glass cards that do not block clicks elsewhere.
- Triggered when:
  1. An SFX pad's audio file is missing or cannot load (warning toast naming the exact `public/audio/...` path to add).
  2. An Intermission track's file is missing or cannot load (warning toast naming `public/...` and suggesting local file drop).
  3. You drop/pick an unsupported file format (warning toast).
  4. You add temporary local `.mp3`/`.mp4` files (info toast reminding you they reset on page refresh).
- Toasts automatically dismiss after **4.2 seconds (`4200 ms`)**, deduplicate identical titles so rapid tapping never floods the screen, cap at **3 visible toasts**, and include a manual `×` close button.

---

### Mobile Layout (Phones & Narrow Tablets)
Below the `lg` breakpoint (`1024px`):
- A two-tab segmented switcher appears at the top: **`Soundboard`** and **`Intermission`** (the `Intermission` tab's disc icon spins blue whenever background music is playing).
- The Soundboard displays a clean **2-column** pad grid sized for comfortable thumb tapping.
- **Uninterrupted background playback:** Switching from `Intermission` back to `Soundboard` hides the player using CSS (`hidden lg:block`) instead of unmounting it from React, so your background music keeps playing cleanly without any glitch while you tap sound effects.
- The **Sticky Bottom Dock** stays anchored above the mobile home indicator (`env(safe-area-inset-bottom)`).

---

## 2. How the Audio Engine Actually Works (Beginner Demo)

Walk through these seven real-world scenarios to understand exactly what happens behind the scenes in `src/hooks/useAudioEngine.ts`.

### Scenario 1: Pressing a pad while nothing is playing
1. **Audio fires first:** `useAudioEngine` synchronously resumes the shared `AudioContext` (if suspended) and starts a Web Audio `AudioBufferSourceNode` routed through an SFX `GainNode` at `source.start(0, startOffset)` — jumping straight past any leading dead silence encoded into the MP3!
2. Your phone optionally gives a quick 10 ms haptic tap (`navigator.vibrate(10)`).
3. A 60 fps `requestAnimationFrame` loop animates the pad's progress fill and remaining-time badge using the trimmed playable duration (`buffer.duration - startOffset`).
4. When the clip finishes (`onended`), the pad resets cleanly to idle.

### Scenario 2: Pressing a *different* pad while an SFX is already playing (Single-Channel Override)
1. A monotonic counter (`sfxPlayTokenRef`) increments by 1 so any delayed callbacks from the old clip are immediately ignored (preventing overlap or flicker).
2. The old clip (whether real audio or demo synth) is stopped immediately and reset to `0:00` **without** bouncing background music volume back up in between.
3. The newly tapped pad starts immediately from `0:00`.

### Scenario 3: Pressing the *same* pad twice
- Because single-channel override resets `currentTime = 0` and restarts playback, tapping the same pad again (like `Airhorn` or `Wrong Answer Buzzer`) immediately restarts it from `0:00` with zero lag—ideal for rapid comedic timing!

### Scenario 4: `Overlay + Auto-Duck` vs. `Strict Cut`
- **`Overlay + Auto-Duck` (default):**
  - If the Intermission Player is playing when you trigger a pad, `duckMultiplierRef` smoothly animates from `1.0` (100%) down to **`0.25` (25%)** over **`140 ms`** using a cubic ease-out curve (`1 - (1 - t)^3`).
  - Both the pad and the bottom dock show **`Auto-Ducked 25%`** / **`Ducked 25%`**.
  - The moment the SFX finishes, `duckMultiplierRef` smoothly ramps back up from `0.25` to **`1.0` (100%)** over **`380 ms`**.
- **`Strict Cut`:**
  - Triggering any pad immediately cancels any fade, pauses the Intermission Player (`mediaEl.pause()`), resets duck multiplier to `1.0`, and plays **only** the newly triggered SFX.

### Scenario 5: `Fade 1.5s` vs. `Stop All` (`Esc`)
- **`Fade 1.5s` (`fadeOutPlayer(1500)`):**
  - Only affects the **Intermission Player**.
  - Smoothly curves `fadeMultiplierRef` down to `0` over **`1500 ms`** (`startMultiplier * (1 - t)^1.8`).
  - Once it reaches `0`, it pauses the player and silently restores `fadeMultiplierRef = 1` so pressing Play later starts at your normal volume instead of muted.
  - Pressing Play mid-fade immediately cancels the fade and restores full volume.
- **`Stop All` (`stopAll()`, keyboard `Esc`):**
  - Instant panic cut affecting **both channels**.
  - Stops any playing SFX (real audio or demo synth), cancels any active duck or fade animation, pauses the Intermission Player, resets `duckMultiplierRef = 1` and `fadeMultiplierRef = 1`, and gives a `[15, 25, 15]` ms triple haptic pulse on Android.

### Scenario 6: Volume Math (Master Sliders × Per-Item `defaultVolume`)
Every pad and track can define an optional `defaultVolume` (between `0.0` and `1.0`; defaults to `1.0` if omitted) in `src/data/sounds.json`. This lets you tame loud meme clips (like `Airhorn` at `0.65`) relative to quieter clips without touching the master slider every time.

- **SFX Effective Volume:** `clamp(sfxVolume × (pad.defaultVolume ?? 1), 0, 1)`
  - *Example:* Master **SFX Volume** = `85%` (`0.85`), `Airhorn` `defaultVolume` = `0.65` → actual playback volume = `0.85 × 0.65 = 0.5525` (**55.3%**).
- **Intermission Effective Volume:** `clamp(playerVolume × (track.defaultVolume ?? 1) × duckMultiplier × fadeMultiplier, 0, 1)`
  - *Example (normal):* Master **Player Volume** = `75%` (`0.75`), `Christmas Aesthetic Lo-Fi` `defaultVolume` = `0.85`, not ducked (`1.0`), not fading (`1.0`) → `0.75 × 0.85 × 1 × 1 = 0.6375` (**63.8%**).
  - *Example (while auto-ducked by an SFX):* `0.75 × 0.85 × 0.25 × 1 = 0.1594` (**15.9%**).

### Scenario 7: Pre-Decoding, Auto Silence Trim, Mobile Audio Unlock, Haptics & Placeholder Synth
- **Pre-Fetching & Web Audio `AudioBuffer` Decoding:** On page load, `useAudioEngine` fetches all 9 SFX `.mp3` files into memory and decodes them with `AudioContext.decodeAudioData()` (reusing one shared `AudioContext`). Playing from decoded RAM buffers eliminates cold `HTMLAudioElement` decode/seek lag (`HTMLAudioElement` is kept only as a safety fallback if decoding ever fails).
- **Non-Destructive Leading Silence Trim:** Right after decoding each `AudioBuffer`, `detectLeadingSilenceOffset()` scans PCM samples for the first frame louder than `0.008` (~ `-42 dB`), subtracts a `10 ms` preroll margin so soft starts (`drumroll`, `applause`) never clip, and stores that offset so every tap triggers right at the real sound wave without modifying your `.mp3` files.
- **Mobile Audio Unlock & Fast Tap Response:** The first tap/keypress unlocks the shared `AudioContext` (`unlockWebAudio()`) and decodes any buffered bytes deferred by strict mobile autoplay rules. Every `SoundPad` also uses `touch-action: manipulation` to remove legacy mobile tap delay without interfering with scrolling.
- **Android Haptics:** Safely checks `typeof navigator.vibrate === "function"` inside a `try/catch`, so desktop browsers and iOS Safari silently skip it without errors.
- **Placeholder Synth:** When an SFX file returns 404 or fails to load, its path is recorded in `failedSrcRef`, a warning toast appears naming the missing file path, and (if **Placeholder Synth** is ON) `playFallbackSynth()` plays a gentle preset melody scaled by `0.22` master gain so the entire UI and auto-ducking can still be tested immediately.

---

## 3. Keyboard Shortcuts Cheat Sheet

All keyboard listeners live in `src/hooks/useAudioEngine.ts` (case-insensitive for letters).

| Key | Action | Default Pad / Behavior |
| :--- | :--- | :--- |
| `1` | Trigger visible SFX pad | **Laugh Track** (`Reactions / SFX`) |
| `2` | Trigger visible SFX pad | **Fail Trombone** (`Reactions / SFX`) |
| `3` | Trigger visible SFX pad | **Drumroll** (`Games`) |
| `4` | Trigger visible SFX pad | **Ba-Dum-Tss** (`Reactions / SFX`) |
| `5` | Trigger visible SFX pad | **Applause** (`General`) |
| `6` | Trigger visible SFX pad | **Airhorn** (`Reactions / SFX`) |
| `7` | Trigger visible SFX pad | **Wrong Answer Buzzer** (`Games`) |
| `8` | Trigger visible SFX pad | **Cheer / Yay** (`General`) |
| `9` | Trigger visible SFX pad | **Correct Ding** (`Games`) |
| `Space` | Toggle Intermission Player | Plays or pauses the current Intermission track (and prevents the page from scrolling) |
| `Esc` | **Stop All** (panic cut) | Instantly stops all SFX and pauses the Intermission Player |

> **Why shortcuts automatically pause while typing:**
> Before firing any shortcut, `handleKeyDown` checks whether `Ctrl`, `Cmd`/`Meta`, or `Alt` is held, and checks whether your cursor is inside an `<input>`, `<textarea>`, `<select>`, or `contentEditable` element. That way typing `"1"` or pressing `Space` inside **`Search SFX...`** searches normally instead of triggering a pad or starting the music! Also note: hotkeys only fire for **currently visible** pads (matching the active category filter and search box), and key-hold repeats (`e.repeat`) are ignored on SFX pads so holding a key doesn't stutter audio.

---

## 4. Complete Project Folder & File Map

### All 26 Tracked Project Files (Included on GitHub)

```text
Soundboard/
├── .gitignore                        # Tells Git which generated/local files to skip
├── eslint.config.mjs                 # Code-quality linting rules (Next.js + TypeScript)
├── next.config.ts                    # Next.js configuration (React Strict Mode enabled)
├── package.json                      # Project name, npm scripts, and minimal dependencies
├── package-lock.json                 # Exact locked dependency versions for repeatable builds
├── postcss.config.mjs                # Connects Tailwind CSS v4 to the CSS build pipeline
├── README.md                         # This complete beginner guide and technical reference
├── tsconfig.json                     # TypeScript compiler rules and "@/*" import alias
├── public/                           # Static files served directly at "/" by Next.js
│   ├── audio/
│   │   └── .gitkeep                  # Keeps empty public/audio/ folder tracked in Git
│   └── video/
│       └── .gitkeep                  # Keeps empty public/video/ folder tracked in Git
└── src/
    ├── app/                          # Next.js App Router pages, layout, and global styles
    │   ├── about/
    │   │   └── page.tsx              # LinkedIn-ready /about showcase & case study (with Open Graph)
    │   ├── globals.css               # Tailwind v4 setup, iOS font stack, slider & eq animations
    │   ├── layout.tsx                # HTML shell, page metadata, viewport, no-flash dark mode script
    │   └── page.tsx                  # Home route ("/") loading sounds.json into SoundboardApp
    ├── components/                   # Modular UI building blocks
    │   ├── AboutClientControls.tsx   # Client theme toggle & copy-URL button used on /about
    │   ├── BottomDock.tsx            # Sticky frosted-glass bar (Now Playing, Fade 1.5s, Stop All)
    │   ├── Header.tsx                # Top bar (title, channel toggle, Mixer popover, Keep Awake, theme)
    │   ├── IntermissionPlayer.tsx    # Audio/video player, cues, playlist, TV Mode, local file drop
    │   ├── PadIcon.tsx               # Maps icon names from sounds.json to 19 Lucide icons
    │   ├── SoundboardApp.tsx         # Main client app tying state, filters, local files & layout together
    │   ├── SoundPad.tsx              # Tactile squircle pad button with progress fill & keycap badge
    │   └── ToastStack.tsx            # Top-right non-blocking toast notification stack
    ├── data/
    │   └── sounds.json               # Single source of truth for pads, tracks, hotkeys & cues
    ├── hooks/                        # Reusable React logic hooks
    │   ├── useAudioEngine.ts         # Dual-channel audio engine, ducking, fade, shortcuts & fallback
    │   └── useWakeLock.ts            # Screen Wake Lock API manager with tab-return re-acquire
    ├── types/
    │   └── audio.ts                  # All TypeScript types and interfaces for audio & config
    └── utils/                        # Pure helper functions
        ├── fallbackSynth.ts          # Web Audio API placeholder sound synthesizer for missing SFX
        └── format.ts                 # Time formatters, number clamping, path helper & accent colors
```

> **Why `.gitkeep` exists inside `public/audio/` and `public/video/`:** Git cannot track completely empty folders. Placing a tiny `.gitkeep` text file inside each folder ensures both folders appear automatically when anyone clones the repository or deploys to Vercel.

### Ignored Folders & Files (Excluded by `.gitignore`)

| Ignored Path | What It Is | Why GitHub Doesn't Need It |
| :--- | :--- | :--- |
| `node_modules/` | Hundreds of downloaded third-party packages (100+ MB) | Vercel and developers regenerate it automatically with `npm install` using `package-lock.json`. |
| `.next/` | Compiled Next.js build artifacts | Generated fresh on every `npm run build` on Vercel. |
| `out/` & `build/` | Static export / production build outputs | Generated on demand; should never bloat Git history. |
| `next-env.d.ts` & `*.tsbuildinfo` | Auto-generated TypeScript helper files | Recreated automatically by Next.js / `tsc`. |
| `.env*` | Local environment secret files | Prevents accidentally leaking API keys (this app needs none anyway). |
| `.vercel` | Local Vercel CLI project link cache | Specific to one local computer. |
| `.DS_Store` & `Thumbs.db` | macOS / Windows hidden folder preview caches | Operating-system junk files with no code value. |
| `*.pem`, `npm-debug.log*`, `yarn-debug.log*`, `pnpm-debug.log*`, `.pnp*` | Certificates, package manager logs, Plug'n'Play caches | Local debugging/security files that never belong in Git. |

---

## 5. File-by-File & Function-by-Function Walkthrough (Every Function Explained)

This section explains **every single file, type, constant, component, hook, and function** in the repository—nothing skipped.

---

### A. Data & Types

#### 1. `src/types/audio.ts`
Defines the exact TypeScript blueprint for the entire app so mistakes (like typos in color names or missing required fields) are caught before deployment.

| Exported Type / Interface | Plain-English Job |
| :--- | :--- |
| `AccentColor` | Union of the 10 allowed pad accent colors: `"rose"`, `"amber"`, `"emerald"`, `"sky"`, `"violet"`, `"red"`, `"indigo"`, `"teal"`, `"orange"`, `"pink"`. |
| `ChannelMode` | Union of the 2 mixing modes: `"auto-duck"` or `"strict-cut"`. |
| `MediaType` | Union of the 2 supported intermission media types: `"audio"` or `"video"`. |
| `FallbackSynthPreset` | Union of the 11 Web Audio placeholder synth melodies: `"chime"`, `"laugh"`, `"trombone"`, `"drumroll"`, `"rimshot"`, `"applause"`, `"airhorn"`, `"buzzer"`, `"cheer"`, `"bells"`, `"ding"`. |
| `SoundPadItem` | Blueprint for one SFX pad (`id`, `title`, optional `subtitle`, `category`, `src`, optional `hotkey`, `accentColor`, `icon`, `defaultVolume`, `fallbackPreset`, `fallbackDurationSec`). |
| `TimestampCue` | Blueprint for one clickable jump marker (`label`, `time` in seconds). |
| `IntermissionTrack` | Blueprint for one Intermission playlist item (`id`, `title`, optional `artist`, `category`, `type`, `src`, `defaultVolume`, `durationHintSec`, `cues`, optional `isLocalTemporary`). |
| `EventConfig` | Top-level blueprint matching `src/data/sounds.json` (`eventTitle`, optional `eventSubtitle`, optional `categories`, `sfxPads`, `intermissionTracks`). |
| `ActiveSfxState` | Snapshot of the currently playing SFX pad (`id`, `title`, `currentTime`, `duration`, `progress` from `0` to `1`, `isFallback`). |
| `ToastMessage` | Blueprint for one notification card (`id`, `title`, optional `detail`, `tone`: `"info"` \| `"warning"` \| `"error"`). |

#### 2. `src/data/sounds.json`
The single configuration file powering the whole app. Imported by `src/app/page.tsx` (to pass into `SoundboardApp`) and `src/app/layout.tsx` (to set the browser tab's title and meta description). See [Section 6](#6-complete-field-reference-for-srcdatasoundsjson) for the full field-by-field reference.

---

### B. Utilities

#### 3. `src/utils/format.ts`
Pure helper functions for time formatting, math bounds, missing-file messages, and pad color themes.

| Export | Signature | Inputs → Outputs | How It Works & Connects |
| :--- | :--- | :--- | :--- |
| `formatTime` | `formatTime(seconds: number): string` | Seconds (e.g., `75.8`) → `"1:15"` | Guards against `NaN`, `Infinity`, or negatives (returns `"0:00"`), floors to whole seconds, splits into minutes and zero-padded 2-digit seconds. Used in `IntermissionPlayer` for current time, total duration, and cue chip timestamps. |
| `formatRemaining` | `formatRemaining(current: number, duration: number): string` | Current & total seconds (e.g., `1.2`, `2.6`) → `"-0:02"` | Guards against `duration <= 0` (returns `"-0:00"`), computes `Math.max(0, Math.ceil(duration - current))` so the countdown never displays `-0:00` until truly finished. Used in `SoundPad`, `BottomDock`, and `IntermissionPlayer`. |
| `clamp` | `clamp(val: number, min: number, max: number): number` | Value + lower/upper limits → bounded number | Returns `Math.min(max, Math.max(min, val))`. Keeps volumes in `[0, 1]`, scrub percentages in `[0, 100]`, and synth durations in `[0.8, 4.0]`. Used across `useAudioEngine`, `fallbackSynth`, and `IntermissionPlayer`. |
| `describeMissingMediaPath` | `describeMissingMediaPath(src: string): string` | `src` string → human-readable path | If `src` starts with `"/"` (local public path), prepends `"public"` (so `"/audio/airhorn.mp3"` becomes `"public/audio/airhorn.mp3"`). External URLs pass through unchanged. Used in `useAudioEngine` for toast and player error messages. |
| `AccentStyle` *(interface)* & `ACCENT_STYLES` *(constant)* | `Record<AccentColor, AccentStyle>` | Color token → 6 Tailwind CSS class groups | Maps each of the 10 `AccentColor` values to light/dark Tailwind classes for `ring`, `fill`, `iconBg`, `iconText`, `barColor`, and `badgeText`. |
| `getAccentStyle` | `getAccentStyle(color?: AccentColor): AccentStyle` | Optional color token → `AccentStyle` object | Looks up `ACCENT_STYLES[color]` and safely falls back to `ACCENT_STYLES.sky` if omitted or misspelled in `sounds.json`. Used by `SoundPad`. |

#### 4. `src/utils/fallbackSynth.ts`
Generates gentle, musical placeholder tones with the browser's built-in **Web Audio API** whenever an SFX file hasn't been added yet.

- **`FallbackPlaybackHandle`** *(exported interface)*: Object returned when a fallback tone starts, exposing `stop()`, `setVolume(volume)`, and `durationSec`.
- **`sharedCtx`** *(internal module variable)*: Holds a single lazy-created `AudioContext` reused across clicks (creating a new `AudioContext` on every click hits browser limits).
- **`getAudioContext()`** *(internal helper)*:
  - *Inputs → Outputs:* None → `AudioContext | null`.
  - *How it works:* Returns `null` during server-side rendering (`typeof window === "undefined"`). Otherwise lazily instantiates `window.AudioContext` (or Safari's legacy `webkitAudioContext`).
- **`unlockWebAudio()`** *(exported function)*:
  - *Inputs → Outputs:* None → `void`.
  - *How it works:* Calls `getAudioContext()`. If the browser paused it (`ctx.state === "suspended"`), calls `ctx.resume()` silently. Called by `useAudioEngine` on the user's first pointer/key interaction and before every playback.
- **`NoteSpec`** *(internal interface)*: Describes a single synthesized note (`freq`, `start`, `duration`, optional `type` waveform, optional `gain`, optional `endFreq` pitch slide).
- **`buildPresetNotes(preset, totalDuration)`** *(internal helper)*:
  - *Inputs → Outputs:* `FallbackSynthPreset` + duration in seconds → `NoteSpec[]`.
  - *How it works:* Clamps duration into `0.8`–`4.0` seconds and returns a tailored mini melody for each of the 11 presets (`trombone` 4-note downward slide, `drumroll` 16 rapid triangle hits + sine finish, `rimshot` 3-hit cadence, `airhorn` triple sawtooth chord burst, `buzzer` low dual-wave buzz, `ding` 2-note bright bell, `bells` 4-note sleigh arpeggio, `cheer`/`applause` ascending major chord, `laugh` descending playful 4-note bounce, and `chime` warm 2-note default).
- **`playFallbackSynth(preset = "chime", durationSec = 1.6, volume = 0.8)`** *(exported function)*:
  - *Inputs → Outputs:* Preset name, duration, volume `0`–`1` → `FallbackPlaybackHandle`.
  - *How it works:* Resumes `AudioContext` if needed, routes all note oscillators through a `masterGain` scaled by `baseScale = 0.22` (so demo tones never startle anyone), schedules each oscillator with soft 20 ms fade-in/fade-out envelopes (preventing speaker clicks), and returns a handle:
    - `setVolume(nextVol)` smoothly adjusts `masterGain` live if you drag the SFX slider mid-tone.
    - `stop()` ramps `masterGain` down to `0.0001` over 25 ms and stops all oscillators at `+30 ms` without audio pops.
  - *Connects to:* Called by `triggerFallbackForPad` inside `useAudioEngine.ts`.

---

### C. Hooks

#### 5. `src/hooks/useWakeLock.ts`
Manages the browser **Screen Wake Lock API** so your phone or tablet screen stays awake during a party.

- **`UseWakeLockResult`** *(exported interface)*: `{ isSupported, isActive, isEnabled, toggleWakeLock }`.
- **`useWakeLock()`** *(exported hook)*:
  - *State & Refs:* `isSupported` (boolean), `isEnabled` (user's toggle intent), `isActive` (whether the OS currently holds the wake lock), `sentinelRef` (active `WakeLockSentinel` object), `enabledRef` (mirrors `isEnabled` for event listeners without stale closures).
  - **Mount `useEffect`:** Safely checks `"wakeLock" in navigator && typeof navigator.wakeLock?.request === "function"` to set `isSupported`.
  - **`requestLock()`** *(internal `useCallback`)*: Calls `navigator.wakeLock.request("screen")`, stores the sentinel in `sentinelRef`, sets `isActive = true`, and attaches an internal **`handleRelease()`** listener that clears `sentinelRef` and sets `isActive = false` if the OS releases the lock (e.g., when switching tabs or low battery). Returns `true` on success, `false` if blocked.
  - **`releaseLock()`** *(internal `useCallback`)*: Clears `sentinelRef`, sets `isActive = false`, and calls `sentinel.release()` if not already released.
  - **`toggleWakeLock()`** *(exported via return object)*: Does nothing if unsupported. If currently enabled, turns off and calls `releaseLock()`. If off, turns on and calls `requestLock()` (reverts `isEnabled` back to `false` if the browser rejects the request).
  - **Visibility `useEffect` & `handleVisibilityChange()`:** Listens for `document` `visibilitychange`. If the user returns to the tab (`document.visibilityState === "visible"`), had Keep Awake enabled, and the lock was released while hidden, automatically re-requests the lock! Releases the lock cleanly on component unmount.
  - *Connects to:* Called in `SoundboardApp.tsx` and wired to the `Keep Awake` button in `Header.tsx`.

#### 6. `src/hooks/useAudioEngine.ts`
The central brain of the entire app. Controls both audio channels, volume persistence, smooth animations, keyboard shortcuts, and error fallbacks.

**Module Constants:**
- `STORAGE_KEYS`: `{ channelMode: "soundboard:channelMode", sfxVolume: "soundboard:sfxVolume", playerVolume: "soundboard:playerVolume", fallbackSynth: "soundboard:fallbackSynth" }`
- `DUCK_LEVEL = 0.25` (25% volume when ducked)
- `DUCK_DOWN_MS = 140` ms (fast dip when SFX starts)
- `DUCK_UP_MS = 380` ms (gentle recovery when SFX ends)
- `FADE_OUT_MS = 1500` ms (1.5-second smooth fade-out)

**Parameters (`UseAudioEngineParams`):** `{ sfxPads, visibleSfxPads, tracks, onToast }`.

<details>
<summary><strong>Click to expand every single state variable, ref, effect, and function inside <code>useAudioEngine.ts</code> (all 28 items)</strong></summary>

1. **React State (15 values):**
   - `channelMode` (`"auto-duck"`), `sfxVolume` (`0.85`), `playerVolume` (`0.75`), `fallbackSynthEnabled` (`true`)
   - `activeSfx` (`null` or `ActiveSfxState`)
   - `currentTrackIndex` (`0`), `isPlayerPlaying` (`false`), `isPlayerDucked` (`false`), `isFadingOut` (`false`), `playerCurrentTime` (`0`), `playerDuration` (`0`), `playerError` (`null`), `loopTrack` (`false`), `loopPlaylist` (`true`), `autoNext` (`true`)
2. **Refs (25 refs — why refs exist here):**
   - `mediaRef` (DOM `<video>` element), `sfxCacheRef` (`Map<id, HTMLAudioElement>`), `failedSrcRef` (`Set<src>` of missing URLs), `activeAudioElRef`, `activeAudioPadRef`, `activeFallbackRef`, `sfxRafRef`, `sfxPlayTokenRef` (monotonic race-condition guard), `duckMultiplierRef`, `duckRafRef`, `fadeMultiplierRef`, `fadeRafRef`, `pendingAutoPlayRef`, `pendingSeekRef`, plus live mirror refs (`channelModeRef`, `sfxVolumeRef`, `playerVolumeRef`, `fallbackSynthRef`, `tracksRef`, `currentTrackIndexRef`, `loopTrackRef`, `loopPlaylistRef`, `autoNextRef`, `visiblePadsRef`, `onToastRef`) so `requestAnimationFrame` loops and keyboard listeners always read the freshest state without tearing down listeners on every render.
3. **Track Index Guard `useEffect`:** If temporary local tracks are removed and `currentTrackIndex` goes out of range, clamps it safely to `tracks.length - 1`.
4. **Restore Preferences `useEffect`:** On initial load, reads `STORAGE_KEYS` from `localStorage`, validates each value, and hydrates state cleanly inside `try/catch`.
5. **`applyPlayerVolume()`:** Multiplies `playerVolumeRef × (track.defaultVolume ?? 1) × duckMultiplierRef × fadeMultiplierRef`, clamps to `[0, 1]`, and writes it directly to `mediaEl.volume`. (Note: intentionally avoids routing `<video>` through `AudioContext.createMediaElementSource()` so external cross-origin `https://` streams never go silent due to CORS restrictions!)
6. **`cancelDuckAnimation()`:** Cancels any in-flight `duckRafRef` animation frame.
7. **`cancelFadeAnimation()`:** Cancels any in-flight `fadeRafRef` animation frame, resets `fadeMultiplierRef = 1`, and sets `isFadingOut = false`.
8. **`animateDuck(target, durationMs)` + internal `step(now)`:** Smoothly animates `duckMultiplierRef` from its current value to `target` (`0.25` or `1.0`) over `durationMs` using cubic ease-out (`1 - (1 - t)^3`), calling `applyPlayerVolume()` every frame and updating `isPlayerDucked`.
9. **`setChannelMode(mode)`:** Updates `channelMode` state and saves to `localStorage`.
10. **`setSfxVolume(vol)`:** Clamps `vol` to `[0, 1]`, updates state/ref, saves to `localStorage`, and immediately adjusts volume on any currently playing SFX (`activeAudioElRef` or `activeFallbackRef`) multiplied by the active pad's `defaultVolume`.
11. **`setPlayerVolume(vol)`:** Clamps `vol` to `[0, 1]`, updates state/ref, saves to `localStorage`, and calls `applyPlayerVolume()` immediately.
12. **`setFallbackSynthEnabled(enabled)`:** Updates `fallbackSynthEnabled` state/ref and saves `"true"`/`"false"` to `localStorage`.
13. **Preload & Mobile Unlock `useEffect` + internal `handleFirstGesture()`:** Populates `sfxCacheRef` with `new Audio()` elements (`preload = "auto"`), listens for `"error"` to mark missing files in `failedSrcRef`, and attaches one-time `pointerdown` and `keydown` listeners that unlock Web Audio and call `audio.load()` on unloaded non-failed pads.
14. **`stopSfxInternal({ restoreDuck })`:** Cancels `sfxRafRef`, pauses/resets `activeAudioElRef` (clearing `onended`), stops `activeFallbackRef`, clears `activeAudioPadRef` and `activeSfx`, and—when `restoreDuck` is `true`—ramps background music back up via `animateDuck(1, DUCK_UP_MS)`.
15. **`triggerFallbackForPad(pad, token, effectiveVol)` + internal `tick(now)`:** Shows a warning toast naming the missing `public/...` path. If `fallbackSynthEnabled` is OFF, restores ducking and exits. If ON, starts `playFallbackSynth()` and drives `activeSfx` progress via `requestAnimationFrame` until `elapsed >= handle.durationSec`, checking `sfxPlayTokenRef.current === token` every frame so rapid re-taps cancel cleanly.
16. **`playSfx(pad)` + internal `startProgressLoop(el)` + `tick()`:**
    - Triggers `navigator.vibrate(10)`, calls `unlockWebAudio()`, increments `sfxPlayTokenRef`, stops any previous SFX (`restoreDuck: false`).
    - Applies `strict-cut` (pauses Intermission Player) or `auto-duck` (calls `animateDuck(0.25, 140)` if Intermission Player is playing).
    - Computes `effectiveVol`. If `failedSrcRef` already contains `pad.src`, jumps straight to `triggerFallbackForPad()`.
    - Otherwise retrieves/creates cached `HTMLAudioElement`, resets `currentTime = 0`, sets `volume = effectiveVol`, attaches `onended`, and calls `audio.play()`.
    - On `.then()`: verifies token is still current, initializes `activeSfx`, and launches `startProgressLoop(el)`.
    - On `.catch()`: ignores `AbortError` (caused by rapid re-taps), marks `pad.src` in `failedSrcRef`, and triggers `triggerFallbackForPad()`.
17. **`playIntermission()`:** Unlocks Web Audio, cancels any active fade, clears `playerError`, applies volume, and awaits `mediaEl.play()`. On failure (except `AbortError`), sets `playerError` to the readable file path and pushes a warning toast.
18. **`pauseIntermission()`:** Cancels any fade, pauses `mediaEl`, sets `isPlayerPlaying = false`.
19. **`togglePlayIntermission()`:** Calls `playIntermission()` if paused, or `pauseIntermission()` if playing.
20. **`seekIntermission(targetSeconds, autoStart = false)`:** Clamps `targetSeconds` within track duration. If metadata is already loaded (`readyState >= 1`), sets `mediaEl.currentTime` immediately; otherwise stores it in `pendingSeekRef` so `handleMediaLoadedMetadata` applies it the instant metadata arrives! If `autoStart` is `true` and the player is paused, starts playback.
21. **`skipIntermissionBy(deltaSeconds)`:** Reads current time and calls `seekIntermission(base + deltaSeconds, false)` (used by `-10s` and `+10s`).
22. **`selectTrack(index, autoStart = false)`:** Validates `index`, cancels fades, clears errors, resets time/duration hint, sets `pendingAutoPlayRef = autoStart`, updates `currentTrackIndex`, and pauses immediately if `autoStart` is `false`.
23. **`fadeOutPlayer(durationMs = 1500)` + internal `step(now)`:** Smoothly lowers `fadeMultiplierRef` along `startMultiplier * (1 - t)^1.8`. At completion, pauses `mediaEl`, resets `fadeMultiplierRef = 1`, clears `isFadingOut`, and restores `mediaEl.volume`.
24. **`stopAll()`:** Vibrates `[15, 25, 15]`, increments `sfxPlayTokenRef`, stops SFX, cancels duck/fade animations, resets `duckMultiplierRef = 1`, pauses `mediaEl`, and reapplies baseline volume.
25. **Track Change Sync `useEffect`:** Whenever `currentTrack` changes, resets error/time/duration hint, applies volume, and if `pendingAutoPlayRef` was set, calls `mediaEl.load()` and `playIntermission()`.
26. **Media Element Event Handlers (`mediaEventHandlers`):**
    - `handleMediaTimeUpdate()`: Updates `playerCurrentTime` from `mediaEl.currentTime`.
    - `handleMediaLoadedMetadata()`: Clears errors, sets real `playerDuration`, applies any queued `pendingSeekRef`, and applies volume.
    - `handleMediaPlay()`: Sets `isPlayerPlaying = true`, clears errors, applies volume.
    - `handleMediaPause()`: Sets `isPlayerPlaying = false`.
    - `handleMediaEnded()`: Checks `loopTrack` (seeks to `0` and replays), then `autoNext` (advances to next track, or wraps to `0` if `loopPlaylist` is ON), then `loopPlaylist` alone (wraps to `(idx + 1) % total`), or stops cleanly.
    - `handleMediaError()`: Sets `isPlayerPlaying = false` and stores the missing path in `playerError`.
27. **Keyboard Shortcuts `useEffect` + internal `handleKeyDown(e)`:** Ignores modifier combos (`Meta`/`Ctrl`/`Alt`) and typing inside form fields (`INPUT`, `TEXTAREA`, `SELECT`, `contentEditable`). Maps `Escape` → `stopAll()`, `Space` → `togglePlayIntermission()`, and non-repeated hotkeys matching `visiblePadsRef` → `playSfx(matchedPad)`.
28. **Unmount Cleanup `useEffect`:** Cancels all three animation frame loops (`sfxRafRef`, `duckRafRef`, `fadeRafRef`) and stops any active audio or synth so nothing leaks if the page closes.

</details>

---

### D. UI Components

#### 7. `src/components/PadIcon.tsx`
- **`ICON_MAP`** *(internal constant)*: Explicit map of 19 Lucide icons (`Bell`, `CheckCircle2`, `Clapperboard`, `Drum`, `Flame`, `Frown`, `Gift`, `Laugh`, `Megaphone`, `Music`, `PartyPopper`, `Snowflake`, `Sparkles`, `Star`, `Timer`, `Trophy`, `Volume2`, `XCircle`, `Zap`) so Next.js only bundles the icons we actually need.
- **`PadIcon({ name, ...props })`** *(exported component)*: Looks up `ICON_MAP[name]` and safely falls back to `Volume2` if `name` is omitted or unrecognized. Used inside `SoundPad.tsx`.

#### 8. `src/components/SoundPad.tsx`
- **`SoundPad({ pad, activeSfx, onTrigger })`** *(exported component)*:
  - *Props:* `pad: SoundPadItem`, `activeSfx: ActiveSfxState | null`, `onTrigger: (pad: SoundPadItem) => void`.
  - *How it works:* Checks `isActive = activeSfx?.id === pad.id`, calculates `progressPct` to 1 decimal place, fetches color classes via `getAccentStyle(pad.accentColor)`, and renders a tactile button (`rounded-2xl`, `active:scale-95`, `aria-pressed={isActive}`) containing:
    1. Full-height horizontal progress fill (`style={{ width: `${progressPct}%` }}`).
    2. 3px bottom accent bar while active.
    3. Icon badge (`PadIcon`) on top-left; animated 3-bar equalizer + `formatRemaining()` countdown when active, or desktop-only `<kbd>` keycap badge when idle.
    4. Pad title (up to 2 lines) and optional truncated subtitle.

#### 9. `src/components/ToastStack.tsx`
- **`ToastStack({ toasts, onDismiss })`** *(exported component)*:
  - *Props:* `toasts: ToastMessage[]`, `onDismiss: (id: string) => void`.
  - *How it works:* Returns `null` when empty. Otherwise renders a fixed top-right stack (`aria-live="polite"`, `pointer-events-none` wrapper so clicks pass through around toasts) with color-coded icons (`Info` in blue for `"info"`, `AlertTriangle` in amber/red for `"warning"`/`"error"`), title, optional detail text, and a dismiss `×` button.

#### 10. `src/components/Header.tsx`
- **`Header(props)`** *(exported component)*:
  - *Props:* `eventTitle`, `eventSubtitle`, `channelMode`, `onChannelModeChange`, `sfxVolume`, `onSfxVolumeChange`, `playerVolume`, `onPlayerVolumeChange`, `fallbackSynthEnabled`, `onFallbackSynthChange`, `wakeLockSupported`, `wakeLockEnabled`, `wakeLockActive`, `onToggleWakeLock`, `isDark`, `onToggleTheme`.
  - *Internal state & refs:* `controlsOpen` (boolean for the Mixer popover), `popoverRef`, `buttonRef`.
  - **Outside-click `useEffect` + internal `handleClickOutside(e)`:** When `controlsOpen` is `true`, listens for `mousedown` anywhere on `document` and closes the popover if the click lands outside both `popoverRef` and `buttonRef`.
  - *UI sections:* Sticky frosted header containing Brand block, desktop Channel Mode segmented control, `Mixer` button + popover (Channel Behavior, SFX Volume slider, Player Volume slider, Placeholder Synth switch, Keyboard Shortcuts hint), `Keep Awake` / `Awake` button, and Light/Dark toggle.

#### 11. `src/components/IntermissionPlayer.tsx`
- **`IntermissionPlayer(props)`** *(exported component)*:
  - *Props:* `mediaRef`, `tracks`, `currentTrack`, `currentTrackIndex`, `onSelectTrack`, `isPlaying`, `isDucked`, `isFadingOut`, `currentTime`, `duration`, `playerError`, `onTogglePlay`, `onSeek`, `onSkipBy`, `onFadeOut`, `onStopAll`, `loopTrack`, `onToggleLoopTrack`, `loopPlaylist`, `onToggleLoopPlaylist`, `autoNext`, `onToggleAutoNext`, `onAddLocalFiles`, `onRemoveLocalTrack`, `mediaEventHandlers`.
  - *Internal state & refs:* `isTvMode`, `isNativeFullscreen`, `tvHudVisible`, `isDraggingOver`, `fileInputRef`, `tvContainerRef`, `hudTimerRef`.
  - *Computed values:* `effectiveDuration` (real metadata duration or `durationHintSec` fallback), `progressPct`, `activeCueIndex` (latest cue with `currentTime >= cue.time - 0.25`), and `isVideoTrack`.
  - *Internal functions & effects:*
    - **Native fullscreen sync `useEffect` + `handleFsChange()`:** Keeps `isNativeFullscreen` synced with `document.fullscreenElement` (even if the user exits native fullscreen via browser UI).
    - **`bumpTvHud()` + TV HUD `useEffect`:** Shows TV Mode overlays immediately and starts a `3200 ms` hide timer whenever `isTvMode && isPlaying`. Always clears timers on pause/exit/unmount.
    - **`enterTvMode()` / `exitTvMode()`:** Switches between card layout and `fixed inset-0 z-50 bg-black` TV presentation mode (`exitTvMode` also exits native fullscreen if active).
    - **`toggleNativeFullscreen()`:** Calls `tvContainerRef.current.requestFullscreen()` or `document.exitFullscreen()` safely inside `try/catch` (handles mobile Safari gracefully).
    - **`handleDragOver(e)`, `handleDragLeave(e)`, `handleDrop(e)`:** Manages the frosted drag-and-drop overlay (`handleDragLeave` checks `e.currentTarget.contains(e.relatedTarget)` so hovering over child elements doesn't flicker the overlay) and forwards dropped files to `onAddLocalFiles`.
  - *Architecture highlight:* Uses a **single persistent `<video ref={mediaRef} preload="metadata" playsInline>`** element for both audio and video tracks. When playing an audio track, the `<video>` element stays mounted at `h-0 w-0 opacity-0` behind the ambient artwork backdrop so browser playback never pauses or resets.

#### 12. `src/components/BottomDock.tsx`
- **`BottomDock(props)`** *(exported component)*:
  - *Props:* `activeSfx`, `currentTrack`, `isPlayerPlaying`, `isPlayerDucked`, `isFadingOut`, `onTogglePlay`, `onFadeOut`, `onStopAll`.
  - *How it works:* Computes `anythingActive = Boolean(activeSfx) || isPlayerPlaying`, renders the sticky frosted bottom dock with safe-area padding, animated icon (`Volume2` / `Disc3`), live two-line status + status pills (`SFX -0:02`, `Ducked 25%`, `Fading…`), quick Play/Pause, `Fade 1.5s`, and the glowing red `Stop All` button.

#### 13. `src/components/SoundboardApp.tsx`
The top-level interactive client component that wires everything together.

- **Module constant:** `THEME_STORAGE_KEY = "soundboard:theme"`.
- **Internal helper `detectMediaType(file: File): MediaType`:** Checks `file.type.startsWith("video/")` first, then falls back to file extensions (`.mp4`, `.webm`, `.mov`, `.m4v`), returning `"video"` or `"audio"`.
- **Internal helper `stripExtension(filename: string): string`:** Strips the trailing `.ext` (e.g., `"Jingle_Bell_Rock.mp3"` → `"Jingle_Bell_Rock"`) to create clean display titles for dropped local files.
- **`SoundboardApp({ config })`** *(exported component)*:
  - *State & refs:* `isDark` (`true`), `mobileTab` (`"soundboard"` \| `"player"`), `selectedCategory` (`"All"`), `searchQuery` (`""`), `localTracks` (`[]`), `objectUrlsRef` (`Map<id, blobUrl>`), `toasts` (`[]`), `toastTimersRef` (`Map<id, timerId>`).
  - **`dismissToast(id)`:** Clears the toast's auto-dismiss timer and removes it from `toasts`.
  - **`pushToast(toast)`:** Generates a unique ID, removes any existing toast with the same `title` (deduplication), keeps at most the last 3 toasts, and schedules `dismissToast(id)` after `4200 ms`.
  - **Theme hydration `useEffect` & `toggleTheme()`:** Reads whether `<html>` has `.dark` on mount, and toggles `.dark` + saves `"dark"` / `"light"` to `localStorage`.
  - **Unmount cleanup `useEffect`:** Calls `URL.revokeObjectURL()` on every temporary local file URL and clears every pending toast timer so browser memory is freed cleanly.
  - **`categories` (`useMemo`):** Builds `["All", ...config.categories, ...uniquePadCategories]` without duplicates.
  - **`visiblePads` (`useMemo`):** Filters `config.sfxPads` by `selectedCategory` and case-insensitive `searchQuery` across `title`, `subtitle`, `category`, and `hotkey`.
  - **`allTracks` (`useMemo`):** Combines `config.intermissionTracks` followed by `localTracks`.
  - **`handleAddLocalFiles(fileList)`:** Filters for audio/video MIME types or `.mp3/.wav/.m4a/.ogg/.mp4/.webm/.mov` extensions (warns via toast if unsupported), creates temporary `URL.createObjectURL(file)` tracks marked `isLocalTemporary: true`, appends them to `localTracks`, selects & auto-plays the first added track after a `20 ms` tick, and shows an info toast.
  - **`handleRemoveLocalTrack(trackId)`:** Revokes the file's Blob URL from `objectUrlsRef` and removes it from `localTracks`.

---

### E. Next.js App Router & Styles

#### 14. `src/app/layout.tsx`
- **`metadata`:** Sets the browser `<title>` (`Holiday Party Deck`) and `<meta name="description">` automatically from `src/data/sounds.json`.
- **`viewport`:** Sets responsive mobile scaling (`initialScale: 1`, `maximumScale: 1`) and light/dark browser toolbar colors (`#fafafa` / `#09090b`).
- **`THEME_INIT_SCRIPT`:** Tiny inline script executed in `<head>` before first paint—reads `localStorage.getItem("soundboard:theme")` and removes `.dark` if `"light"` was saved, preventing any white flash when reloading in Dark Mode.
- **`RootLayout({ children })`:** Renders `<html lang="en" className="dark" suppressHydrationWarning>` and `<body className="min-h-dvh overflow-x-hidden">`.

#### 15. `src/app/page.tsx`
- **`HomePage()`:** Server Component that imports `src/data/sounds.json`, casts it as `EventConfig`, and renders `<SoundboardApp config={config} />`. Because it reads a static local JSON file with no API calls, Next.js pre-renders `/` as an ultra-fast static page.

#### 16. `src/app/globals.css`
- Loads Tailwind CSS v4 (`@import "tailwindcss";`) and enables class-based dark mode (`@custom-variant dark (&:where(.dark, .dark *));`).
- Sets the crisp Apple/iOS system font stack (`-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", system-ui, sans-serif`) and disables mobile tap highlight flicker.
- Defines custom `.ios-slider` range input styling (rounded track + white shadowed circular thumb for WebKit and Firefox).
- Defines CSS keyframe animations: `eqBounce1`, `eqBounce2`, `eqBounce3` (`.animate-eq-1/2/3` for equalizer bars) and `toastIn` (`.animate-toast-in` for toast pop-in).

---

### F. Root Configuration Files

| File | Purpose in Plain English |
| :--- | :--- |
| `package.json` | Defines project name (`event-soundboard`), npm commands (`dev`, `build`, `start`, `lint`), runtime dependencies (`next`, `react`, `react-dom`, `lucide-react`), and dev dependencies (`typescript`, `tailwindcss`, `@tailwindcss/postcss`, `eslint`, `eslint-config-next`, type packages). |
| `package-lock.json` | Records exact sub-versions of all 327 installed npm packages so local builds and Vercel cloud builds match 100%. |
| `next.config.ts` | Enables `reactStrictMode: true` to catch accidental React side-effect bugs during development. |
| `tsconfig.json` | Configures strict TypeScript checking (`"strict": true`), JSON module imports (`"resolveJsonModule": true`), and maps `@/*` imports to `./src/*`. |
| `eslint.config.mjs` | Uses ESLint 9 flat config with `FlatCompat` to apply Next.js Core Web Vitals and TypeScript lint rules. |
| `postcss.config.mjs` | Registers `@tailwindcss/postcss` so Tailwind CSS v4 compiles utility classes automatically. |
| `.gitignore` | Keeps dependencies, build output, OS junk, and secrets out of Git. |

---

## 6. Complete Field Reference for `src/data/sounds.json`

### Top-Level Fields (`EventConfig`)

| Field | Required? | Type | Default / Behavior | Example |
| :--- | :--- | :--- | :--- | :--- |
| `eventTitle` | Yes | `string` | Shown in top header & browser tab title | `"Holiday Party Deck"` |
| `eventSubtitle` | No | `string` | Shown under title on `sm+` screens & meta description | `"Christmas Soundboard & Intermission Player"` |
| `categories` | No | `string[]` | Controls exact display order of category filter pills (after `"All"`). Any extra category used by a pad is appended automatically. | `["Reactions / SFX", "Christmas", "Games", "General"]` |
| `sfxPads` | Yes | `SoundPadItem[]` | List of soundboard buttons in grid order | `[ ... ]` |
| `intermissionTracks` | Yes | `IntermissionTrack[]` | List of intermission tracks in playlist order (defaults to `.mp3` audio) | `[ ... ]` |
| `spotifyPlaylists` | No | `SpotifyPlaylistLink[]` | Optional quick-launch Spotify pills shown inside the player **only when non-empty** (`[]` by default). Each item has `{ id, title, subtitle?, url }`. External tabs play outside in-app `Auto-Duck` / `Stop All`. | `[{ "id": "xmas", "title": "Christmas Chill", "subtitle": "Spotify", "url": "https://open.spotify.com/playlist/..." }]` |

### Sound Pad Fields (`sfxPads[]` — `SoundPadItem`)

| Field | Required? | Type | Allowed Values / Default | Example |
| :--- | :--- | :--- | :--- | :--- |
| `id` | Yes | `string` | Unique slug (no spaces) | `"airhorn"` |
| `title` | Yes | `string` | Bold label shown on the pad | `"Airhorn"` |
| `subtitle` | No | `string` | Short helper line under the title | `"Hype blast"` |
| `category` | Yes | `string` | Matches a filter pill (creates one if new) | `"Reactions / SFX"` |
| `src` | Yes | `string` | Local `/audio/...` path inside `public/` OR direct `https://...` URL | `"/audio/airhorn.mp3"` |
| `hotkey` | No | `string` | Single desktop keyboard key (case-insensitive, e.g. `"1"`–`"9"`, `"Q"`–`"P"`) | `"6"` |
| `accentColor` | No | `AccentColor` | One of: `rose`, `amber`, `emerald`, `sky` *(default)*, `violet`, `red`, `indigo`, `teal`, `orange`, `pink` | `"red"` |
| `icon` | No | `string` | One of the 19 supported icons below (defaults to `"Volume2"`) | `"Megaphone"` |
| `defaultVolume` | No | `number` | `0.0` to `1.0` (defaults to `1.0`). Multiplied by master SFX Volume slider. | `0.65` |
| `fallbackPreset` | No | `FallbackSynthPreset` | Used only when the file is missing & Placeholder Synth is ON. One of: `chime` *(default)*, `laugh`, `trombone`, `drumroll`, `rimshot`, `applause`, `airhorn`, `buzzer`, `cheer`, `bells`, `ding` | `"airhorn"` |
| `fallbackDurationSec` | No | `number` | `0.8` to `4.0` seconds (defaults to `1.8`). Duration of demo synth preview. | `1.8` |

**All 19 Supported `icon` Names (from `src/components/PadIcon.tsx`):**
`Bell` · `CheckCircle2` · `Clapperboard` · `Drum` · `Flame` · `Frown` · `Gift` · `Laugh` · `Megaphone` · `Music` · `PartyPopper` · `Snowflake` · `Sparkles` · `Star` · `Timer` · `Trophy` · `Volume2` *(default fallback)* · `XCircle` · `Zap`

### Intermission Track Fields (`intermissionTracks[]` — `IntermissionTrack`)

| Field | Required? | Type | Allowed Values / Default | Example |
| :--- | :--- | :--- | :--- | :--- |
| `id` | Yes | `string` | Unique slug | `"christmas-lofi"` |
| `title` | Yes | `string` | Track name shown in stage, playlist, and bottom dock | `"Christmas Aesthetic Lo-Fi"` |
| `artist` | No | `string` | Subtitle / creator shown in audio stage and TV Mode header | `"Holiday Chill Beats"` |
| `category` | No | `string` | Optional organizational tag | `"Christmas"` |
| `type` | Yes | `"audio" \| "video"` | `"audio"` renders ambient artwork stage; `"video"` renders full video player | `"audio"` |
| `src` | Yes | `string` | Local `/audio/...` or `/video/...` path inside `public/`, OR direct `https://...` stream URL | `"/audio/christmas-aesthetic-lofi.mp3"` |
| `defaultVolume` | No | `number` | `0.0` to `1.0` (defaults to `1.0`). Multiplied by master Player Volume slider. | `0.85` |
| `durationHintSec` | No | `number` | Estimated length in seconds shown before the media file loads metadata | `195` |
| `cues` | Yes | `TimestampCue[]` | Array of clickable timestamp chips (use `[]` if none) | `[{ "label": "Chorus", "time": 42 }]` |

### Timestamp Cue Fields (`cues[]` — `TimestampCue`)

| Field | Required? | Type | Meaning | Example |
| :--- | :--- | :--- | :--- | :--- |
| `label` | Yes | `string` | Name displayed on the clickable chip | `"Beat Drop"` |
| `time` | Yes | `number` | Exact jump point in **total seconds** (e.g., `1:15` = `1 × 60 + 15` = `75`) | `75` |

---

## 7. Step-by-Step Beginner Tutorials

### Tutorial 1: Run the Project Locally & Verify Builds
Make sure you have [Node.js](https://nodejs.org/) (v18+ recommended) installed, then open a terminal inside the project folder:

```bash
# 1. Install all required packages (only needed once, or after package.json changes)
npm install

# 2. Start the live development server
npm run dev
```

Open **http://localhost:3000** in your browser. Any edits you save to `src/data/sounds.json` refresh automatically.

Before pushing changes to GitHub, run these three verification checks:

```bash
# Check for TypeScript errors
npx tsc --noEmit

# Check code formatting/quality rules
npm run lint

# Confirm the production Vercel build succeeds
npm run build
```

---

### Tutorial 2: All 9 SFX & 3 Intermission `.mp3` Files (No `.mp4` Required)
Vercel runs on Linux, which is **case-sensitive** (`Airhorn.mp3` will fail if `sounds.json` expects `airhorn.mp3`). All 9 core SFX pads and 3 intermission tracks use lightweight **`.mp3`** files inside `public/audio/` — no `.mp4` video files are required (`public/video/` is kept purely optional in case you ever choose to add or drop a video backdrop later):

| # | Pad / Track Name | Exact Folder & Filename | Type |
| :-: | :--- | :--- | :--- |
| 1 | Laugh Track (`1`) | `public/audio/laugh-track.mp3` | SFX Audio |
| 2 | Fail Trombone (`2`) | `public/audio/fail-trombone.mp3` | SFX Audio |
| 3 | Drumroll (`3`) | `public/audio/drumroll.mp3` | SFX Audio |
| 4 | Ba-Dum-Tss (`4`) | `public/audio/ba-dum-tss.mp3` | SFX Audio |
| 5 | Applause (`5`) | `public/audio/applause.mp3` | SFX Audio |
| 6 | Airhorn (`6`) | `public/audio/airhorn.mp3` | SFX Audio |
| 7 | Wrong Answer Buzzer (`7`) | `public/audio/wrong-answer-buzzer.mp3` | SFX Audio |
| 8 | Cheer / Yay (`8`) | `public/audio/cheer-yay.mp3` | SFX Audio |
| 9 | Correct Ding (`9`) | `public/audio/correct-ding.mp3` | SFX Audio |
| 10 | Christmas Aesthetic Lo-Fi *(Main Christmas Soundtrack)* | `public/audio/christmas-aesthetic-lofi.mp3` | Intermission Audio |
| 11 | Cozy Fireplace & Carols | `public/audio/cozy-fireplace-carols.mp3` | Intermission Audio |
| 12 | Upbeat Holiday Jazz | `public/audio/upbeat-holiday-jazz.mp3` | Intermission Audio |

> **Tip:** Refresh the page after dropping new `.mp3` files so the browser clears its missing-file cache and plays your real audio immediately. Also, if you want quick-jump Spotify buttons beneath the playlist, paste playlist objects into `"spotifyPlaylists"` in `src/data/sounds.json`.

---

### Tutorial 3: Add, Edit, Rearrange, or Remove an SFX Sound Pad
1. Drop your audio file into `public/audio/` (for example, `public/audio/jeopardy-think.mp3`).
2. Open `src/data/sounds.json` and add a new object inside the `"sfxPads": [ ... ]` list (remember the comma after the previous `}`):

```json
{
  "id": "jeopardy-think",
  "title": "Thinking Music",
  "subtitle": "30-sec trivia timer",
  "category": "Games",
  "src": "/audio/jeopardy-think.mp3",
  "hotkey": "R",
  "accentColor": "sky",
  "icon": "Timer",
  "defaultVolume": 0.8,
  "fallbackPreset": "chime",
  "fallbackDurationSec": 2.0
}
```

- **To edit:** Change any value (`title`, `hotkey`, `defaultVolume`, `accentColor`, etc.) and save.
- **To rearrange:** Cut and paste the `{ ... }` block higher or lower inside `sfxPads`.
- **To remove:** Delete the entire `{ ... }` block (and make sure there is no trailing comma after the last item in the array).

---

### Tutorial 4: Add an Intermission Track with Custom Timestamp Cues
1. Put your file in `public/audio/` or `public/video/` (or have a direct `https://...` URL ready).
2. Convert every timestamp you want into **total seconds** using `minutes × 60 + seconds`:
   - `0:00` → `0`
   - `0:42` → `42`
   - `1:15` → `(1 × 60) + 15` = **`75`**
   - `2:30` → `(2 × 60) + 30` = **`150`**
   - `4:05` → `(4 × 60) + 5` = **`245`**
3. Add a new object inside `"intermissionTracks": [ ... ]` in `src/data/sounds.json`:

```json
{
  "id": "upbeat-pop-break",
  "title": "Upbeat Party Break",
  "artist": "DJ Intermission Mix",
  "category": "General",
  "type": "audio",
  "src": "/audio/upbeat-party-break.mp3",
  "defaultVolume": 0.8,
  "durationHintSec": 245,
  "cues": [
    { "label": "Intro", "time": 0 },
    { "label": "First Chorus", "time": 45 },
    { "label": "Dance Drop", "time": 75 },
    { "label": "Chill Wind-Down", "time": 200 }
  ]
}
```

---

### Tutorial 5: Reuse the App for Another Event (Zero Code Edits)
Want to turn your Christmas soundboard into a **Birthday Party** or **Trivia Night** deck next month?

1. Open `src/data/sounds.json`.
2. Update `eventTitle` and `eventSubtitle`:
   ```json
   "eventTitle": "Trivia Night Live",
   "eventSubtitle": "Game Show Soundboard & Break Music",
   ```
3. Update `categories` (for example, remove `"Christmas"` and add `"Bonus Round"`):
   ```json
   "categories": ["Reactions / SFX", "Games", "Bonus Round", "General"],
   ```
4. Swap or remove seasonal entries in `sfxPads` and `intermissionTracks`.
5. Save, commit, and push—the entire site rebrands automatically (including the browser tab title!).

---

### Tutorial 6: Host Large Intermission `.mp4` Videos Externally
- **GitHub limits:** GitHub warns on any file larger than **50 MB** and **hard-blocks** any push containing a file larger than **100 MB**.
- **Vercel bandwidth:** Serving huge 1080p `.mp4` loops directly from Vercel eats through free hobby bandwidth quickly.
- **Best practice:**
  - Keep short `.mp3` SFX clips (50 KB–500 KB) inside `public/audio/` for instant CDN loading.
  - Upload large `.mp4` intermission videos to **Cloudflare R2**, **AWS S3**, **Backblaze B2**, or any direct-file host that gives you a direct `https://.../video.mp4` link (not a YouTube/Google Drive HTML viewer page).
  - Paste that URL directly into `"src"` in `src/data/sounds.json`:
    ```json
    "src": "https://cdn.example.com/videos/cozy-fireplace-1080p.mp4"
    ```

---

### Tutorial 7: Play Temporary Local Files Mid-Party (No Redeploy Needed)
Need to play an unplanned song or video that a guest handed you on a USB stick right in the middle of the party?

1. Drag and drop the `.mp3`, `.wav`, `.m4a`, `.mp4`, or `.webm` file directly onto the **Intermission Player** card—or click **`+ Add Local File`** in the player header.
2. The track appears in the playlist with an amber **`Local · Temp`** badge and starts playing immediately.
3. All player controls (`-10s`, `+10s`, scrub bar, `TV Mode`, `Auto-Duck`, `Fade 1.5s`, `Stop All`) work identically on temporary files.
4. Click the **trash icon** next to the track in the playlist to remove it—or refresh the page (temporary browser memory automatically clears on reload).

---

### Tutorial 8: Party-Day Pre-Flight Checklist
Run this 2-minute check 15 minutes before guests arrive:

1. **Test every pad:** Click through your pads once to verify all real `.mp3` files play cleanly with no warning toasts.
2. **Turn off Placeholder Synth:** Open **`Mixer`** and toggle **`Placeholder Synth`** **OFF** so a missing file can never accidentally play a demo beep in front of the crowd.
3. **Check Channel Mode:** Confirm **`Overlay + Auto-Duck`** (or **`Strict Cut`**) is selected to match your preference, and balance **SFX Volume** vs. **Player Volume** on your venue speakers.
4. **Verify keyboard focus:** Click outside **`Search SFX...`** and tap `Space` (Intermission Play/Pause) and `Esc` (Stop All).
5. **Laptop HDMI / TV setup:** Start your intermission video, click **`TV Mode`**, then click **`Fullscreen`** so the TV displays clean edge-to-edge visuals while the HUD auto-hides after 3.2 seconds.
6. **Phone control setup:** Open your live `https://...vercel.app` URL on your phone, tap **`Keep Awake`** (turns green `Awake`), and on Android Chrome tap **⋮ → Add to Home screen** for an app-like full-screen launcher.

---

### Tutorial 9: Save & Deploy Updates to GitHub + Automatic Vercel Redeploy
Every time you add audio files or edit `src/data/sounds.json`, push your changes to GitHub—Vercel automatically detects the push and redeploys your live site in ~30–60 seconds:

```bash
# 1. See which files changed
git status

# 2. Stage all changes (new audio files + sounds.json edits)
git add .

# 3. Create a descriptive commit
git commit -m "Add real party audio files and update cues"

# 4. Push to GitHub (triggers automatic Vercel deployment)
git push origin main
```

---

## 8. Troubleshooting Guide (Common Beginner Issues & Fixes)

| Problem | Why It Happens | How to Fix It |
| :--- | :--- | :--- |
| **Pad plays a short musical beep + amber toast instead of my MP3** | The file isn't in `public/audio/`, the filename has a typo, or the capitalization doesn't match (Windows ignores `Airhorn.mp3` vs `airhorn.mp3`, but Vercel's Linux server treats them as different files!). | Check the exact path shown in the toast notification, rename your file to match `src` in `src/data/sounds.json` **character-for-character (including lowercase)**, and refresh the page. |
| **No sound on the first tap on iPhone / Android** | Mobile browsers block audio until a direct user tap unlocks Web Audio, or the phone's physical Silent/Ringer switch (iPhone) is on. | Flip off the iPhone physical silent switch, raise media volume, and tap any pad once to unlock audio. |
| **`Keep Awake` button is grayed out or won't stay active over local Wi-Fi** | The browser Screen Wake Lock API requires a secure **`https://`** context (or `localhost`). Accessing `http://192.168.x.x:3000` over local Wi-Fi is unencrypted HTTP, so browsers disable Wake Lock. | Use your deployed **`https://...vercel.app`** URL on phones and tablets—Wake Lock works automatically over HTTPS. |
| **Dragged-in local songs disappear when I refresh the page** | On-the-fly files use temporary browser memory (`URL.createObjectURL`) so they never require uploading or redeploying. | This is expected behavior. To keep a song permanently, put it in `public/audio/` (or host it online), add it to `src/data/sounds.json`, and push to GitHub. |
| **Keyboard shortcuts (`1–9`, `Space`, `Esc`) don't trigger** | Your typing cursor is still focused inside the **`Search SFX...`** box, or the pad is currently hidden by a category filter. | Click anywhere outside the search box (or clear the search/select **`All`**), then press the shortcut again. |
| **GitHub rejects `git push` with "exceeds GitHub's file size limit of 100.00 MB"** | A large `.mp4` video was committed to Git. | Remove the oversized video from `public/video/`, host it externally (see [Tutorial 6](#tutorial-6-host-large-intermission-mp4-videos-externally)), paste its `https://` URL into `sounds.json`, and push again. |
| **Pushing to GitHub doesn't trigger a Vercel redeploy** | Either the Git author email (`git config user.email`) isn't verified on your GitHub account, or Vercel's GitHub App doesn't have access to the repo. | Confirm your Git commit email is added & verified in GitHub Settings → Emails, and check Vercel Dashboard → Project → Settings → Git to confirm `lebbeusryansantos/event-soundboard` is connected. |
| **Video plays audio only (black screen) or fails to load** | The `.mp4` uses an unsupported video codec (like HEVC/H.265 on desktop Chrome or AVI/MKV containers). | Re-export or convert the video to standard **H.264 (AVC) `.mp4`** with **AAC audio** (or `.webm`), and standard **`.mp3`** for audio files. |

---

## 9. Beginner Glossary

| Term | Plain-English Meaning |
| :--- | :--- |
| **Auto-Ducking** | Automatically lowering background music volume (here to 25%) whenever a foreground sound effect plays, then smoothly raising it back up when the effect ends. |
| **Component** | A reusable piece of the user interface (like a single `SoundPad` button or the `BottomDock` bar) written in React. |
| **Deployment** | Publishing your code from your laptop to a live web address (like `https://your-app.vercel.app`) that anyone can open on a phone or computer. |
| **Hook** | A special React function starting with `use` (like `useAudioEngine` or `useWakeLock`) that packages reusable interactive logic and state. |
| **Hotkey** | A single keyboard key (like `1` or `Q`) bound to trigger a button instantly without clicking the mouse. |
| **JSON** | *JavaScript Object Notation* — a simple, structured plain-text format using `{}` and `[]` used by `src/data/sounds.json` to store your event's pads and tracks. |
| **`localStorage`** | Small built-in browser memory that remembers your settings (theme, volumes, channel mode, placeholder synth) even after you close or refresh the tab. |
| **MIME Type / Object URL** | A MIME type (like `audio/mpeg` or `video/mp4`) tells the browser what kind of file something is; an Object URL (`blob:...`) is a temporary local link created by `URL.createObjectURL()` so the browser can play a file from your device without uploading it to any server. |
| **Preloading** | Asking the browser to download short sound clips ahead of time so there is virtually zero delay when you tap a pad. |
| **Props** | Inputs passed from a parent component down to a child component (like passing `title="Airhorn"` into `SoundPad`). |
| **Ref (`useRef`)** | A React container whose `.current` value can hold a DOM element (like `<video>`) or a live number (like current duck volume) without forcing the whole screen to re-render 60 times a second. |
| **State (`useState`)** | Live data inside React (like `isPlaying` or `searchQuery`) that automatically updates what you see on screen whenever it changes. |
| **Static Build** | Pre-building the website's HTML, CSS, and JavaScript ahead of time so it loads instantaneously with no backend server required. |
| **Wake Lock** | A browser permission that prevents your phone or laptop screen from going dark or locking during an event (requires `https://`). |
| **Web Audio API** | A built-in browser sound engine capable of synthesizing tones and controlling precise audio timing—used here for the gentle missing-file placeholder synth. |
