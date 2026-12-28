import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { PresentationSummary } from "@signstage/shared";
import { Hero } from "../components/home/Hero";
import { HowItWorks } from "../components/home/HowItWorks";
import { WaysToStart } from "../components/home/WaysToStart";
import { NewPresentation } from "../components/NewPresentation";
import { PresentationCard } from "../components/PresentationCard";
import { PrivacyNote } from "../components/PrivacyNote";
import { ConfirmDialog } from "../components/talks/ConfirmDialog";
import { AppBar } from "../components/ui/AppBar";
import { SessionBadges } from "../components/ui/Badges";
import { Icon } from "../components/ui/Icon";
import { track } from "../lib/analytics";
import { ApiError, listPresentations, passcode } from "../lib/api";
import { deletePresentation } from "../lib/presentationApi";
import { useTitle } from "../lib/useTitle";

export function Home() {
  useTitle("");
  const [talks, setTalks] = useState<PresentationSummary[]>();
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [deleting, setDeleting] = useState<PresentationSummary>();
  const [team, setTeam] = useState(() => passcode.get() !== null);

  function signOut() {
    passcode.clear();
    setTeam(false);
    setTalks(undefined);
    setAttempt((n) => n + 1);
  }

  useEffect(() => {
    let current = true;
    listPresentations().then(
      (list) => current && setTalks(list),
      (e: unknown) => {
        if (!current) return;
        setError(e instanceof ApiError ? e.message : "Something went wrong. Try again.");
      },
    );
    return () => {
      current = false;
    };
  }, [attempt]);

  async function remove(talk: PresentationSummary) {
    setDeleting(undefined);
    try {
      await deletePresentation(talk.id);
      setTalks((old) => old?.filter((t) => t.id !== talk.id));
      track("talk_deleted");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Not deleted. Try again.");
    }
  }

  return (
    <div className="home min-h-dvh">
      <AppBar>
        <SessionBadges />
        {team && <Link to="/usage" className="btn btn-ghost">Usage</Link>}
        <Link to="/about" className="btn btn-ghost max-sm:hidden">About</Link>
        {team && (
          <button type="button" className="btn btn-ghost btn-icon" aria-label="Sign out of the team passcode" title="Sign out of the team passcode" onClick={signOut}>
            <Icon name="logout" />
          </button>
        )}
      </AppBar>
      <main id="main">
        <Hero />
        <div className="mx-auto max-w-[1200px] px-4 pb-20 sm:px-6">
          <PrivacyNote />
          <WaysToStart />
          <HowItWorks />
          <section aria-labelledby="talks-title" className="mt-14">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-4">
              <h2 id="talks-title" className="home-h2">Your talks</h2>
              {talks && <span className="text-sm text-muted">{talks.length === 1 ? "1 talk" : `${talks.length} talks`}, saved for this browser</span>}
            </div>
            {error ? (
              <div role="alert" className="card flex flex-wrap items-center gap-3 p-4">
                <Icon name="alert" className="text-danger" /><span className="font-semibold">{error}</span>
                <button type="button" className="btn ml-auto" onClick={() => { setError(""); setAttempt((n) => n + 1); }}>Try again</button>
              </div>
            ) : !talks ? (
              <p role="status" className="text-muted">Loading talks…</p>
            ) : (
              <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {talks.map((t) => <PresentationCard key={t.id} talk={t} onDelete={setDeleting} />)}
                <li className="new-tile"><NewPresentation className="new-tile-btn" /></li>
              </ul>
            )}
          </section>
        </div>
      </main>
      {deleting && (
        <ConfirmDialog
          title={`Delete "${deleting.title}"?`}
          body="Its slides, glossary and learned rules are removed. This cannot be undone."
          confirm="Delete talk"
          onConfirm={() => void remove(deleting)}
          onCancel={() => setDeleting(undefined)}
        />
      )}
    </div>
  );
}
