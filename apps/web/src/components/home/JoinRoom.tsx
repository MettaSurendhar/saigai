import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { roomCodeSchema } from "@signstage/shared";

/** Lets an audience member open a room by typing the code shown by the presenter. */
export function JoinRoom() {
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);
  const navigate = useNavigate();

  function submit(e: FormEvent) {
    e.preventDefault();
    const room = roomCodeSchema.safeParse(code.trim());
    if (room.success) navigate(`/r/${room.data}`);
    else setError(true);
  }

  return (
    <form onSubmit={submit} noValidate className="mt-7 grid justify-items-center gap-2">
      <label htmlFor="room-code" className="home-line">In the audience? Enter the room code</label>
      <div className="join">
        <input id="room-code" value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setError(false); }} placeholder="4 letters" maxLength={4}
          autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-invalid={error} aria-describedby={error ? "room-code-error" : undefined} />
        <button type="submit" className="btn btn-primary">Join</button>
      </div>
      {error && <p id="room-code-error" role="alert" className="font-semibold text-danger">Room codes are 4 letters. Check the presenter's screen.</p>}
    </form>
  );
}
