# DrumHero

A rhythm game for real electronic drum kits that runs in the browser. Connect
your kit over USB, hit the pads as the notes reach the timing line, and get
scored on accuracy.

**Status:** in development. The main game loop works; see
[current limitations](#current-limitations). The interface is in Spanish.

## Features

- **Real drum input** through the Web MIDI API, with no drivers or plugins to
  add in the browser.
- **Timing-based scoring** with combos, multipliers and a rating of up to five
  stars.
- **Three practice patterns**, from beginner to advanced.
- **Built-in metronome** scheduled on the audio clock.
- **Adjustable** latency offset, scroll speed and metronome volume.
- **Local progress:** settings and best scores stay in your browser. There is no
  account or server.

## Requirements

- Chrome or Edge on a desktop computer
- An electronic drum kit with USB MIDI. The note map is built for the
  **Roland TD-02KV**; other kits work if they send the same notes on channel 10.
- Node.js 22.12 or later, to run the project locally

## Getting started

```bash
git clone https://github.com/alejduin/drumheroweb.git
cd drumheroweb
npm install
npm run dev
```

1. Connect and turn on the drum kit.
2. Open [localhost:5173](http://localhost:5173) and allow MIDI access.
3. Select **Jugar** and choose a song.

If your hits register early or late, adjust the latency offset in **Ajustes**.

## Scoring

| Accuracy | Timing window | Points |
|---|---|---|
| Perfect | ±30 ms | 100 |
| Great | ±60 ms | 75 |
| Good | ±100 ms | 50 |
| Miss | Over 100 ms | 0 |

Points are multiplied by the current combo: ×2 from 10 consecutive hits, ×3 from
25 and ×4 from 50. A miss resets it.

## How it works

```mermaid
flowchart LR
    Kit[Drum kit] -->|USB MIDI| Midi[MidiManager]
    Song[Song JSON] --> Parser[SongParser]
    Midi --> Engine[GameEngine]
    Parser --> Engine
    Engine --> Score[Scoring and Zustand store]
    Engine --> Canvas[Canvas renderer]
    Score --> Canvas
    Score --> UI[React screens]
```

- **Rendering is separate from React.** The game draws on a 2D canvas inside a
  `requestAnimationFrame` loop, so React does not re-render on every frame.
- **Timing uses high-resolution timestamps.** Each hit carries its MIDI event
  time and is compared with the expected time of the closest matching note.
- **Core logic is testable without a browser.** Hit evaluation, song parsing and
  MIDI message parsing are pure functions.

**Stack:** React 19, TypeScript, Vite, Zustand, Tailwind CSS, Web MIDI API, Web
Audio API and Vitest.

## Project structure

```text
public/songs/   Song patterns in JSON
src/
├── engine/     Game clock, hit evaluation, song parser and metronome
├── midi/       MIDI connection and note map
├── renderer/   Canvas, notes, HUD and effects
├── scoring/    Score and combo
├── songs/      Song catalog and loader
├── store/      Game state, settings and progress
└── ui/         Screens and components
tests/          Unit tests for the engine and MIDI modules
```

## Adding a song

1. Create `public/songs/<id>.json`:

   ```json
   {
     "id": "my-song-004",
     "title": "My Song",
     "artist": "DrumHero",
     "difficulty": "beginner",
     "bpm": 90,
     "timeSignature": [4, 4],
     "measures": [
       {
         "number": 1,
         "notes": [
           { "beat": 1, "subdivision": 0, "instrument": "kick", "midi": 36 },
           { "beat": 2, "subdivision": 0.5, "instrument": "snare", "midi": 38 }
         ]
       }
     ]
   }
   ```

   `subdivision` is the position within the beat: `0` is on the beat, `0.5` an
   eighth note later, and `0.25` or `0.75` a sixteenth-note position.

2. Add its details to `SONG_LIBRARY` in
   [`src/songs/songLibrary.ts`](src/songs/songLibrary.ts).

Instrument names and MIDI notes are listed in
[`src/midi/midiMap.ts`](src/midi/midiMap.ts).

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server. |
| `npm run build` | Check types and create the production build. |
| `npm run preview` | Serve the production build locally. |
| `npm run lint` | Run ESLint with no warnings allowed. |
| `npm run test:run` | Run the unit tests once. |
| `npm run test:coverage` | Run the tests with a coverage report. |

Web MIDI only works on `localhost` or over HTTPS, so any deployment needs a
secure connection.

## Current limitations

- Resuming a paused song skips ahead by the time spent paused.
- There is no calibration screen yet, so the note map can only be changed in
  code.
- The first MIDI device found is used. Connect the kit before opening the page,
  or reload after connecting it.
- The sample volume setting has no effect yet: the game does not play drum
  sounds.

Planned features, such as a practice mode, a song editor and YouTube sync, are
described in [REQUIREMENTS.md](REQUIREMENTS.md) (in Spanish). The technical plan
is in [PLAN.md](PLAN.md).

## License

No license has been granted. The code is public for reference, and all rights are
reserved.
