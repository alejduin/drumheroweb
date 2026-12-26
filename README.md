# DrumHero

**Play your own songs on a real electronic drum kit, in the browser.**

Upload a song and an AI pipeline isolates the drums, transcribes them and builds a
playable score. Connect a kit over USB, follow the notation and get feedback on
every hit.

Chrome or Edge on desktop · Interface in Spanish

![Drum notation scrolling past the timing line, with score, sections and practice settings](docs/images/game.webp)

*A built-in song played with simulated MIDI input.*

**Status:** beta. The game, editor and practice tools are built. Testing of the
newest practice features on a physical kit is still in progress.

## Features

- **Song import:** turns an MP3, WAV or M4A file into a drum score, with three
  difficulty levels.
- **Two views:** standard drum notation or one lane per drum.
- **Timing feedback** for each hit, showing whether you play early or late.
- **Practice tools:** loops, slower tempo at the same pitch, a mode that waits for
  the right hit, and layers that add the kit piece by piece.
- **Focus on weak spots:** finds your least accurate measures and suggests them for
  practice.
- **Score editor:** corrects the AI's mistakes by hand or by recording on the kit.
- **Muted YouTube video** synchronized with the song.
- **Calibration** of latency and MIDI notes for each device.

![Results screen with accuracy by drum and by measure](docs/images/results.webp)

## How it works

```mermaid
flowchart TB
    Song[Song file] --> Cloud[(Supabase)]
    Cloud --> Worker[Python worker]
    subgraph Analysis
        Worker --> Demucs[Demucs: isolate drums]
        Demucs --> ADTOF[ADTOF: detect hits]
        ADTOF --> Beat[beat_this: find beats]
        Beat --> Chart[Quantized score]
    end
    Chart --> Cloud
    Cloud --> Engine[Game engine]
    Kit[Drum kit] -->|USB MIDI| Engine
    Engine --> Canvas[Canvas score and feedback]
```

| Decision | Why |
|---|---|
| The song's audio position is the only clock | Score, metronome, video and scoring cannot drift apart |
| Hits are judged by their MIDI timestamp | Accuracy does not depend on the frame rate |
| The score is drawn on a canvas, outside React | React does not re-render on every frame |
| Scores keep the real beat positions | Recorded songs rarely hold one exact tempo |
| Low-confidence notes are marked for review | Transcription is imperfect, so the player can correct it |
| Row-level security on every table | Each account can only reach its own songs and results |

**Stack:** React, TypeScript, Vite, Zustand, Tailwind CSS, Web Audio, Web MIDI,
Supabase, Python, FastAPI, PyTorch and Docker.

## Run it locally

Requires Node.js 22.12 or later.

```bash
git clone https://github.com/alejduin/drumheroweb.git
cd drumheroweb
npm install
npm run dev
```

Open [localhost:5173](http://localhost:5173) and allow MIDI access. Three practice
songs are included, so you can play without setting up the AI worker or Supabase.

To analyze your own songs, you also need Docker. See the
[worker guide](worker/README.md) (in Spanish).

| Command | Description |
|---|---|
| `npm run test:run` | Run the frontend tests |
| `npm run typecheck` | Check types |
| `npm run lint` | Run ESLint |
| `npm run build` | Create the production build |

## Compatible kits

DrumHero is built around the **Roland TD-02KV**. Other USB MIDI kits that use
channel 10 can be mapped from the calibration screen, but have not been tested.

## Current limitations

- Transcription makes mistakes, especially with toms and cymbals.
- In cloud mode, only accounts authorized by the owner can import songs.
- Analyzing a song requires the Python worker to be running. Until then, imported
  songs wait in a queue.
- Web MIDI needs Chrome or Edge, and either `localhost` or HTTPS.

## Documentation

The [requirements](REQUIREMENTS_V2.md) and [technical plan](PLAN_V2.md) are in
Spanish. `REQUIREMENTS.md` and `PLAN.md` describe the first prototype.

## License

No license has been granted. The code is public for reference, and all rights are
reserved. The ADTOF model weights, downloaded separately, are licensed
[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) for
non-commercial use only.

---

Built by [Jhony Alejandro Hernández Duin](https://github.com/alejduin), using Claude
Code as a development assistant.
