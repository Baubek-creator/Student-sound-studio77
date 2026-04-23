# 🎙️ Student Podcast Channel

A student podcast platform with a **React + TypeScript** frontend and a **Flask + SQLite** backend.

## Architecture

```
student-sound-studio/
├── src/                  # React frontend (Vite)
│   ├── lib/api.ts        # API client (replaces localStorage)
│   ├── components/
│   │   ├── Player.tsx    # Audio player with seek + timestamps
│   │   └── EpisodeCard.tsx
│   └── pages/
│       ├── Episodes.tsx  # Fetches from /api/episodes
│       └── Upload.tsx    # Posts multipart form to /api/episodes
└── server/
    ├── app.py            # Flask REST API
    ├── podcast.db        # SQLite database (auto-created)
    ├── uploads/          # Uploaded audio files (auto-created)
    └── requirements.txt
```

## Quick Start

### 1. Install backend dependencies
```bash
pip install flask flask-cors
```

### 2. Start the backend
```bash
python server/app.py
# → http://localhost:5000
```

### 3. Start the frontend (new terminal)
```bash
npm install
npm run dev
# → http://localhost:5173  (or :8080)
```

Or use the helper script:
```bash
./start.sh
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/episodes` | List all episodes |
| GET | `/api/episodes/:id` | Get single episode |
| POST | `/api/episodes` | Upload new episode (multipart) |
| DELETE | `/api/episodes/:id` | Delete episode |
| GET | `/api/audio/:id` | Stream audio file (supports Range) |
| GET | `/api/health` | Health check |

## Features

- 🎵 **Real audio streaming** — files saved to disk, streamed with HTTP Range support (seeking works)
- 🗄️ **SQLite database** — persistent storage, survives server restarts
- ⏩ **Clickable progress bar** — click anywhere to seek
- ⏱️ **Timestamps** — current time / total duration displayed
- 🔄 **One active player** — only one episode plays at a time
- 🌱 **Demo episode** seeded on first run
