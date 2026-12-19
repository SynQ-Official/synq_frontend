"use client";

import { useEffect, useState } from "react";
import { History } from "lucide-react";
import { EmptyState, ErrorState, GlassCard, Skeleton } from "@/components/patient/ui/primitives";
import { Button } from "@/components/ui/button";
import { LogoSpinner } from "@/components/shared/LogoLoader";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePatientCopy } from "@/hooks/usePatientCopy";
import { accountApi, type AccessHistoryEntry, type AccessHistoryPage } from "@/lib/api/patient";
import { accessLabel } from "@/lib/patient/access-history";
import { formatDay } from "@/lib/patient/format";

const PAGE_SIZE = 20;

/**
 * The clinician accesses to the patient's data (last 90 days, newest first), one page at a time. The API's pages are
 * read in order, so a "show more" appends the next page and skips any entry already shown.
 */
export function AccessHistory() {
  const copy = usePatientCopy();
  const s = copy.settings.access;
  const [attempt, setAttempt] = useState(0);
  const [page, setPage] = useState<AccessHistoryPage | null>(null);
  const [items, setItems] = useState<AccessHistoryEntry[]>([]);
  const [failed, setFailed] = useState(false);
  const [more, setMore] = useState<"idle" | "loading" | "error">("idle");

  useEffect(() => {
    let live = true;
    accountApi.accessHistory(1, PAGE_SIZE).then(
      (answer) => {
        if (!live) return;
        setPage(answer);
        setItems(answer.data);
      },
      () => {
        if (live) setFailed(true);
      },
    );
    return () => {
      live = false;
    };
  }, [attempt]);

  function retry() {
    setFailed(false);
    setPage(null);
    setAttempt((n) => n + 1);
  }

  async function loadMore() {
    if (!page?.hasNext || more === "loading") return;
    setMore("loading");
    try {
      const answer = await accountApi.accessHistory(page.page + 1, PAGE_SIZE);
      setItems((current) => {
        const shown = new Set(current.map((entry) => entry.id));
        return [...current, ...answer.data.filter((entry) => !shown.has(entry.id))];
      });
      setPage(answer);
      setMore("idle");
    } catch {
      setMore("error");
    }
  }

  if (failed) return <ErrorState onRetry={retry} />;
  if (!page) return <Skeleton className="h-40" />;

  return (
    <GlassCard as="section" aria-label={s.title}>
      <p className="mb-4 text-sm leading-relaxed text-muted-foreground">{s.intro}</p>
      {items.length === 0 ? (
        <EmptyState title={s.empty} />
      ) : (
        <ul className="divide-y divide-line">
          {items.map((entry) => <AccessRow key={entry.id} entry={entry} />)}
        </ul>
      )}
      {page.hasNext && (
        <div className="mt-5 flex flex-col items-center gap-3">
          <Button variant="outline" disabled={more === "loading"} onClick={() => void loadMore()}>
            {more === "loading" && <LogoSpinner size={18} />}
            {more === "loading" ? s.moreLoading : s.more}
          </Button>
          {more === "error" && <ErrorState onRetry={() => void loadMore()} />}
        </div>
      )}
    </GlassCard>
  );
}

function AccessRow({ entry }: { entry: AccessHistoryEntry }) {
  const copy = usePatientCopy();
  const s = copy.settings.access;
  const { language } = useLanguage();
  const name = `${entry.clinician.firstName} ${entry.clinician.lastName}`.trim();
  return (
    <li className="flex items-start gap-3.5 py-4">
      <span className="stat-tile size-10 shrink-0"><History className="size-[1.125rem]" aria-hidden /></span>
      <div className="min-w-0 flex-1" dir="auto">
        <p className="text-sm text-ink">{accessLabel(s.actions, entry.action)}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{name ? `${name} · ` : ""}{accessLabel(s.roles, entry.clinician.role)}</p>
      </div>
      <time dateTime={entry.at} className="shrink-0 text-end text-xs text-muted-foreground">
        {formatDay(entry.at, language, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
      </time>
    </li>
  );
}
