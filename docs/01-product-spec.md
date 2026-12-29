# 01: Product

## The problem

When a Deaf person gives a talk (a lecture, a class presentation, a conference talk, a pitch), a
hearing interpreter usually voices them in English. Three problems follow:

1. **The presenter cannot check what is said in their name.** They cannot hear the interpreter, so
   wrong names, numbers and technical terms go unnoticed.
2. **Interpreters are scarce**, and voicing technical content is especially hard.
3. **The presenter loses the stage.** Audiences watch and credit the interpreter.

Presenters do not follow a fixed script. They explain naturally, react to the room and go off topic.
So Saigai translates **free, natural signing live**, and uses slides, terms and rehearsals only as
**context** that improves accuracy.

## Who uses it

| Role | Device | Goal |
|---|---|---|
| Presenter (Deaf, ASL user) | Laptop with a camera, head to waist in the frame | Rehearse, then present with a voice they control |
| Audience member | A phone, or nothing in room-speakers mode | Hear the presenter, read captions, ask questions |

There are no accounts. Each browser gets a random device id and sees only the talks it created. The
audience joins with a four-letter room code or a QR code.

## Screens

| Screen | Path | What it does |
|---|---|---|
| Home | `/` | What Saigai is, the visitor's talks, and a box to join a room |
| Demo | `/demo` | A 72-second walkthrough that needs no camera and uses no API minutes |
| Rehearse | `/p/:id/rehearse` | Slides, terms, practice takes, learned rules, voice |
| Live | `/p/:id/live` | First choose how the audience listens, then present |
| Audience | `/r/:code` | Voice, captions, current slide, raise a hand |
| Caption screen | `/r/:code/screen` | Large captions for a projector |
| About | `/about` | How to test the app, privacy and accessibility |
| Usage | `/usage` | Who used Saigai, for how long, on what devices (admin passcode) |

## What each part must do

**Rehearse.** Add slides as a PDF; Saigai reads the text of each page and suggests terms. Sign a
take, see what IRIS heard and what live mode would say, and correct it. A correction such as
"cafka" → "Kafka" becomes a rule that can be edited, turned off or deleted.

**Choose how people listen.** With **Room speakers**, the presenter's device plays the voice through
the venue's sound system. The presenter can pick the output, play a test sound and see it on a level
meter, open the caption screen, and take questions through the room microphone. With **Personal
devices**, each person listens on their own phone. The choice can change during a talk.

**Present.** The presenter sees the camera, a signing indicator, the line being spoken, the next line
with a countdown, and earlier lines. Fixed words are marked, with what IRIS heard. A line is spoken
once, in order.

**Stay in control.** A send delay (0 to 3 seconds, 1 second by default) leaves time to drop a line.
Hold voice stops all audio at once. Held lines are either kept for later or dropped, as the presenter
chooses.

**Take questions.** People raise a hand and get the microphone one at a time, in order. The question
appears on the presenter's screen while it is spoken. Typing a question always works.

## Privacy

- Camera video goes only to Sign-Speak for recognition. Saigai does not store it.
- An audience member's voice is used only to caption their question. It is not stored.
- When the AI step of the context fixer is on, the text of some lines is sent to Groq, with the
  talk's terms and nearby slide text.
- Usage counts are anonymous: a random device id, the feature used, time in the app, and coarse device facts. No
  names, IP addresses, transcripts, audio or video. Nothing is counted when the browser sends Do Not
  Track or Global Privacy Control.

## Not included

English to ASL, accounts, several presenters at once, and recording.
