"use client";

import { useEffect, useRef, useState } from "react";
import type { ApiError, ApiResponse } from "./api/check/route";
import type { CheckResult, Level } from "@/lib/check/types";
import { formatSignal, messages, type Lang, type Messages } from "@/lib/i18n";
import { maskCardNumbers } from "@/lib/mask";

const LANG_KEY = "antiscam:lang";
const MAX_INPUT = 4000;

type Status =
  | { state: "idle" }
  | { state: "loading" }
  | { state: "done"; result: CheckResult; masked: boolean }
  | { state: "error"; error: ApiError | "empty" };

export function Checker() {
  const [lang, setLang] = useState<Lang>("uz");
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const resultRef = useRef<HTMLHeadingElement>(null);
  const t = messages[lang];

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(LANG_KEY);
    } catch {
      saved = null;
    }
    const preferred: Lang = saved === "ru" || saved === "uz" ? saved : navigator.language.startsWith("ru") ? "ru" : "uz";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading a browser-only preference after hydration
    setLang(preferred);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.metaTitle;
  }, [lang, t.metaTitle]);

  useEffect(() => {
    if (status.state === "done") resultRef.current?.focus();
  }, [status]);

  function switchLang() {
    const next: Lang = lang === "uz" ? "ru" : "uz";
    setLang(next);
    try {
      window.localStorage.setItem(LANG_KEY, next);
    } catch {
      // private mode — the switch still works for this visit
    }
  }

  async function check(value: string) {
    const { text, masked } = maskCardNumbers(value.trim());
    if (!text) {
      setStatus({ state: "error", error: "empty" });
      return;
    }
    setStatus({ state: "loading" });
    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ input: text }),
      });
      const body = (await res.json()) as ApiResponse;
      setStatus(body.success ? { state: "done", result: body.data, masked } : { state: "error", error: body.error });
    } catch {
      setStatus({ state: "error", error: "internal" });
    }
  }

  function reset() {
    setInput("");
    setStatus({ state: "idle" });
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 pb-10 sm:px-6">
      <header className="flex items-center justify-between py-5">
        <div className="flex items-center gap-2">
          <ShieldIcon />
          <span className="text-lg font-semibold tracking-tight">AntiScam</span>
          <span className="rounded-full bg-[var(--chip)] px-2 py-0.5 text-xs font-medium text-[var(--muted)]">{t.beta}</span>
        </div>
        <button
          type="button"
          onClick={switchLang}
          className="rounded-full border border-[var(--line)] px-3 py-1.5 text-sm font-medium hover:bg-[var(--chip)]"
        >
          {t.switchLang}
        </button>
      </header>

      <section className="pt-6 sm:pt-10">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{t.heroTitle}</h1>
        <p className="mt-3 text-lg leading-relaxed text-[var(--muted)]">{t.heroLead}</p>
      </section>

      <form
        className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-3 shadow-sm"
        onSubmit={(e) => {
          e.preventDefault();
          void check(input);
        }}
      >
        <label htmlFor="input" className="sr-only">
          {t.placeholder}
        </label>
        <textarea
          id="input"
          value={input}
          maxLength={MAX_INPUT}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) void check(input);
          }}
          rows={4}
          placeholder={t.placeholder}
          className="w-full resize-y rounded-xl bg-transparent p-3 text-base outline-none placeholder:text-[var(--muted)]"
        />
        <button
          type="submit"
          disabled={status.state === "loading"}
          className="mt-2 w-full rounded-xl bg-[var(--ink)] px-5 py-3.5 text-base font-semibold text-[var(--on-ink)] transition hover:opacity-90 disabled:opacity-60"
        >
          {status.state === "loading" ? t.checking : t.submit}
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-[var(--muted)]">{t.examplesLabel}</span>
        {t.examples.map((ex) => (
          <button
            key={ex.label}
            type="button"
            onClick={() => {
              setInput(ex.value);
              void check(ex.value);
            }}
            className="rounded-full border border-[var(--line)] px-3 py-1 hover:bg-[var(--chip)]"
          >
            {ex.label}
          </button>
        ))}
      </div>

      <div aria-live="polite" className="mt-6">
        {status.state === "error" && (
          <p className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-4 text-[var(--muted)]">
            {errorText(t, status.error)}
          </p>
        )}
        {status.state === "done" && (
          <Verdict t={t} result={status.result} masked={status.masked} headingRef={resultRef} onReset={reset} />
        )}
      </div>

      <section className="mt-12">
        <h2 className="text-xl font-semibold">{t.howTitle}</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2">
          {t.how.map((step, i) => (
            <li key={step} className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-4 text-sm leading-relaxed">
              <span className="mb-1 block font-mono text-xs text-[var(--muted)]">0{i + 1}</span>
              {step}
            </li>
          ))}
        </ol>
        <p className="mt-4 text-sm text-[var(--muted)]">{t.privacy}</p>
      </section>

      <footer className="mt-auto pt-12 text-xs text-[var(--muted)]">{t.disclaimer}</footer>
    </div>
  );
}

interface VerdictProps {
  t: Messages;
  result: CheckResult;
  masked: boolean;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onReset: () => void;
}

const LEVEL_STYLE: Record<Level, { box: string; dot: string; icon: string }> = {
  red: { box: "border-[var(--red-line)] bg-[var(--red-bg)]", dot: "bg-[var(--red)]", icon: "!" },
  yellow: { box: "border-[var(--amber-line)] bg-[var(--amber-bg)]", dot: "bg-[var(--amber)]", icon: "?" },
  green: { box: "border-[var(--green-line)] bg-[var(--green-bg)]", dot: "bg-[var(--green)]", icon: "✓" },
};

function Verdict({ t, result, masked, headingRef, onReset }: VerdictProps) {
  const [copied, setCopied] = useState(false);
  const style = LEVEL_STYLE[result.level];
  const level = t.levels[result.level];
  const reasons = result.signals.filter((s) => s.severity !== "low" || result.level !== "green");

  async function share() {
    const text = t.shareText[result.level];
    const url = window.location.origin;
    try {
      if (navigator.share) {
        await navigator.share({ text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
    } catch {
      // user closed the share sheet — nothing to do
    }
  }

  return (
    <article className={`rounded-2xl border-2 p-5 sm:p-6 ${style.box}`}>
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className={`mt-1 flex size-8 shrink-0 items-center justify-center rounded-full text-lg font-bold text-white ${style.dot}`}
        >
          {style.icon}
        </span>
        <div>
          <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-bold tracking-tight outline-none">
            {level.title}
          </h2>
          <p className="mt-1 leading-relaxed">{level.lead}</p>
          {result.domains.length > 0 && (
            <p className="mt-2 font-mono text-sm text-[var(--muted)] break-all">{result.domains.join(" · ")}</p>
          )}
        </div>
      </div>

      {masked && <p className="mt-4 text-sm text-[var(--muted)]">{t.maskedNotice}</p>}

      {reasons.length > 0 && (
        <div className="mt-5">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">{t.reasonsTitle}</h3>
          <ul className="mt-2 space-y-2">
            {reasons.map((s) => (
              <li key={`${s.code}-${s.subject ?? ""}`} className="flex gap-2 leading-relaxed">
                <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-current opacity-60" />
                <span>{formatSignal(t.signals[s.code], s.detail)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-5">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">{t.actionsTitle}</h3>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5 leading-relaxed">
          {t.actions[result.level].map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ol>
      </div>

      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={() => void share()}
          className="rounded-xl bg-[var(--ink)] px-4 py-3 font-semibold text-[var(--on-ink)] hover:opacity-90"
        >
          {copied ? t.shareCopied : t.shareButton}
        </button>
        <button
          type="button"
          onClick={onReset}
          className="rounded-xl border border-[var(--line)] bg-[var(--card)] px-4 py-3 font-medium hover:bg-[var(--chip)]"
        >
          {t.checkAnother}
        </button>
      </div>
    </article>
  );
}

function errorText(t: Messages, error: ApiError | "empty"): string {
  if (error === "empty" || error === "invalid_input") return t.errors.empty;
  if (error === "too_long") return t.errors.tooLong;
  if (error === "rate_limited") return t.errors.rateLimited;
  return t.errors.generic;
}

function ShieldIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M12 2.5 4 5.5v6.2c0 4.7 3.4 8.6 8 9.8 4.6-1.2 8-5.1 8-9.8V5.5l-8-3Z" fill="var(--ink)" />
      <path d="m8.5 12.2 2.4 2.4 4.6-4.8" stroke="var(--on-ink)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
