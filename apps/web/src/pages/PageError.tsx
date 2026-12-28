import { useEffect } from "react";
import { useRouteError } from "react-router-dom";
import { AppBar } from "../components/ui/AppBar";
import { isLoadError, reloadOnce } from "../lib/loadError";
import { useTitle } from "../lib/useTitle";

/** Shown when a page crashes or cannot load, for example when Saigai was updated while the tab was open. */
export function PageError() {
  const error = useRouteError();
  const notLoaded = isLoadError(error);
  useTitle("Something went wrong");
  useEffect(() => {
    if (notLoaded) reloadOnce(sessionStorage, () => window.location.reload());
  }, [notLoaded]);
  return (
    <div className="page-glow min-h-dvh">
      <AppBar />
      <main id="main" className="mx-auto grid max-w-xl justify-items-start gap-4 px-4 py-16 sm:px-6">
        <h1 className="text-3xl font-bold">{notLoaded ? "This page did not load" : "Something went wrong"}</h1>
        <p role="alert" className="text-lg text-muted">
          {notLoaded ? "Saigai may have just been updated, or the connection dropped. Reload to get the latest version." : "Your talks are safe. Reload the page, or go back to your talks."}
        </p>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>Reload</button>
          <a href="/" className="btn">Your talks</a>
        </div>
      </main>
    </div>
  );
}
