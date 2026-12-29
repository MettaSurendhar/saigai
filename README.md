<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/logo-dark.png">
    <img src="docs/images/logo-light.png" alt="Saigai" width="320">
  </picture>
</p>

<p align="center"><strong>You sign. They hear.</strong><br>
A live spoken voice for Deaf presenters, built on Sign-Speak's IRIS 5.</p>

<p align="center">
  <a href="https://saigai.onrender.com"><strong>Open the app</strong></a> &nbsp;|&nbsp;
  <a href="https://youtu.be/7lyxBkmuw-o"><strong>Watch the video</strong></a> &nbsp;|&nbsp;
  <a href="https://saigai.onrender.com/demo">72-second walkthrough</a> &nbsp;|&nbsp;
  <a href="https://saigai.onrender.com/about">How to test it</a> &nbsp;|&nbsp;
  <a href="docs/03-sign-speak-api.md">Sign-Speak integration</a>
</p>

[![Watch the 3-minute demo video on YouTube](docs/images/demo-video.webp)](https://youtu.be/7lyxBkmuw-o)

*Saigai (சைகை) is Tamil for "sign" or "gesture". The logo is the syllable சை drawn as a closed fist,
the ASL handshape for S.*

Built for the IRIS 5 Hackathon (Build with Sign-Speak), December 2026.

## The problem

When a Deaf person gives a talk, someone else usually voices it. The presenter cannot hear what is
said in their name, names and technical terms often come out wrong, and interpreters are hard to book.

Saigai lets the presenter sign naturally, **see every line before the room hears it**, stop or drop a
line at any moment, and read audience questions as live captions.

## What it does

![The presenter's live screen: the presenter signs to the camera, and the next line waits with a Drop button before it is spoken](docs/images/live.webp)

| | |
|---|---|
| **Rehearse** | Add slides (PDF) and key terms, sign a take, and correct what IRIS heard. Each correction becomes a rule ("cafka" → "Kafka") that live mode uses. |
| **Go live** | ASL becomes spoken English for the room. The presenter sees what is being said, what is next and which words were fixed. |
| **Stay in control** | A short delay before each line, **Drop** for a single line, and **Hold voice** (`H`), which silences every device at once. |
| **Reach the room** | Through the venue's speakers with a caption screen, or on each person's own phone by QR code. |
| **Take questions** | Someone raises a hand on their phone and speaks. The question appears as text on the presenter's screen. |

<table>
  <tr>
    <td width="70%"><img src="docs/images/question.webp" alt="A spoken audience question appears as text on the presenter's screen"></td>
    <td width="30%" rowspan="2"><img src="docs/images/audience.webp" alt="The audience page on a phone, with large captions and a Raise hand button"></td>
  </tr>
  <tr>
    <td><img src="docs/images/rehearse.webp" alt="Rehearse: what IRIS heard, what live mode will say, and the presenter's correction"></td>
  </tr>
</table>

## How Sign-Speak is used

```mermaid
flowchart TB
  cam["Presenter's camera"] -- WebRTC --> iris["Sign-Speak IRIS 5"]
  iris -- "phrases" --> pres["Presenter's browser"]
  pres -- "each final phrase, once" --> fix["Context fixer"]
  fix --> queue["Voice queue: delay, drop, hold"]
  queue --> tts["Sign-Speak text to speech"]
  tts --> room["Room speakers and phones: voice and captions"]
  mic["Audience microphone"] -- WebRTC --> asr["Sign-Speak speech recognition"]
  asr -- "question text" --> pres
```

| Sign-Speak API | What Saigai does with it | Code |
|---|---|---|
| `POST /realtime/client_secrets` | The server creates a one-call secret, so the API key never reaches a browser | [realtimeSecrets.ts](apps/server/src/signspeak/realtimeSecrets.ts) |
| `POST /realtime/calls` with `iris.5.glance` | Live ASL to English over WebRTC, with `iris.5.glimpse` for fast interim text, continuous recognition and sign activity detection | [signspeakRealtime.ts](apps/web/src/lib/signspeakRealtime.ts), [segmentTracker.ts](apps/web/src/lib/realtime/segmentTracker.ts) |
| `POST /realtime/calls` with `asr.1` | Captions audience questions, with the talk's terms as a hint | [useAsk.ts](apps/web/src/lib/ask/useAsk.ts) |
| `POST /audio/speech` | The presenter's voice | [tts.ts](apps/server/src/signspeak/tts.ts) |
| `POST /feedback` | Sends rehearsal corrections back to Sign-Speak | [feedback.ts](apps/server/src/signspeak/feedback.ts) |
| `GET /usage` | Usage meter, and a guard that keeps minutes in reserve | [usage.ts](apps/server/src/signspeak/usage.ts) |

If the preview features are refused, Saigai falls back to pause-based recognition, then to manual
start and stop. Settings, timings and lessons from real sessions are in
[docs/03-sign-speak-api.md](docs/03-sign-speak-api.md).

Between IRIS and the voice, the **context fixer** corrects names and terms using the rehearsal rules
and the slides. An optional AI step (Groq) may only fix spelling, casing, punctuation and word order;
a result that adds numbers or too many new words is thrown away. Every change is marked on the
presenter's screen.

## Try it

No sign-in, and nothing to install.

1. Open [saigai.onrender.com](https://saigai.onrender.com). You get your own copy of "Demo talk".
2. Choose **Go live**, then **Personal devices**.
3. Scan the QR code with a phone, or open the link in a second tab, and press **Join and turn on sound**.
4. Press **Start presenting** and sign to the camera. If you do not sign, type a line and press **Speak**.
5. Press `H` to hold the voice, and again to resume.
6. On the phone, press **Raise hand to ask** and ask a question.

To protect the API minutes, each device gets five live sessions of three minutes a day.

## Run it locally

Needs Node 20.19 or newer. Mock mode replays saved recognition events, so no API key or minutes are needed.

```bash
npm install
cp .env.example .env
npm run dev          # http://localhost:5173
```

For the real API, set `MOCK_SIGN_SPEAK=false` and `SIGN_SPEAK_API_KEY` in `.env`.

| Command | What it does |
|---|---|
| `npm test` | 244 unit and integration tests |
| `npm run typecheck`, `npm run lint` | Static checks |
| `npm run build`, `npm start` | Production build, served by one Node server |

To try a phone on the same Wi-Fi, run `LAN=1 npm run dev` and open the app at the computer's network
address. Phones only allow the microphone over HTTPS, so type questions in this setup.

**Deploy:** [render.yaml](render.yaml) describes one free Render service. Set `ADMIN_PASSCODE`,
`SIGN_SPEAK_API_KEY` and `DATABASE_URL` (a Postgres database, such as Neon's free plan). Without
`DATABASE_URL`, talks are saved as files.

## Inside the code

```
apps/web          React, TypeScript, Vite, Tailwind
apps/server       Node, Express, Socket.IO: context fixer, voice queue, rooms, Sign-Speak client
packages/shared   Event and data types checked with zod, used by both
```

- [Product](docs/01-product-spec.md): who it is for and what each screen does
- [Architecture](docs/02-architecture.md): parts, data and events
- [Sign-Speak integration](docs/03-sign-speak-api.md): endpoints, settings and real test results
- [Live pipeline](docs/04-live-pipeline.md): from a signed phrase to a spoken line
- [Design and accessibility](docs/05-ui-spec.md)

## Accessibility and privacy

- Nothing on the presenter's screens depends on sound. Every state has text and an icon.
- Everything works by keyboard. Captions are announced to screen readers and can be resized.
- Light and dark themes, reduced motion, and layouts from small phones to laptops.
- Saigai does not store video, audio or live transcripts. Camera video goes only to Sign-Speak.
  When the AI step is on, the text of some lines, with the slide text, is sent to Groq.
- There are no accounts. Usage counts, including time in the app, are anonymous, and off when the browser sends Do Not Track.

## Known limits

- Recognition was tested with openly licensed ASL videos, not yet with a Deaf presenter in front of
  a live audience. That is the next step.
- Fluent signing without pauses arrives in chunks, roughly every ten seconds.
- One audience member can ask by voice at a time, because an account has two live sessions.

## Credits

- ASL footage: Tyler Hetu, "Deaf culture intro", [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), via Wikimedia Commons (trimmed)
- Demo video: music "Inspired" by Kevin MacLeod (incompetech.com), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); people by Open Peeps, CC0; hand photo by Kelly Sikkema, CC0; narration by Google Gemini text to speech
- Fingerspelling drawings: public domain, via Wikimedia Commons
- Typefaces: Lexend and Atkinson Hyperlegible Next, SIL Open Font License
