# Event Soundboard & Intermission Player

A clean, zero-backend **Event Soundboard & Intermission Music/Video Player** built with **Next.js (App Router), TypeScript, Tailwind CSS, and Lucide React**. Ready to deploy directly on **GitHub + Vercel** with no database, no backend API, and no environment variables.

## Features
- **Single-file configuration (`src/data/sounds.json`):** Swap sound effects, intermission audio/video tracks, categories, keyboard shortcuts, volumes, and timestamp cues for any event without touching component code.
- **Dual-channel audio engine:**
  - Single-channel SFX override (tapping a new pad stops the previous SFX; tapping the same pad restarts it from `0:00`).
  - `Overlay + Auto-Duck` (default) dips Intermission Player volume smoothly to 25% while SFX plays, then ramps back up.
  - `Strict Cut` cuts both SFX and Intermission Player so only the newly triggered pad plays.
  - Instant **Stop All** panic button (`Esc`) and smooth **Fade Out (1.5s)** for the Intermission Player.
  - Independent **SFX Volume** and **Player Volume** controls multiplied by per-item `defaultVolume`.
- **Intermission Music & Video Player:**
  - Plays `.mp3`, `.wav`, `.m4a`, `.mp4`, and `.webm` from `public/` or external direct URLs (`https://...`).
  - Interactive scrub bar, `-10s` / `+10s` skips, clickable named timestamp cues, `Loop`, `Loop Playlist`, and `Auto-Next`.
  - Clean **Fullscreen / TV Mode** for HDMI or TV casting.
  - **On-the-fly local file drop** (`+ Add Local File` or drag-and-drop) using temporary browser memory (`URL.createObjectURL`).
- **Event-proof UX:** Graceful missing-file toast + optional Web Audio placeholder synth for instant testing, desktop keyboard shortcuts (`1–9`, `Q–P`, `Space`, `Esc`), Screen Wake Lock toggle, Android haptic feedback, and Light/Dark mode.

---

## 1. Where to Add Your Audio & Video Files

Place local media files inside the `public/` folder so Next.js serves them statically:

```text
public/
├── audio/
│   ├── laugh-track.mp3
│   ├── fail-trombone.mp3
│   ├── drumroll.mp3
│   ├── ba-dum-tss.mp3
│   ├── applause.mp3
│   ├── airhorn.mp3
│   ├── wrong-answer-buzzer.mp3
│   ├── cheer-yay.mp3
│   ├── correct-ding.mp3
│   ├── jingle-bells.mp3
│   ├── santa-ho-ho-ho.mp3
│   ├── snowflake-chime.mp3
│   └── christmas-aesthetic-lofi.mp3
└── video/
    ├── cozy-fireplace-carols.mp4
    └── party-intermission-visual.mp4
```

Files in `public/audio/example.mp3` are referenced in `src/data/sounds.json` as `"/audio/example.mp3"` (and `public/video/clip.mp4` as `"/video/clip.mp4"`).

> **Tip:** Before adding real media files, you can test all pads immediately — missing files show a non-blocking toast with the exact file path to add and play a subtle placeholder synth tone so progress fill, channel override, auto-ducking, and Stop All can be verified right away.

---

## 2. Customizing `src/data/sounds.json` for Future Events

Everything in the UI is driven by `src/data/sounds.json`. To reuse the app for a birthday, wedding, trivia night, or conference, simply edit `src/data/sounds.json`:

```json
{
  "eventTitle": "Trivia Night Live",
  "eventSubtitle": "Soundboard & Break Music",
  "categories": ["Reactions / SFX", "Games", "General"],
  "sfxPads": [
    {
      "id": "airhorn",
      "title": "Airhorn",
      "subtitle": "Hype blast",
      "category": "Reactions / SFX",
      "src": "/audio/airhorn.mp3",
      "hotkey": "1",
      "accentColor": "red",
      "icon": "Megaphone",
      "defaultVolume": 0.65
    }
  ],
  "intermissionTracks": [
    {
      "id": "break-lofi",
      "title": "Lounge Intermission",
      "artist": "Event Playlist",
      "type": "video",
      "src": "https://example.com/media/lounge-loop.mp4",
      "defaultVolume": 0.8,
      "cues": [
        { "label": "Warm Intro", "time": 0 },
        { "label": "Chorus", "time": 42 },
        { "label": "Beat Drop", "time": 75 },
        { "label": "Calm Outro", "time": 150 }
      ]
    }
  ]
}
```

- **`src`**: Use a local path (`/audio/...`, `/video/...`) or any direct stream URL (`https://...`).
- **`defaultVolume`**: Optional `0.0`–`1.0` gain multiplier to tame loud meme SFX relative to softer music.
- **`accentColor`**: `rose`, `amber`, `emerald`, `sky`, `violet`, `red`, `indigo`, `teal`, `orange`, or `pink`.
- **`icon`**: Any supported Lucide icon name (`Laugh`, `Frown`, `Drum`, `Sparkles`, `Clapperboard`, `Megaphone`, `XCircle`, `PartyPopper`, `CheckCircle2`, `Bell`, `Gift`, `Snowflake`, `Music`, `Flame`, `Star`, `Timer`, `Trophy`, `Zap`, `Volume2`).
- **`cues`**: Array of `{ "label": string, "time": number }` (in seconds) rendered as clickable chips below the scrub bar.

---

## 3. Practical Note on GitHub & Vercel File Size Limits

- **Keep SFX files lightweight:** Short `.mp3` sound effects (50 KB–500 KB each) work great directly inside `public/audio/` and load almost instantaneously from Vercel's CDN.
- **Host large intermission videos externally:** GitHub enforces a **100 MB per-file limit** (and warns above 50 MB), and keeping large `.mp4` files out of Git makes deployments fast and clean. For long intermission videos or 1080p fireplace loops, upload them to Cloudflare R2, AWS S3, Backblaze B2, or another direct-link host and paste the direct `https://...mp4` URL into `src/data/sounds.json` — or simply drag and drop the `.mp4` from your laptop into the Intermission Player right before the party!

---

## 4. Local Development & GitHub + Vercel Deployment

### Run locally
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### Deploy to GitHub + Vercel
1. Initialize Git and push to a new GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial event soundboard"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. Go to [vercel.com/new](https://vercel.com/new), import your GitHub repository, keep the default **Next.js** build settings (no environment variables required), and click **Deploy**.
3. Every future edit to `src/data/sounds.json` or `public/audio/` pushed to `main` automatically redeploys in seconds.
