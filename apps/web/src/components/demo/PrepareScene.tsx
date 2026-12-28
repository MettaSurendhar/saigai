import { TITLE, prepareAt } from "../../lib/demo/script";
import { Icon } from "../ui/Icon";

export function PrepareScene({ t }: { t: number }) {
  const { slides, terms } = prepareAt(t);
  return (
    <div className="demo-prepare mx-auto grid w-full max-w-[860px] gap-4 self-center">
      <h2 className="text-2xl font-bold sm:text-[28px]">{TITLE}</h2>
      <ul className="grid grid-cols-2 gap-2.5 min-[420px]:grid-cols-3 sm:gap-4">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <li key={n} className="aspect-video overflow-hidden rounded-[10px] border border-line bg-plum-2">
            {n <= slides && <img src={`/demo/slide-${n}.webp`} alt="" className="demo-in h-full w-full object-cover" />}
          </li>
        ))}
      </ul>
      <div className="card flex min-h-[104px] flex-col justify-center gap-2.5 p-4">
        <p className="flex items-center gap-2 font-bold"><Icon name={terms.length ? "check" : "upload"} className="text-plum-9" />{terms.length ? "Terms found on your slides" : `Reading slides: ${slides} of 6`}</p>
        <p className="flex min-h-9 flex-wrap gap-2">{terms.map((x) => <span key={x} className="demo-in rounded-full bg-plum-3 px-3.5 py-1 font-semibold text-plum-11">{x}</span>)}</p>
      </div>
    </div>
  );
}
