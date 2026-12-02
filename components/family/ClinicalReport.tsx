"use client";

import { useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { FileText, Printer } from "lucide-react";
import { familyApi, type ClinicalReportData } from "@/lib/family/api";
import { localDate, reportRange } from "@/lib/family/logic";
import { Card, IconTile, LoadError, SecondaryButton, StatTile, useFamilyCopy, useLoad } from "./ui";

/** Set on <html> only while the report prints, so other pages' print paths are not affected (see globals.css). */
const PRINTING = "printing-clinical";

/** The four blocks for the follow-up visit, on screen and as a printed sheet (the browser saves it as PDF). */
export function ClinicalReport({ childId, firstName }: { childId: string; firstName: string | null }) {
  const { t, dir } = useFamilyCopy();
  const [days, setDays] = useState<14 | 30>(14);
  const range = reportRange(days, localDate());
  const report = useLoad(() => familyApi.clinicalReport(childId, range.from, range.to).then((r) => r.data), [childId, days]);
  const [printing, setPrinting] = useState(false);

  const print = () => {
    flushSync(() => setPrinting(true));
    document.documentElement.classList.add(PRINTING);
    const done = () => {
      window.removeEventListener("afterprint", done);
      document.documentElement.classList.remove(PRINTING);
      setPrinting(false);
    };
    window.addEventListener("afterprint", done);
    window.print();
  };

  const title = `${t.report.title}${firstName ? `: ${firstName}` : ""}`;
  return (
    <Card className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-3 text-lg font-medium"><IconTile icon={FileText} />{t.report.title}</h2>
        <div role="group" aria-label={t.report.period} className="flex flex-wrap gap-2">
          {([14, 30] as const).map((n) => <SecondaryButton key={n} type="button" aria-pressed={days === n} className={days === n ? "border-teal-700 bg-teal-50 text-teal-800" : undefined} onClick={() => setDays(n)}>{t.report.days(n)}</SecondaryButton>)}
          <SecondaryButton type="button" onClick={print} disabled={!report.data}><Printer aria-hidden className="size-4" />{t.report.print}</SecondaryButton>
        </div>
      </div>
      {report.error ? <LoadError error={report.error} retry={report.reload} /> : !report.data ? <p className="text-sm text-ink-muted">{t.loading}</p> : (
        <>
          <Blocks data={report.data} />
          {printing && createPortal(
            <section data-print-root dir={dir} className="hidden bg-white p-8 text-black">
              <h1 className="text-xl font-bold">{title}</h1>
              <p className="mb-4 text-sm"><span dir="ltr">{report.data.from} – {report.data.to}</span></p>
              <Blocks data={report.data} />
            </section>,
            document.body,
          )}
        </>
      )}
    </Card>
  );
}

function Blocks({ data }: { data: ClinicalReportData }) {
  const { t, lang } = useFamilyCopy();
  const { summary, series, criticalEvents, caregiver } = data;
  const or = (v: number | null, unit = "") => (v === null ? "—" : `${v}${unit}`);
  const stats = [
    { label: t.report.adherence, value: or(summary.adherence.percent, "%"), hint: t.report.reported(summary.adherence.daysReported) },
    { label: t.report.crisisDays, value: summary.crisis.days, hint: t.report.reported(summary.crisis.daysReported) },
    { label: t.report.sos, value: summary.sosCount, hint: "" },
    { label: t.report.sleep, value: or(summary.sleep.averageHours, " h"), hint: t.report.reported(summary.sleep.hoursDays) },
    { label: t.report.quality, value: or(summary.sleep.averageQuality, " / 5"), hint: t.report.reported(summary.sleep.qualityDays) },
  ];
  const time = (iso: string) => new Date(iso).toLocaleTimeString(lang === "ar" ? "ar" : "en", { hour: "2-digit", minute: "2-digit" });
  return (
    // Blocks are separated by a top border; no colour carries meaning on its own (the print sheet is black and white).
    <div className="divide-y divide-line [&>*]:py-5 print:[&>*]:py-3 [&>*:first-child]:pt-0">
      <section aria-label={t.report.summary}>
        <h3 className="text-sm font-semibold">{t.report.summary}</h3>
        <dl className="mt-3 grid grid-cols-2 gap-2.5 text-sm sm:grid-cols-3 lg:grid-cols-5 print:grid-cols-5">
          {stats.map((s) => <StatTile key={s.label} label={s.label} value={s.value} hint={s.hint} />)}
        </dl>
      </section>
      <section aria-label={t.report.chart}>
        <h3 className="text-sm font-semibold">{t.report.chart}</h3>
        <Chart series={series} />
      </section>
      <section aria-label={t.report.events}>
        <h3 className="text-sm font-semibold">{t.report.events}</h3>
        {criticalEvents.length === 0 ? <p className="mt-1 text-sm text-ink-muted">{t.report.noEvents}</p> : (
          <ol className="mt-2 space-y-2 text-sm">
            {criticalEvents.map((e) => (
              <li key={e.date} className="break-inside-avoid rounded-lg border border-line p-3">
                <p><span dir="ltr">{e.date}</span> · {t.report.intensity}: {or(e.crisisIntensity, " / 5")}</p>
                {e.sos.map((s) => <p key={s.openedAt}>SOS <span dir="ltr">{time(s.openedAt)}</span>{s.durationSec !== null ? ` · ${t.report.minutes(Math.max(1, Math.round(s.durationSec / 60)))}` : ""}{s.alerted ? ` · ${t.report.alerted}` : ""}</p>)}
                {e.notes.map((n, i) => <p key={i} dir="auto" className="mt-1 whitespace-pre-wrap">{n}</p>)}
              </li>
            ))}
          </ol>
        )}
      </section>
      <section aria-label={t.report.caregiver}>
        <h3 className="text-sm font-semibold">{t.report.caregiver}</h3>
        {!caregiver.shared ? <p className="mt-1 text-sm text-ink-muted">{t.report.notShared}</p>
          : !caregiver.latest ? <p className="mt-1 text-sm text-ink-muted">{t.me.support.notEnough}</p> : (
            <>
              <p className="mt-1 text-sm">{t.me.support.band[BAND[caregiver.latest.band]]}</p>
              <meter className="mt-1 h-3 w-full max-w-xs" min={0} max={4} low={2} high={3} optimum={0} value={LEVEL[caregiver.latest.band]} aria-label={t.report.caregiver} />
            </>
          )}
      </section>
      <p className="text-xs text-ink-muted">{t.report.disclaimer}</p>
    </div>
  );
}

const BAND = { UNKNOWN: "unknown", OK: "steady", WATCH: "watch", FATIGUED: "heavy", EXHAUSTED: "veryHeavy" } as const;
const LEVEL = { UNKNOWN: 0, OK: 1, WATCH: 2, FATIGUED: 3, EXHAUSTED: 4 } as const;
const W = 640;
const H = 180;

/** Sleep hours (line, 0-14) over crisis intensity (bars, 0-5). A missing day is a gap, never a zero. */
function Chart({ series }: { series: ClinicalReportData["series"] }) {
  const { t } = useFamilyCopy();
  const step = (W - 60) / series.length;
  const x = (i: number) => 30 + step * i + step / 2;
  const hoursY = (h: number) => H - 20 - (Math.min(h, 14) / 14) * (H - 40);
  const path = series.map((d, i) => (d.sleepHours === null ? "" : `${i > 0 && series[i - 1].sleepHours !== null ? "L" : "M"}${x(i)} ${hoursY(d.sleepHours)}`)).join(" ");
  return (
    <figure dir="ltr" className="mt-2">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-h-64" role="img" aria-label={t.report.chart}>
        <line x1={30} y1={H - 20} x2={W - 30} y2={H - 20} stroke="#cbd5e1" />
        {series.map((d, i) => d.crisisIntensity ? <rect key={d.date} x={x(i) - step * 0.3} width={step * 0.6} y={H - 20 - (d.crisisIntensity / 5) * (H - 40)} height={(d.crisisIntensity / 5) * (H - 40)} fill="#fca5a5" /> : null)}
        <path d={path} fill="none" stroke="#0f5c5c" strokeWidth={2.5} />
        {series.map((d, i) => d.sleepHours !== null ? <circle key={d.date} cx={x(i)} cy={hoursY(d.sleepHours)} r={3} fill="#0f5c5c" /> : null)}
        {series.map((d, i) => d.sosCount ? <text key={d.date} x={x(i)} y={14} textAnchor="middle" fontSize={11} fill="#b91c1c">SOS</text> : null)}
        <text x={4} y={24} fontSize={11} fill="#0f5c5c">14h</text>
        <text x={W - 24} y={24} fontSize={11} fill="#b91c1c">5</text>
        <text x={30} y={H - 5} fontSize={11} fill="#475569">{series[0]?.date}</text>
        <text x={W - 30} y={H - 5} textAnchor="end" fontSize={11} fill="#475569">{series[series.length - 1]?.date}</text>
      </svg>
      <figcaption className="flex flex-wrap gap-4 text-xs text-ink-muted"><span><span aria-hidden className="me-1 inline-block h-0.5 w-4 bg-teal-700 align-middle print:[print-color-adjust:exact]" />{t.report.sleep}</span><span><span aria-hidden className="me-1 inline-block size-3 bg-[#fca5a5] align-middle print:[print-color-adjust:exact]" />{t.report.intensity}</span></figcaption>
      {/* The wrapper hides it: a table ignores sr-only's 1px width and widens a phone screen. */}
      <div className="sr-only">
        <table>
          <tbody>{series.map((d) => <tr key={d.date}><th>{d.date}</th><td>{t.report.sleep}: {d.sleepHours ?? "—"}</td><td>{t.report.intensity}: {d.crisisIntensity ?? "—"}</td></tr>)}</tbody>
        </table>
      </div>
    </figure>
  );
}
