import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { PresentationSummary } from "@signstage/shared";
import { Hero } from "../components/home/Hero";
import { HowItWorks } from "../components/home/HowItWorks";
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
    <div className="min-h-dvh">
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
        <Hero demoId={(talks?.find((t) => t.title === "Demo talk") ?? talks?.[0])?.id} />
        <div className="mx-auto max-w-[1120px] px-4 py-8 sm:px-6 sm:py-10">
          <PrivacyNote />
          <section aria-labelledby="talks-title">
            <h2 id="talks-title" className="mb-4 font-display text-4xl font-bold">Your talks</h2>
            {error ? (
              <div role="alert" className="card flex flex-wrap items-center gap-3 p-4">
                <Icon name="alert" className="text-danger" /><span className="font-semibold">{error}</span>
                <button type="button" className="btn ml-auto" onClick={() => { setError(""); setAttempt((n) => n + 1); }}>Try again</button>
              </div>
            ) : !talks ? (
              <p role="status" className="text-muted">Loading talks…</p>
            ) : talks.length === 0 ? (
              <p className="card p-8 text-center text-muted">No talks yet. Create one with New talk, then add your slides.</p>
            ) : (
              <ul className="grid gap-4">
                {talks.map((t) => <PresentationCard key={t.id} talk={t} onDelete={setDeleting} />)}
              </ul>
            )}
          </section>
          <HowItWorks />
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
