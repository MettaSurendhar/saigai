import { useId, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ApiError } from "../lib/api";
import { createPresentation } from "../lib/presentationApi";
import { Icon, type IconName } from "./ui/Icon";

type Props = { className?: string; then?: "rehearse" | "live"; label?: string; icon?: IconName };

/** Opens a small form for the title, then goes to Rehearse or straight to the live page. */
export function NewPresentation({ className = "btn-primary max-sm:w-full", then = "rehearse", label = "New talk", icon = "plus" }: Props) {
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const p = await createPresentation(title.trim());
      navigate(`/p/${p.id}/${then}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Not created. Try again.");
      setSaving(false);
    }
  }

  if (!open) {
    return (
      <button type="button" className={`btn ${className}`} onClick={() => setOpen(true)}>
        <Icon name={icon} />{label}
      </button>
    );
  }
  return (
    <form onSubmit={submit} className="card flex w-full flex-wrap items-end gap-2 p-3 text-ink sm:w-auto sm:flex-nowrap">
      <div className="min-w-0 flex-1 sm:w-80">
        <label htmlFor={titleId} className="sr-only">Talk title</label>
        <input id={titleId} autoFocus required maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Talk title" className="input" />
      </div>
      <button type="submit" className="btn btn-primary" disabled={saving || !title.trim()}>{then === "live" ? "Continue to live" : "Create"}</button>
      <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
      {error && <p role="alert" className="w-full font-semibold text-danger">{error}</p>}
    </form>
  );
}
