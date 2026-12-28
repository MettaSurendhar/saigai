# 02: Architecture

## Overview

```
 PRESENTER LAPTOP (browser)                 SAIGAI SERVER (Node)                   SIGN-SPEAK API
 ┌───────────────────────────┐   HTTPS     ┌───────────────────────────┐  HTTPS   ┌──────────────────┐
 │ Rehearse / Live pages     │────────────▶│ /api/realtime/secret      │─────────▶│ /realtime/       │
 │                           │◀────────────│  (mints s8k_cs_ secret)   │          │  client_secrets  │
 │ WebRTC camera ────────────┼─────────────┼───────────────────────────┼─────────▶│ /realtime/calls  │
 │ data channel events ◀─────┼─────────────┼───────────────────────────┼──────────│ (IRIS 5 live)    │
 │                           │  Socket.IO  │ Room hub (rooms, queues)  │          │                  │
 │ line.final ───────────────┼────────────▶│ Context fixer             │          │                  │
 │                           │             │ TTS: /audio/speech ───────┼─────────▶│ /audio/speech    │
 │ strip / questions ◀───────┼─────────────│ broadcast to room         │          │                  │
 └───────────────────────────┘             │ Talks: Postgres or files  │          │ /feedback        │
                                           └───────────┬───────────────┘          └──────────────────┘
 AUDIENCE PHONE (browser)                              │ Socket.IO
 ┌───────────────────────────┐                         │
 │ Audience page             │◀────────────────────────┘  voice audio (MP3) + captions + slide
 │ push-to-talk mic ─────────┼── WebRTC (asr modality) ─────────────────────────▶ Sign-Speak ASR
 │ asr transcript ───────────┼── Socket.IO ──▶ server ──▶ presenter questions panel
 └───────────────────────────┘
```

Key decisions:
- **Recognition runs browser → Sign-Speak directly over WebRTC** (lowest latency). The server only
  mints a one-call client secret. Transcript events arrive in the presenter's browser on the
  `sign-speak-events` data channel; the presenter browser forwards finalized lines to our server.
- **The server owns the pipeline after recognition:** context fixing, TTS, the voice queue and
  broadcasting, so every audience device gets the same audio and the hold control is authoritative.
- **Speech is generated once per line on the server.** Devices fetch it from a short-lived
  `/api/audio/:id` address.
- **Audience questions use Sign-Speak real-time ASR** (`modalities: ["asr"]`) from the asker's
  phone. Sign-Speak allows **2 live sessions per account by default** — presenter uses 1, so only
  ONE question can be live at a time. The server runs a raise-hand queue and grants the mic to one
  asker at a time. If the slot is busy or recognition fails, the browser's own speech recognition or
  typing is used.

## Repository layout

```
apps/server/src/
  signspeak/     Sign-Speak client: one-call secrets, text to speech, feedback, usage
  pipeline/      context fixer, learned rules, AI step and its guards, voice queue
  rooms/         rooms, hand-raise queue, room codes
  sockets/       Socket.IO events for presenters, audience and askers
  routes/        HTTP API
  store/ db/     talks in Postgres or in files
  analytics/     anonymous usage events and summaries
  limits/        daily limits for each device
  mock/          stand-ins for Sign-Speak in mock mode
apps/web/src/
  pages/         one file for each screen
  components/    grouped by screen (home, demo, rehearse, live, audience, usage) and ui/
  lib/           WebRTC client, segment tracker, audio player, live room, PDF reader
  mock/          saved recognition events that mock mode replays
packages/shared/src/
  events.ts      Socket.IO events (zod schemas and types)
  models.ts      talks, slides, rules, lines, questions
```

The packages are named `@signstage/*`, after the project's first working name.

## Data model (`packages/shared/src/models.ts`)

| Type | Main fields |
|---|---|
| `Presentation` | `title`, `slides` (image and text), `script`, `glossary`, `dictionary`, `voice`, `ownerId` |
| `DictionaryEntry` | `heard`, `meant`, `source` (rehearsal or manual), `hits`, `enabled` |
| `Line` | `id` (Sign-Speak segment or item id), `rawText` (what IRIS heard), `text` (what is spoken), `changes` with a reason, `status`, `delayMs` |
| `Question` | `askerName`, `text`, `final`, `answered` |

A line moves through `pending` → `speaking` → `spoken`, or becomes `held` or `dropped`. Live rooms are
kept in the server's memory; talks and usage events are saved.

## Socket.IO events (`packages/shared/src/events.ts`)

Every payload is checked with zod on receipt.

| From → to | Events |
|---|---|
| Presenter → server | `presenter:join`, `session:start`, `session:end`, `line:final`, `line:drop`, `voice:hold`, `delay:set`, `slide:set`, `room:mode`, `question:answered`, `question:hide`, `questions:pause`, `hand:grant`, `hand:revoke`, `room-question:delta`, `room-question:done` |
| Server → presenter | `line:update`, `question:update`, `room:stats`, `room:error` |
| Audience → server | `audience:join`, `hand:raise`, `hand:lower`, `question:delta`, `question:done` |
| Server → audience | `voice:play`, `voice:stop`, `caption`, `slide:changed`, `room:state`, `hand:granted`, `hand:position`, `hand:revoked` |

In room-speakers mode the presenter's device also receives `voice:play` and is the only one that plays
it; phones show captions.

## HTTP API

| Method and path | Purpose |
|---|---|
| `GET, POST /api/presentations` | List or create talks |
| `GET, PATCH, DELETE /api/presentations/:id` | Read, change or delete a talk |
| `PUT /api/presentations/:id/slides` | Save slides (images and text) |
| `GET /api/presentations/:id/glossary/suggestions` | Terms found on the slides |
| `POST /api/presentations/:id/dictionary`, `PATCH, DELETE …/dictionary/:entryId` | Edit rules |
| `POST /api/presentations/:id/dictionary/learn` | Learn from a corrected take, and send it to Sign-Speak |
| `POST /api/presentations/:id/fix` | What live mode would say for a line |
| `POST /api/voice/preview` | Hear the chosen voice |
| `POST /api/realtime/secret` | Create a one-call Sign-Speak secret |
| `GET /api/audio/:id` | A spoken line (MP3, short-lived) |
| `GET /api/usage`, `GET /api/health`, `GET /api/me` | Sign-Speak minutes, status, role |
| `POST /api/usage-events`, `GET /api/analytics/*` | Anonymous usage counts, and the admin's summary |

## Access and limits

- The browser creates a random device id and sends it with each request. A talk belongs to the device
  that created it, and each device gets its own copy of "Demo talk".
- A secret for a question needs a granted turn in that room. Secret requests are rate-limited.
- In real mode each device has a daily limit on live sessions, questions and voice previews, and there
  is a limit across all devices. The admin passcode has none.
- New sessions are refused when the account's remaining Sign-Speak minutes fall below a reserve.
- Sessions end after a time limit, after a minute with no signing, and when the page closes.

## Storage and deployment

One Node service serves the API, Socket.IO and the built web app over HTTPS, which the camera and
microphone need. With `DATABASE_URL` set, talks and usage events are rows in Postgres, so they survive
restarts on a host without a disk; the server creates its two tables on first start. Without it, they
are files in `DATA_DIR`. `render.yaml` describes the Render service.
