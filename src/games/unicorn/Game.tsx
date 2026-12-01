"use client";
/* eslint-disable @next/next/no-img-element */
import { useMemo, useRef, useState } from "react";
import { useGame } from "../context";
import type { Cell, UnicornView } from "./types";

const cellCls = { exact: "bg-good text-onbright", close: "bg-close text-onbright", none: "bg-card" };

function CellBox({ cell, label }: { cell: Cell; label: string }) {
  return (
    <div className={`chunky-sm flex min-h-14 flex-col justify-center px-1 py-1 text-center ${cellCls[cell.match]}`} title={label}>
      <span className="text-[9px] font-bold uppercase tracking-wide opacity-70">{label}</span>
      <span lang="en" className="text-[10px] font-bold leading-tight tracking-tight [hyphens:auto] break-words sm:text-[12px]">
        {cell.value.split(", ").map((part, i, all) => (
          <span key={i} className="block">{part}{i < all.length - 1 ? "," : ""}</span>
        ))}
        {cell.dir === "up" && " ⬆️"}
        {cell.dir === "down" && " ⬇️"}
      </span>
    </div>
  );
}

export default function Unicorn() {
  const { view, guesses, submit, busy, result, error } = useGame<string, UnicornView>();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const matches = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    const used = new Set(guesses);
    return view.options
      .filter((o) => !used.has(o.id) && (o.name.toLowerCase().includes(s) || o.aliases.some((a) => a.includes(s))))
      .sort((a, b) => Number(!a.name.toLowerCase().startsWith(s)) - Number(!b.name.toLowerCase().startsWith(s)))
      .slice(0, 8);
  }, [q, view.options, guesses]);

  async function pick(id: string) {
    setQ("");
    setOpen(false);
    setHi(0);
    await submit(id);
    inputRef.current?.focus();
  }

  function onKey(e: React.KeyboardEvent) {
    if (!matches.length) return;
    if (e.key === "ArrowDown") (e.preventDefault(), setHi((h) => (h + 1) % matches.length));
    else if (e.key === "ArrowUp") (e.preventDefault(), setHi((h) => (h - 1 + matches.length) % matches.length));
    else if (e.key === "Enter") (e.preventDefault(), pick(matches[hi].id));
    else if (e.key === "Escape") setOpen(false);
  }

  const canGuess = !result && view.rows.length < view.maxGuesses;

  return (
    <div className="space-y-4">
      {/* Clues */}
      <div className="chunky bg-card p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-extrabold">Clues</h2>
          <span className="text-sm font-bold text-muted">{view.clues.length}/{view.totalClues}</span>
        </div>
        <ul className="space-y-2">
          {view.clues.map((c) => (
            <li key={c.label} className="flex gap-3 animate-rise">
              <span className="w-24 shrink-0 text-xs font-bold uppercase leading-6 text-muted">{c.label}</span>
              <span className="font-semibold">{c.value}</span>
            </li>
          ))}
          {Array.from({ length: view.totalClues - view.clues.length }).map((_, i) => (
            <li key={i} className="flex gap-3 text-muted">
              <span className="w-24 shrink-0 text-xs font-bold uppercase leading-6">Locked</span>
              <span>🔒 miss to unlock</span>
            </li>
          ))}
        </ul>
      </div>

      {view.answer && (
        <div className="chunky bg-gradient-to-br from-violet-500 to-cyan-400 p-5 text-center text-white animate-pop">
          {view.answer.logoUrl ? <img src={view.answer.logoUrl} alt="" className="mx-auto mb-2 h-12 w-12 rounded-lg bg-white object-contain p-1" /> : <div className="text-4xl">🦄</div>}
          <div className="font-display text-3xl font-extrabold">{view.answer.name}</div>
          <div className="mt-1 text-sm font-semibold opacity-90">{view.answer.oneLiner}</div>
        </div>
      )}

      {/* Input */}
      {canGuess && (
        <div className="relative">
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => (setQ(e.target.value), setOpen(true), setHi(0))}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            onKeyDown={onKey}
            disabled={busy}
            placeholder="Type a startup name…"
            aria-label="Guess a startup"
            role="combobox"
            aria-expanded={open && matches.length > 0}
            aria-controls="unicorn-options"
            autoComplete="off"
            className="chunky-sm w-full bg-card px-4 py-3 font-display text-lg font-bold outline-none focus:ring-4 focus:ring-violet-300"
          />
          {open && matches.length > 0 && (
            <ul id="unicorn-options" role="listbox" className="chunky absolute inset-x-0 top-full z-20 mt-2 max-h-72 overflow-auto p-1">
              {matches.map((m, i) => (
                <li key={m.id} role="option" aria-selected={i === hi}>
                  <button
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => pick(m.id)}
                    className={`w-full rounded-lg px-3 py-2 text-left font-semibold ${i === hi ? "bg-violet-500 text-white" : ""}`}
                  >
                    {m.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {open && q.trim() && matches.length === 0 && (
            <p className="mt-2 text-sm text-muted">No match. Only startups in our list count — try another name.</p>
          )}
        </div>
      )}

      {/* Comparison grid */}
      <ol className="space-y-2">
        {[...view.rows].reverse().map((r) => (
          <li key={r.id} className="animate-rise">
            <div className={`mb-1 font-display font-extrabold ${r.correct ? "text-good" : ""}`}>
              {r.correct ? "🟩 " : "❌ "}
              {r.name}
            </div>
            <div className="grid grid-cols-5 gap-1 sm:gap-1.5">
              <CellBox cell={r.cells.sector} label="Sector" />
              <CellBox cell={r.cells.hq} label="HQ" />
              <CellBox cell={r.cells.founded} label="Founded" />
              <CellBox cell={r.cells.roundYear} label="Round yr" />
              <CellBox cell={r.cells.lead} label="Lead" />
            </div>
          </li>
        ))}
      </ol>

      {error && <p className="text-center text-sm font-semibold text-bad">{error}</p>}
      {canGuess && <p className="text-center text-sm text-muted">Guess {view.rows.length + 1} of {view.maxGuesses}</p>}
    </div>
  );
}
