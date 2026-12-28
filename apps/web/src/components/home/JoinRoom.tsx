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
    <form onSubmit={submit} noValidate className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
      <label htmlFor="room-code" className="text-lg">In the audience?</label>
      <div className="flex rounded-full bg-white p-1 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-white">
        <input id="room-code" value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setError(false); }} placeholder="Room code" maxLength={4}
          autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-invalid={error} aria-describedby={error ? "room-code-error" : undefined}
          className="h-11 w-32 bg-transparent pl-4 font-semibold text-[#24172f] outline-none placeholder:font-normal placeholder:text-[#6b5c78]" />
        <button type="submit" className="h-11 rounded-full bg-[#4d2278] px-5 font-bold text-white hover:bg-[#64318f]">Join</button>
      </div>
      {error && <p id="room-code-error" role="alert" className="w-full font-semibold">Room codes are 4 letters. Check the presenter's screen.</p>}
    </form>
  );
}
