# 03: Sign-Speak integration

Source: https://docs.sign-speak.com (index: https://docs.sign-speak.com/llms.txt), checked
in December 2026. Base URL: `https://api.sign-speak.com/v1`. The API allows CORS from any origin.

## Authentication

- Header: `Authorization: Bearer <key>` (preferred). `X-API-Key: <key>` also accepted.
- Key types:
  - `s8k_sk_…` secret key — **server only**. Ours lives in `SIGN_SPEAK_API_KEY`.
  - `s8k_pk_…` publishable key — browser-safe if given a per-key quota. **We do not use it.**
  - `s8k_cs_…` client secret — minted per real-time call by our server; browser uses it once.
- Keys are shown only once when created (in the portal https://client.sign-speak.com).

## Models

- Sign recognition: `iris.5.glimpse` (fastest), `iris.5.glance` (default for real time),
  `iris.5.view`, `iris.5.gaze` (most accurate on long recorded video). `GET /models` lists them.
- Continuous recognition and Sign Activity Detection need `iris.5.glance` or higher as the
  final model.
- Published median live latencies (company figures): final caption — glimpse 0.86 s, glance
  1.91 s, view 2.09 s, gaze 3.37 s. Continuous mode lock-in — glance 3.3 s, view 5.4 s, gaze 6.4 s.
- **Our defaults:** live final model `iris.5.glance`; interim model `iris.5.glimpse`
  (`slr.interim.model`) for fast on-screen deltas. Make both configurable via env.

## Real time (WebRTC) — used for rehearsal takes, live presenting and audience questions

### 1. Mint a client secret (server)

```http
POST /v1/realtime/client_secrets
Authorization: Bearer $SIGN_SPEAK_API_KEY
Content-Type: application/json
Sign-Speak-Beta: slr-continuous, sign-activity-detection   # only with the preview fields

{
  "session": {
    "modalities": ["slr"],
    "slr": {
      "model": "iris.5.glance",
      "interim": { "model": "iris.5.glimpse", "rate_hz": 2 },
      "fps": 15,
      "eagerness": "eager",
      "continuous": true,                                     // preview
      "sign_activity_detection": { "enabled": true, "autotrigger": true }   // preview
    }
  },
  "expires_after_seconds": 60,
  "metadata": { "app": "signstage", "room": "ABCD" }
}
```
Response contains `client_secret.value` (`s8k_cs_…`), `client_secret.expires_at`, and
`ice_servers`. The secret is valid for ONE call; `expires_after_seconds` 10–600, default 60
(waiting-room time does not count). **Session config is locked at minting** — `session.update`
returns `session_update_not_allowed`. `metadata` ≤ 2,048 bytes.

For audience questions mint with `"modalities": ["asr"]` and `"asr": { "model": "asr.1",
"hint": "<presentation title and glossary terms>" }`.

### 2. Create the call (browser)

```js
const pc = new RTCPeerConnection({ iceServers });               // from the secret response
const events = pc.createDataChannel("sign-speak-events");
events.onmessage = (e) => handleEvent(JSON.parse(e.data));

// The SDP offer MUST contain an audio section before the video section.
// Presenter: no mic needed → add an audio transceiver first, then the camera track.
pc.addTransceiver("audio", { direction: "sendonly" });
const media = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 } });
media.getVideoTracks().forEach((t) => pc.addTrack(t, media));

await pc.setLocalDescription(await pc.createOffer());
// Either trickle ICE (PATCH callUrl) or wait for ICE gathering to complete before POSTing.
const res = await fetch("https://api.sign-speak.com/v1/realtime/calls", {
  method: "POST",
  headers: { Authorization: `Bearer ${clientSecret}`, "Content-Type": "application/sdp" },
  body: pc.localDescription.sdp,
});
// 201 Created; Location header = call URL; body = SDP answer
const callUrl = new URL(res.headers.get("Location"), "https://api.sign-speak.com");
await pc.setRemoteDescription({ type: "answer", sdp: await res.text() });

const send = (ev) => events.send(JSON.stringify({ event_id: crypto.randomUUID(), ...ev }));
send({ type: "slr.start" });   // not needed when sign activity detection autotrigger is on
// …
send({ type: "slr.stop" });
await fetch(callUrl, { method: "DELETE", headers: { Authorization: `Bearer ${clientSecret}` } });
pc.close();
```

For audience questions: `getUserMedia({ audio: true })`, add the mic track (audio section
first). The call also gets an empty video
section: `pc.addTransceiver("video", { direction: "inactive" })` after the audio.

- Trickle ICE: `PATCH <callUrl>` with `Content-Type: application/trickle-ice-sdpfrag` → 204.
  ICE restarts are not supported (on failure: hang up and start a new call with a new secret).
- Hang up: `DELETE <callUrl>` with the client secret (or our server can end it with the secret
  key). **Closing the peer connection alone sends no `session.ended`** — always DELETE.

### 3. Data channel events (`sign-speak-events`, JSON)

Client events need `type` and an `event_id` unique within the session; server replies echo it as
`client_event_id`.

Session lifecycle (server → client):
- `session.created`
- `session.waiting` — `session.queue_position` (1 = next; null = unknown). Show "Connecting… you
  are #N in line".
- `session.admitted` — `session { id, object: "realtime.session", status: "active", created_at,
  expires_at, config }`. Admission takes a few seconds even with no queue.
- `session.ended` — `reason`: `hung_up` | `expired` | `waiting_timeout` | `quota_exceeded` |
  `worker_error`.
- `error` — has `fatal`; a fatal error ends the session.
- `usage.update` — `usage.input_seconds` (running total). Show it on the presenter screen.

Sign recognition:
- client → server: `slr.start` (optional `preroll_frames`), `slr.stop`
- server → client: `slr.started`, `slr.stopped`
- `slr.transcript.delta` — text so far while signing; shares `item_id` with the done event.
- `slr.transcript.done`:
  ```json
  { "type": "slr.transcript.done", "item_id": "item_…", "model": "iris.5.glance",
    "text": "Hi, how are you?",
    "segments": [{ "id": "seg_…", "start": 0.6, "end": 2.4, "text": "Hi, how are you?" }],
    "confidence": 0.65 }
  ```
  `start`/`end` are seconds from the start of the utterance. `confidence` is a relative score,
  not a probability; deltas have none. Segment `id` can be sent to `POST /feedback`.

Continuous recognition (preview, header `Sign-Speak-Beta: slr-continuous`, `iris.5.glance`+):
- Each `slr.transcript.delta` carries ALL phrases since `slr.start` in `segments`, each with
  `status`: `tentative` (may change) | `finalizing` (may change once more) | `final` (locked).
- **Replace** the displayed segments with each delta's list; do not append. Segment ids are stable
  while text/times are unchanged. After `slr.stop`, `slr.transcript.done` has all segments final.
- → We speak a segment exactly once, when it first reaches `final` (see `docs/04-live-pipeline.md`).

Sign Activity Detection (preview, beta header `sign-activity-detection`):
- Config `slr.sign_activity_detection: { enabled: true, autotrigger: true }` → recognition
  starts/stops automatically; no `slr.start`/`slr.stop` needed.
- Event `sign_activity_detection.activity` with `state: "signing" | "idle"` → drive the
  "signing detected" indicator.
- Billed per connected minute, separately from input seconds. Legacy name `slr.hotsign` — do not
  use both.

Speech recognition (ASR) events (audience questions):
- `asr.transcript.delta` / `asr.transcript.done`, sharing `item_id`. Segment times are from the
  start of the call audio. No `model` or `confidence`. ASR segment ids do not work with /feedback.
- client → server: `asr.mute`, `asr.unmute` → acks `asr.muted`, `asr.unmuted`.
- ASR text is cased and punctuated (not documented, seen in real sessions).

Session config fields (locked at minting): `modalities` (`slr` default, `asr`, `slg`),
`slr.model`, `slr.interim.model`, `slr.interim.rate_hz` (default 2), `slr.fps` (15 default or 30),
`slr.continuous` (preview), `slr.eagerness` (`eager` | `balanced` default | `patient`),
`slr.sign_activity_detection` (preview), `asr.model` (`asr.1`), `asr.hint`, `metadata`.
We do not use `slg` (avatar).

Limits: **default 2 live sessions per account**; up to 20 can wait (more → `429 too_many_waiting`);
waiting timeout 10 minutes; no fixed session length unless `session.expires_at` says so.

## Text to speech — used for the presenter's voice

```http
POST /v1/audio/speech
Authorization: Bearer $SIGN_SPEAK_API_KEY
Content-Type: application/json

{ "input": "Our app cut wait time from forty minutes to five.",
  "voice": "default-female",          // or "default-male"
  "model": "tts.1",
  "language": "en" }
```
- Synchronous. Response `200` with `audio/mpeg` (MP3) bytes.
- `input` 1–4,096 chars (413 `payload_too_large` above). Alternative: `segments` (≤500 items,
  ≤20,000 chars total) with `text`, `start`, `end`.
- No documented speed, format, tone or instruction fields. → Speed is applied client-side with
  `audio.playbackRate`.
- Billed in input seconds (length of generated audio).

## Feedback — send rehearsal corrections back to Sign-Speak

- `POST /v1/feedback` with `{ "segment_id", "rating": "bad", "correction" }` when the presenter saves a
  corrected take. It runs in the background and never blocks the screen.

## Usage, limits and errors

- Billing unit: **input seconds** (length of media processed or audio generated), rolling 30-day
  quota per account and per key. `GET /v1/usage` shows current usage.
- Rate limit: 600 requests/min per account. Headers: `x-ratelimit-limit-requests`,
  `x-ratelimit-remaining-requests`, `x-ratelimit-reset-requests`, plus
  `x-ratelimit-*-input-seconds`.
- `429 rate_limited` has `Retry-After`; `429 quota_exceeded` has none (show a clear message and
  stop). Unsupported language → `400 unsupported_language`.
- Error format: see https://docs.sign-speak.com/guides/errors.md — map `code` + `message` into a
  user-visible toast.

## What real sessions showed

**First real session (Dec 23, 2026):**
- The account accepted continuous recognition with sign activity detection on the first try, so no
  fallback was needed. The offer had an empty `sendonly` audio section before the camera.
- A speech-recognition call works with the microphone track and an `inactive` video section.
- ASR text is cased and punctuated. A short pause ends an item with a full stop, so the app joins
  items that continue a sentence ("streams. When" → "streams when").
- Client secret about 0.3 s, `POST /realtime/calls` about 1.3 s, ready to sign after 3.5 to 5 s
  (one cold call took 9.6 s). A one-sentence line plays 2 to 3 s after it is final, including the
  1-second send delay.
- The quota was 36,000 input seconds (600 minutes) per rolling 30 days.

**Recognition test with real signing (Dec 27, 2026, about 2.5 minutes of quota).** Two openly
licensed videos played as the camera of the live page: CDC "ASL Video Series – Parents Supporting
Children" (public domain, with transcript) and Tyler Hetu "Deaf culture intro" (CC BY 3.0, the
signer's own upload), both from Wikimedia Commons.
- Admission: 7.5–22 s to "Ready" on Dec 27 (POST /calls up to 9 s, then the waiting room), slower
  than Dec 23.
- Continuous mode locks phrases in large chunks: with `eagerness: "balanced"` only 2 phrases locked
  in 35 s of fluent signing (and none of the rest reached the room); with `"eager"` 4–5 lines per
  50 s, about every 10 s. Saigai now sends `eager` (setting `SIGN_SPEAK_EAGERNESS`).
- No `slr.started` events arrive with sign activity detection on; `slr.transcript.done` comes only
  after `slr.stop`. Hanging up without `slr.stop` lost the unlocked tail (10–20 s of signing);
  Stop and the session limit now send `slr.stop` and wait up to 4 s for the done event.
- Accuracy: the Deaf culture video came out as coherent, on-topic sentences ("The Deaf community
  is not considered disabled or ill, but is often referred to as a linguistic minority group…").
  The CDC video kept phrases ("When parents", "Children may feel") and the gist, but not the
  exact sentences of the transcript.

## Details worth knowing

- `expires_after_seconds` is at the top level of the client-secret request; everything else is under
  `session`.
- Several beta values go in one header, separated by commas. A beta field without the header gives
  `403 beta_required`; an unknown name gives `400 unknown_beta`. The server falls back from mode A to
  B to C on those codes.
- The docs do not say whether browsers may read the `Location` header, so the client can also build the
  call address from `session.id` and always hang up.
- Error body: `{ "error": { "type", "code", "message", "param" }, "request_id" }`; header
  `request-id`. Server event `error` has `{ error: { type, code, message, param }, fatal }`.
- Client events need `event_id`. `slr.start` before `session.admitted` gives an error.
- `DELETE <callUrl>` → 200 `{ id, object, deleted: true }`; it also leaves the waiting room.
  After the call ends, the client secret gets 401 and the secret key 404.
- `slr.transcript.delta.text` is the full text so far (replace, do not append).
