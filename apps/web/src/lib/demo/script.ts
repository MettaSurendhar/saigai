import type { Line, LineChange, Question } from "@signstage/shared";
import type { Caption } from "../useAudienceRoom";

/** The demo is one clock. Everything on screen is worked out from the time (ms), so it can pause and jump. */
export const TITLE = "Deaf culture: an introduction";
export const ROOM = "BDJW";
export const DEMO_MS = 71_000;

export const STEPS = [
  { name: "Prepare", at: 0 },
  { name: "Rehearse", at: 8_000 },
  { name: "Share", at: 25_500 },
  { name: "Present", at: 34_000 },
  { name: "Answer", at: 57_500 },
] as const;
export type StepName = (typeof STEPS)[number]["name"];

const NARRATION: [number, string][] = [
  [0, "Add your slides. Seigai reads the names and terms on them."],
  [8_000, "Rehearse a slide. IRIS 5 turns the signing into English."],
  [18_500, "IRIS wrote “deaf”. Your slides say “Deaf”, so Seigai fixes it."],
  [22_500, "A name still wrong? Correct it once and Seigai remembers."],
  [25_500, "Go live. People join on their phones with a room code."],
  [34_000, "Sign to the camera. The English builds up as you go."],
  [41_500, "Each line is spoken to the room and captioned on every phone."],
  [50_000, "Hold the voice any time. New lines wait for you."],
  [54_000, "Resume, and the waiting line is spoken."],
  [57_500, "Someone in the audience asks out loud, on their phone."],
  [64_500, "You read the question as they speak, then answer in ASL."],
];

/** The newest entry at or before t. */
const latest = <T,>(entries: readonly (readonly [number, T])[], t: number): T | undefined => entries.filter(([at]) => at <= t).at(-1)?.[1];

export const narrationAt = (t: number) => latest(NARRATION, t) ?? "";
export const stepAt = (t: number) => STEPS.filter((s) => s.at <= t).length - 1;

/** A press on a control shows just before and after it happens. */
export const pressed = (t: number, at: number) => t >= at - 700 && t < at + 350;

export const prepareAt = (t: number) => ({
  slides: Math.max(0, Math.min(6, Math.floor((t - 200) / 450))),
  terms: ["ASL", "English", "Fingerspelling"].slice(0, Math.max(0, Math.floor((t - 3_600) / 700))),
});

// ---- Rehearse: a line and its fix from a recorded IRIS 5 run of the same footage.
export const TAKE = { start: 9_200, stop: 17_000, result: 18_500, correct: 22_500 };
const RAW = "It's important to be involved in the deaf community as a deaf person, to understand and communicate with other deaf";
const DEAF: LineChange = { from: "deaf", to: "Deaf", reason: "glossary" };
export const TAKE_LINE = { raw: RAW, text: RAW.replaceAll("deaf", "Deaf"), changes: [DEAF, DEAF, DEAF] };

export function takeAt(t: number) {
  const phase = t < TAKE.start ? "ready" : t < TAKE.stop ? "signing" : t < TAKE.result ? "translating" : "done";
  const words = RAW.split(" ");
  const heard = phase === "signing" || phase === "translating" ? words.slice(0, Math.max(0, Math.floor((t - 11_000) / 300))).join(" ") : "";
  return { phase, heard } as const;
}

// ---- Share
export const SHARE = { open: 26_000, typing: 28_000, joined: 31_500 };
export const shareAt = (t: number) => ({
  code: ROOM.slice(0, Math.max(0, Math.min(4, Math.floor((t - SHARE.typing) / 450)))),
  joined: t >= SHARE.joined,
});

// ---- Present
export const HOLD = { from: 50_000, to: 54_000 };
type Cue = { id: string; text: string; ready: number; speak: number; end: number };
export const CUES: Cue[] = [
  { id: "a", text: "Deaf", ready: 40_300, speak: 41_500, end: 42_200 },
  { id: "b", text: "culture includes beliefs, values, traditions, heritage, and shared experiences.", ready: 42_000, speak: 43_200, end: 48_200 },
  { id: "c", text: "The word “Deaf”", ready: 50_600, speak: 54_600, end: 55_600 },
];
const PREVIEW: [number, string][] = [
  [36_500, "Deaf culture,"],
  [38_000, "Deaf culture, beliefs, and values."],
  [40_300, ""],
  [48_400, "The term “Deaf”"],
  [50_600, ""],
];
const CLOCK_START = new Date(2026, 11, 28, 10, 0, 0).getTime();
export const isHeld = (t: number) => t >= HOLD.from && t < HOLD.to;

export function linesAt(t: number): Line[] {
  return CUES.filter((c) => t >= c.ready).map((c) => ({
    id: c.id, rawText: c.text, text: c.text, changes: [], slideIndex: 0, createdAt: CLOCK_START + c.ready,
    status: t >= c.end ? "spoken" : t >= c.speak ? "speaking" : isHeld(t) ? "held" : "pending",
  }));
}
export const previewAt = (t: number) => latest(PREVIEW, t) ?? "";
export const captionsAt = (t: number) => CUES.filter((c) => t >= c.speak).map((c) => ({ lineId: c.id, text: c.text }) as Caption);
export const speakingAt = (t: number) => CUES.find((c) => t >= c.speak && t < c.end)?.id;

// ---- Answer
export const ASK = { raise: 58_500, listen: 59_500, sent: 64_500 };
const QUESTION = "How can hearing parents start learning sign language with their child?";
export function questionAt(t: number): Question | undefined {
  if (t < ASK.listen) return undefined;
  const text = QUESTION.split(" ").slice(0, Math.max(0, Math.floor((t - ASK.listen - 400) / 380))).join(" ");
  return { id: "q", askerName: "Priya", text, final: t >= ASK.sent, tags: [], answered: false, createdAt: CLOCK_START + ASK.listen };
}

/** On phones only one of the two screens fits below the camera: follow the action. */
export const showsPhone = (t: number) => (t >= 43_800 && t < 48_300) || (t >= 57_500 && t < ASK.sent);

// ---- Media: where the video and the voice recording should be at time t (seconds), or undefined when not playing.
export function videoAt(t: number): number | undefined {
  if (t >= TAKE.start && t < TAKE.result) return 34 + (Math.min(t, TAKE.stop) - TAKE.start) / 1000;
  if (t >= 34_600) return 1 + (Math.min(t, 57_500) - 34_600) / 1000;
  return undefined;
}
/** voice.mp3 holds three recorded lines, starting at 0, 2 and 9 seconds. */
const VOICE_START: Record<string, number> = { a: 0, b: 2, c: 9 };
export function voiceAt(t: number): number | undefined {
  const cue = CUES.find((c) => t >= c.speak && t < c.end);
  return cue && (VOICE_START[cue.id] ?? 0) + (t - cue.speak) / 1000;
}
