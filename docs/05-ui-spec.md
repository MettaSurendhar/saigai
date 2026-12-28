# 05: Design and accessibility

## Rules

- **Nothing depends on sound.** The presenter is Deaf, so every state (connecting, signing, speaking,
  held, error) is shown with text and a shape, not only a colour.
- **Large, readable type.** Text sizes on the audience page can be changed.
- **Contrast** meets WCAG AA in light and dark.
- **Keyboard.** Every control can be reached and shows its focus. On the live page: `H` holds or
  resumes the voice, `←` and `→` change the slide, `D` drops the next line, `Space` is held
  while signing in manual mode, and `?` opens the settings, which list the shortcuts.
- **Screen readers.** Captions and questions use `aria-live="polite"`; errors use `role="alert"`.
- **Reduced motion** is respected everywhere, including the logo and the theme change.
- **Plain words**, in sentence case. Errors say what happened and what to do next.

## Design system

- **Palette**: a 12-step plum scale per mode (1–2 backgrounds, 3–5 fills, 6–8 borders, 9–10 brand,
  11–12 text) in `apps/web/src/index.css`. Dark mode uses a deeper button plum (#6B3A98 → #5A2F83)
  so primary actions never glare. Status: Live = plum pill with a pulsing dot; Signing = lilac pill
  with animated bars; Hold = honey-gold frame and "Resume voice"; errors = muted rose. No red or
  green; every state also has text and an icon.
- **Type**: Atkinson Hyperlegible Next (self-hosted), body 17 px, live line 22–27 px, captions 25 px+.
- **Logo**: the joined Tamil syllable சை carved into a closed fist, the ASL handshape for S
  (`LogoMark.tsx`, 32 px and up). The favicon and the phone home-screen
  icon use the same fist with the drawn hand (ASL S) inside.
- **Home**: "You sign. (logo) They hear." with soft ripples spreading from the logo
  (`styles/home.css`), three short points, Watch the demo, Start a talk and a room
  code box. Then How it works (Prepare, Rehearse, Go live),
  the privacy note, two equal ways to start: Rehearse a talk, or Go live now (`WaysToStart.tsx`; a
  talk needs no slides or rehearsal to go live) and talks in two columns. The solid fist never leaves: inside it சை is written and unwritten, then the outline of a
  real fist is drawn and undrawn, in a 12 s loop (`lib/writeLoop.ts`). With reduced motion it
  is the plain logo. The Prepare picture
  spells K-A-F-K-A in ASL (public-domain drawings from Wikimedia Commons, `public/signs/`). This page
  and the name "Saigai" use Lexend; the rest of the app and all captions keep Atkinson Hyperlegible
  Next.
- **Watch the demo** (`/demo`): a 72 s walk through Prepare, Rehearse, Share, Present and Answer that
  plays by itself in the browser, with no server and no Sign-Speak minutes. Present and Answer show one screen at
  a time, with a heading that says whose it is: the presenter signs, English appears and is spoken; the
  audience follows on a phone (one, drawn as a real phone); someone asks (no signing or voice then); the presenter reads it.
  Everything on screen is worked out from one clock (`lib/demo/script.ts`), so it can pause and jump to a step. The camera
  shows Tyler Hetu's "Deaf culture intro" (CC BY 3.0, trimmed, credited on screen); lines and voice
  come from recorded IRIS 5 runs, shortened. Everything spoken is also captioned. Checked at 360x640,
  390x664, 390x844, 844x390 (sideways), 820x1180 and 1440x900.
- **Theme**: light or dark per device (sun/moon in every top bar; in Settings on phones), applied
  before first paint.
- **Layouts**: Live = camera and composer | transcript and questions rail (stacks on phones);
  Rehearse = slides rail | take | tabs (slides become a strip on tablets and phones); Talks = table on
  wide screens, cards on phones. Checked at 390, 820 and 1440 px with no horizontal scrolling.

## Live page

| Area | Contents |
|---|---|
| Top bar | Talk title, Live and time, room code and listeners, theme, Hold voice, settings |
| Camera | Signing indicator, recognition mode, delay, slide control, stop recognition |
| Under the camera | A box to type a line to speak, which also works if recognition is unavailable |
| Transcript | Speaking now, up next with a countdown and Drop, earlier lines with fixed words marked |
| Questions | Live question text, Answered and Hide, pause questions, room microphone |
| Settings | Send delay, what happens to held lines, listening mode, transcript download |

## Audience page

A phone-first page: join with a room code, then the current slide, large captions with the newest line
marked, and **Raise hand to ask**. When it is their turn, people hold or tap to talk, see their own
words, and press Send, or type the question. The page says when the presenter has paused the voice.
