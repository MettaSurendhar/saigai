import { ROOM, shareAt } from "../../lib/demo/script";
import { Icon } from "../ui/Icon";
import { PhoneView } from "./PhoneView";

export function ShareScene({ t }: { t: number }) {
  const { people } = shareAt(t);
  return (
    <div className="demo-two mx-auto grid min-h-0 w-full max-w-[960px] items-center gap-4 max-md:grid-rows-[auto_minmax(0,1fr)] md:grid-cols-[1.5fr_1fr] md:gap-8">
      <div className="card p-4 sm:p-7">
        <p className="font-bold text-muted">Room code</p>
        <p className="my-1 text-[clamp(52px,15vw,104px)] leading-none font-extrabold tracking-[0.12em] text-plum-9 dark:text-plum-11">{ROOM}</p>
        <p className="mt-3 flex items-center gap-2 font-semibold"><Icon name="users" className="text-plum-9" />{people === 0 ? "Waiting for people to join" : people === 1 ? "1 person has joined" : `${people} people have joined`}</p>
      </div>
      <PhoneView t={t} className="h-full max-h-[480px] md:h-[480px]" />
    </div>
  );
}
