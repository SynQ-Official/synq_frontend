"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { Printer } from "lucide-react";
import { familyApi } from "@/lib/family/api";
import { buildClinicalSummary, localDate } from "@/lib/family/logic";
import { Notice, SecondaryButton, useFamilyCopy } from "./FamilyShell";

type Summary = ReturnType<typeof buildClinicalSummary>;

/** Set on <html> only while this sheet prints, so other pages' print paths (window.print) are not affected. */
const PRINTING = "printing-clinical";

/**
 * Last 14 days as a plain print sheet for the follow-up visit. Only counts and methods: no journal text, no themes.
 * The sheet lives in document.body (portal), is hidden on screen, and is shown alone while `html.printing-clinical` is set.
 */
export function ClinicalSummaryPrint({ childId, firstName }: { childId: string; firstName: string | null }) {
  const { t, lang, dir } = useFamilyCopy();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const finish = useRef<(() => void) | null>(null);

  // Unmount while a print is pending: take the class and the listener away.
  useEffect(() => () => finish.current?.(), []);

  const print = (data: Summary) => {
    // flushSync commits the sheet to the DOM before printing, without an effect (StrictMode-safe: no double print).
    flushSync(() => setSummary(data));
    document.documentElement.classList.add(PRINTING);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const done = () => {
      window.removeEventListener("afterprint", done);
      clearTimeout(timer);
      document.documentElement.classList.remove(PRINTING);
      finish.current = null;
      setSummary(null);
    };
    finish.current = done;
    window.addEventListener("afterprint", done);
    try { window.print(); } catch { done(); return; }
    // print() blocks on desktop, so afterprint may already have finished this. Otherwise the fallback takes the sheet away.
    if (finish.current === done) timer = setTimeout(done, 8000);
  };

  const run = async () => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 13);
    const from = localDate(start);
    const to = localDate(end);
    setBusy(true);
    setFailed(false);
    try {
      const [report, methods] = await Promise.all([familyApi.report(childId, from, to), familyApi.methods(childId, from, to)]);
      print(buildClinicalSummary(report.data, methods.meta));
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <SecondaryButton onClick={() => void run()} disabled={busy} aria-busy={busy}>
          <Printer aria-hidden className="size-4" />{busy ? t.clinical.loading : t.clinical.button}
        </SecondaryButton>
        {failed && <Notice kind="error">{t.clinical.error}</Notice>}
      </div>

      {summary && createPortal(
        <section data-print-root dir={dir} className="hidden bg-white p-8 text-black">
          <h1 className="text-2xl font-bold">{t.clinical.title}{firstName ? `: ${firstName}` : ""}</h1>
          <p className="mt-2 text-sm">{t.clinical.period}: <span dir="ltr">{summary.from} – {summary.to}</span></p>
          <p className="text-sm">{t.clinical.generated}: <span dir="ltr">{new Date(summary.generatedAt).toLocaleString(lang === "ar" ? "ar" : "en")}</span></p>

          <PrintTable rows={[
            [t.clinical.days, summary.daysObserved],
            [t.clinical.sleepRange, summary.sleep.range ? <span dir="ltr">{summary.sleep.range.min} – {summary.sleep.range.max}</span> : t.clinical.noSleep],
            [t.clinical.sleepHours, summary.sleep.hours ?? "—"],
            [t.clinical.sleepQuality, summary.sleep.quality ?? "—"],
            [t.clinical.alerts, summary.flaggedForReview],
          ]} />

          <PrintBlock title={t.clinical.difficulties}>
            {summary.difficulties.length ? <PrintTable rows={summary.difficulties.map((d) => [t.difficulty[d.label] ?? d.label, `${d.count} ${t.clinical.count}`])} /> : <p className="text-sm">{t.clinical.none}</p>}
          </PrintBlock>

          <PrintBlock title={t.clinical.behaviours}>
            {summary.behaviors.length ? <PrintTable rows={summary.behaviors.map((b) => [t.behavior[b.label] ?? b.label, `${b.count} ${t.clinical.count}`])} /> : <p className="text-sm">{t.clinical.none}</p>}
          </PrintBlock>

          <PrintBlock title={t.clinical.methods}>
            <PrintTable rows={[
              [t.clinical.done, summary.methods.done],
              [t.clinical.partly, summary.methods.partly],
              [t.clinical.notToday, summary.methods.notToday],
            ]} />
          </PrintBlock>

          <p className="mt-8 text-xs">{t.clinical.private}</p>
          <p className="mt-2 text-xs">{summary.disclaimer}</p>
        </section>,
        document.body,
      )}
    </>
  );
}

function PrintBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-6">
      <h2 className="text-base font-bold">{title}</h2>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function PrintTable({ rows }: { rows: (string | number | React.ReactNode)[][] }) {
  return (
    <table className="w-full border-collapse text-sm">
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className="border-b border-black">
            <td className="py-1.5 pe-4">{row[0]}</td>
            <td className="py-1.5 text-end tabular-nums">{row[1]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
