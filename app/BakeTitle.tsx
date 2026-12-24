"use client";

import { useEffect, useRef, useState } from "react";
import { saveBakeName } from "./bakes/[id]/experiment-actions";

type Props = { bakeId: string; name: string; variant: "card" | "page"; defaultEditing?: boolean };

/** Bake title with a pencil that turns it into an autosaving text box. */
export default function BakeTitle({ bakeId, name, variant, defaultEditing = false }: Props) {
  const [editing, setEditing] = useState(defaultEditing);
  const [value, setValue] = useState(name);
  const [savedName, setSavedName] = useState(name);
  const [status, setStatus] = useState<"saved" | "pending" | "saving" | "error">("saved");
  const [error, setError] = useState("");
  const savedRef = useRef(name);
  const latestRef = useRef(name);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function cancelTimer() {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
  }

  useEffect(() => cancelTimer, []);

  async function save() {
    cancelTimer();
    const next = latestRef.current.trim();
    if (next === savedRef.current) {
      setStatus("saved");
      return true;
    }
    setStatus("saving");
    let result: { ok: boolean; error: string | null };
    try {
      result = await saveBakeName(bakeId, next);
    } catch {
      result = { ok: false, error: "Check your connection and try again." };
    }
    if (result.ok) {
      savedRef.current = next;
      setSavedName(next);
    }
    // Typing continued during the save; its own save reports the status.
    if (latestRef.current.trim() !== next) return false;
    setStatus(result.ok ? "saved" : "error");
    setError(result.error ?? "");
    return result.ok;
  }

  function change(next: string) {
    setValue(next);
    latestRef.current = next;
    setStatus("pending");
    cancelTimer();
    timerRef.current = setTimeout(save, 700);
  }

  function open() {
    setValue(savedRef.current);
    latestRef.current = savedRef.current;
    setStatus("saved");
    setEditing(true);
  }

  const onPage = variant === "page";

  if (!editing) {
    const Heading = onPage ? "h1" : "h2";
    return (
      <div className="flex items-start gap-1">
        <Heading className={`min-w-0 break-words font-semibold text-stone-900 ${onPage ? "text-3xl tracking-tight" : "text-xl"}`}>{savedName}</Heading>
        <button type="button" onClick={open} title="Edit title" aria-label={`Edit title of ${savedName}`} className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-stone-500 hover:bg-stone-100 hover:text-stone-900 ${onPage ? "" : "-my-1.5"}`}>
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
        </button>
      </div>
    );
  }

  return (
    <form
      className="relative z-10"
      onSubmit={async (event) => {
        event.preventDefault();
        if (await save()) setEditing(false);
      }}
    >
      <div className="flex gap-2">
        <input
          autoFocus
          value={value}
          onChange={(event) => change(event.target.value)}
          onBlur={() => { if (timerRef.current) void save(); }}
          aria-label="Bake title"
          className={`min-h-11 w-full min-w-0 rounded-xl border border-stone-300 bg-white px-3 font-semibold text-stone-900 ${onPage ? "text-2xl tracking-tight" : "text-lg"}`}
        />
        <button type="submit" className="min-h-11 shrink-0 rounded-xl bg-stone-900 px-3 text-sm font-semibold text-white">Done</button>
      </div>
      <p role="status" className={`mt-1 text-xs ${status === "error" ? "text-red-700" : "text-stone-500"}`}>
        {status === "pending" ? "Changes pending…" : status === "saving" ? "Saving…" : status === "error" ? `Not saved. ${error}` : "✓ Saved"}
      </p>
    </form>
  );
}
