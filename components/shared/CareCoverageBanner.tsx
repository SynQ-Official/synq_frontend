import { EmergencyNumbers } from "@/components/help/EmergencyNumbers";
import { ResourceRow } from "@/components/patient/ui/SupportCard";
import { coverageCopy, coverageLine, coverageView, type CareCoverage, type CoverageSurface } from "@/lib/care-coverage";
import type { Lang } from "@/lib/i18n/config";

/**
 * Shown only while a clinician is away: who covers, when, and emergency lines. The emergency block is always present:
 * the API's own lines when it sends some, else the full national list from config (never an empty "call" block).
 */
export function CareCoverageBanner({ coverage, language, surface = "patient" }: { coverage: CareCoverage | null | undefined; language: Lang; surface?: CoverageSurface }) {
  const view = coverageView(coverage);
  if (!view) return null;
  const copy = coverageCopy[language];
  return (
    <section aria-labelledby="care-coverage-title" className="rounded-2xl border border-teal-200 bg-teal-50/70 p-5 text-start">
      <h2 id="care-coverage-title" className="text-base font-medium text-ink">{copy.title}</h2>
      <p className="mt-1 text-sm leading-6 text-ink-soft">{surface === "family" ? copy.leadChild : copy.lead}</p>
      <ul className="mt-4 space-y-3">
        {view.absences.map((absence, index) => {
          const line = coverageLine(absence, language, surface);
          return (
            <li key={`${index}-${absence.startsAt}-${absence.endsAt}`} className="rounded-xl bg-white/80 px-4 py-3">
              <p className="font-medium text-ink">{line.who}</p>
              <p className="mt-0.5 text-sm text-ink-soft">{line.dates}</p>
              <p className="mt-0.5 text-sm text-ink-soft">{line.relay}</p>
            </li>
          );
        })}
      </ul>
      <div className="mt-4">
        <h3 className="text-sm font-medium text-teal-900">{copy.emergency}</h3>
        <p className="mt-0.5 text-sm text-ink-soft">{copy.emergencyLead}</p>
        {view.resources.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {view.resources.map((resource, index) => <ResourceRow key={`${index}-${resource}`} resource={resource} labels={copy} />)}
          </ul>
        ) : (
          <div className="mt-3"><EmergencyNumbers language={language} headingLevel={3} /></div>
        )}
      </div>
    </section>
  );
}
