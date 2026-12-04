"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft, ArrowRight, BookOpen, Check, HeartPulse, Info, Lock, Moon, PencilLine, Pill, Plus, Sparkles, Target,
  TrendingUp, Trash2, Zap,
} from "lucide-react";
import { SparkCard } from "@/components/patient/home/SparkCard";
import { LuminaLogo } from "@/components/patient/ui/LuminaLogo";
import { ErrorState, Skeleton } from "@/components/patient/ui/primitives";
import { MoodPicker } from "@/components/patient/ui/MoodPicker";
import { MoodEmoji } from "@/components/patient/ui/MoodEmoji";
import { ScaleSlider } from "@/components/patient/ui/ScaleSlider";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api/client";
import { careApi } from "@/lib/api/patient";
import { hasSpark, type Checkin, type CheckinGoal, type GoalStatus, type IntakeStatus, type Medication, type MedicationIntake } from "@/lib/api/patient-types";
import { useSetGoalStatus, useSubmitCheckin, useTodayCheckin, useTodayDoses, useTodayStatus } from "@/hooks/patient/useCheckin";
import { useMedications } from "@/hooks/patient/useCare";
import { invalidatePatientData } from "@/hooks/usePatientResource";
import {
  doseAnswers, doseTime, dueMedications, recordDoses, repeatClosedBy, showRepeatYesterday, stepMedicines, type DoseAnswer,
} from "@/lib/patient/checkin-repeat";
import { checkinPayload, isRepairMode } from "@/lib/patient/checkin-repair";
import { localDay } from "@/lib/patient/format";
import { usePatient } from "@/hooks/patient/usePatient";
import { crisisSupport } from "@/lib/patient/support";
import { usePatientCopy } from "@/hooks/usePatientCopy";
import { useLanguage } from "@/contexts/LanguageContext";
import { fill } from "@/lib/i18n/patient";
import { moodForLevel, type MoodLevel } from "@/lib/patient/moods";
import { EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { LogoSpinner } from "@/components/shared/LogoLoader";
import { RatingRow } from "@/components/patient/lumina/RatingRow";
import { useLuminaFeedback, useLuminaToday } from "@/hooks/patient/useLumina";
import { checkinSubjectKey, introText, promptTitle } from "@/lib/patient/lumina";

type StepKey = "mood" | "energy" | "focus" | "sleep" | "medication" | "goals";
type Answers = { mood?: number; energy?: number; focus?: number; sleepHours?: number };
type Step = { key: StepKey; required: boolean };

/** The questions in the order they are asked. Medication (only with medicines) and goals are optional. */
const STEPS: Step[] = [
  { key: "mood", required: true },
  { key: "energy", required: true },
  { key: "focus", required: true },
  { key: "sleep", required: true },
  { key: "medication", required: false },
  { key: "goals", required: false },
];

/** The medication question is asked only when the patient has at least one active medicine. */
const stepsFor = (hasMedicines: boolean): Step[] => (hasMedicines ? STEPS : STEPS.filter((step) => step.key !== "medication"));

/** Repair mode drops focus and goals; the optional medicine question stays (skippable). */
const repairStepsFor = (hasMedicines: boolean): Step[] => stepsFor(hasMedicines).filter((step) => step.key !== "focus" && step.key !== "goals");

const DOSE_OPTIONS: { status: IntakeStatus; copy: "taken" | "missed" | "skipped" }[] = [
  { status: "TAKEN", copy: "taken" },
  { status: "MISSED", copy: "missed" },
  { status: "SKIPPED", copy: "skipped" },
];

const MAX_GOALS = 3;
const GOAL_MAX_LENGTH = 120;

const STEP_ICON: Record<StepKey, typeof Zap> = { mood: HeartPulse, energy: Zap, focus: Target, sleep: Moon, medication: Pill, goals: Check };

const VALUE_ICONS = [TrendingUp, Sparkles, Lock];

const GOAL_STATUSES: Exclude<GoalStatus, "PENDING">[] = ["COMPLETED", "PARTIAL", "MISSED"];

function seedFrom(checkin: Checkin | null): { answers: Answers; touched: Set<StepKey>; goals: string[] } {
  if (!checkin) return { answers: {}, touched: new Set(), goals: [] };
  // A focus-less check-in (repair mode) stays unanswered: it is never prefilled with null.
  const focus = checkin.focus ?? undefined;
  return {
    answers: { mood: checkin.mood, energy: checkin.energy, focus, sleepHours: checkin.sleepHours },
    touched: new Set<StepKey>(focus === undefined ? ["mood", "energy", "sleep"] : ["mood", "energy", "focus", "sleep"]),
    goals: checkin.goals.map((goal) => goal.title),
  };
}

/** Goals can be replaced only while none of them has been resolved during the day. */
const goalsLocked = (checkin: Checkin | null) => Boolean(checkin?.goals.some((goal) => goal.status !== "PENDING"));

/**
 * The daily check-in: one calm question at a time — mood, energy and focus (1–5), last night's sleep,
 * and up to three goals for the day. The mood the patient picks re-colours the whole space (the
 * stage's light and the brand ramp inside it), and they can change it at any point.
 */
export function CheckinFlow() {
  const today = useTodayCheckin();
  const status = useTodayStatus();
  const medicines = useMedications();
  const doses = useTodayDoses();
  // Held here, above the key below: saving refetches today's check-in, which remounts the stepper.
  const [result, setResult] = useState<{ checkin: Checkin; crisis: boolean; doses: DoseAnswer[] } | null>(null);

  if (result) return <CheckinResultView checkin={result.checkin} showSpark={!result.crisis} doses={result.doses} />;
  if (today.error && today.data === undefined) return <ErrorState onRetry={() => void today.refresh()} />;
  if (today.data === undefined) return <CheckinSkeleton />;
  // A failed medicine read leaves the question out: it never holds the check-in back.
  if ((medicines.data === undefined && !medicines.error) || (doses.data === undefined && !doses.error)) return <CheckinSkeleton />;
  // The repair decision waits for today's status; a failed status means the normal flow.
  if (status.data === undefined && !status.error) return <CheckinSkeleton />;

  // Remounted per saved check-in so a stale answer set never leaks across days.
  return (
    <CheckinStepper
      key={today.data?.id ?? "new"}
      saved={today.data}
      onSaved={setResult}
      medicines={stepMedicines(medicines.data ?? [], doses.data, localDay())}
      doses={doses.data ?? []}
      canRepeat={status.data?.canRepeatYesterday === true}
      repair={isRepairMode(status.data?.lastCheckinDate)}
    />
  );
}

function CheckinSkeleton() {
  return (
    <div className="lm-mood-stage grid gap-6 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-5"><Skeleton className="h-3 w-full" /><Skeleton className="h-16 w-2/3" /><Skeleton className="h-36" /><Skeleton className="h-11 w-40" /></div>
      <div className="hidden space-y-4 lg:block"><Skeleton className="h-24" /><Skeleton className="h-48" /></div>
    </div>
  );
}

/** The light and colours of the chosen mood, around everything the check-in shows. */
function MoodStage({ mood, children, className }: { mood: MoodLevel | null; children: ReactNode; className?: string }) {
  return (
    <div data-mood={mood?.level ?? 3} className={cn("lm-mood-stage", className)}>
      {children}
    </div>
  );
}

function CheckinStepper({ saved, onSaved, medicines, doses, canRepeat, repair }: {
  saved: Checkin | null;
  onSaved: (done: { checkin: Checkin; crisis: boolean; doses: DoseAnswer[] }) => void;
  medicines: Medication[];
  doses: MedicationIntake[];
  canRepeat: boolean;
  /** The patient came back after a gap: the short path, unless they choose the full check-in. */
  repair: boolean;
}) {
  const copy = usePatientCopy();
  const { direction } = useLanguage();
  const reduce = useReducedMotion();
  const { submit, repeatYesterday, isSubmitting, error, clearError } = useSubmitCheckin();
  const lumina = useLuminaToday();

  const seed = useMemo(() => seedFrom(saved), [saved]);
  const [answers, setAnswers] = useState<Answers>(seed.answers);
  const [touched, setTouched] = useState<Set<StepKey>>(seed.touched);
  const [goals, setGoals] = useState<string[]>(seed.goals);
  const [dosesAnswered, setDosesAnswered] = useState<Record<string, IntakeStatus>>({});
  const [index, setIndex] = useState(0);
  const [heading, setHeading] = useState(1); // 1 = moving forward, -1 = back
  const [editing, setEditing] = useState(false);
  const [started, setStarted] = useState(false);
  // Latched when the stepper starts: a refreshed status never flips the path mid-check-in.
  const [repairing, setRepairing] = useState(() => repair && !saved);
  // A new full check-in answers focus; an edit keeps it optional, since a focus-less check-in has none to show.
  const focusNeeded = !saved && !repairing;
  const steps = (repairing ? repairStepsFor(medicines.length > 0) : stepsFor(medicines.length > 0)).map((step) => (step.key === "focus" ? { ...step, required: focusNeeded } : step));
  const askedDoses = dueMedications(medicines, doses, localDay());
  const dosesDone = askedDoses.length === 0 || Object.keys(dosesAnswered).length > 0;
  const item = steps[index];
  const last = index === steps.length - 1;
  const sign = direction === "rtl" ? -1 : 1;
  const mood = moodForLevel(answers.mood);
  const locked = goalsLocked(saved);

  if (saved && !editing) return <AlreadyDone checkin={saved} onEdit={() => { setEditing(true); setStarted(true); }} />;
  if (!started) {
    // A refusal of "same as yesterday" hides the button; the patient is not told why.
    const showRepeat = showRepeatYesterday({ canRepeatYesterday: canRepeat, closed: repeatClosedBy(error) });
    return (
      <StartCard
        onBegin={() => setStarted(true)}
        steps={steps}
        repeat={showRepeat ? { busy: isSubmitting, onRepeat: () => void repeatNow() } : null}
        failed={error !== null && !repeatClosedBy(error)}
        onFull={repairing ? () => setRepairing(false) : null}
      />
    );
  }

  const answered = item.key === "goals"
    ? goals.some((title) => title.trim())
    : item.key === "medication" ? dosesDone : touched.has(item.key);
  const ready = answers.mood !== undefined && answers.energy !== undefined && answers.sleepHours !== undefined && (!focusNeeded || answers.focus !== undefined);

  /** A tap on the pressed option clears it (null). */
  function answerDose(medicationId: string, status: IntakeStatus | null) {
    clearError();
    setDosesAnswered((current) => {
      const next = { ...current };
      if (status === null) delete next[medicationId];
      else next[medicationId] = status;
      return next;
    });
  }

  async function repeatNow() {
    const done = await repeatYesterday();
    if (done) onSaved({ checkin: done.checkin, crisis: crisisSupport({ support: done.support }) !== null, doses: [] });
  }

  function set(key: StepKey, patch: Partial<Answers>) {
    clearError();
    setAnswers((current) => ({ ...current, ...patch }));
    setTouched((current) => new Set(current).add(key));
  }

  async function finish() {
    if (!ready) return;
    const titles = goals.map((title) => title.trim()).filter(Boolean).slice(0, MAX_GOALS);
    // Goals are left out in repair mode, and when already being resolved: the backend refuses to replace them (409).
    const payload = checkinPayload(
      { mood: answers.mood as number, energy: answers.energy as number, focus: answers.focus, sleepHours: answers.sleepHours as number },
      repairing || locked ? null : titles.map((title) => ({ title })),
    );
    const done = await submit(payload);
    if (!done) return;
    // Only answers for medicines still due today are sent; the result view posts them and says so if one fails.
    onSaved({ checkin: done.checkin, crisis: crisisSupport({ support: done.support }) !== null, doses: doseAnswers(dosesAnswered, askedDoses) });
  }

  function go(step: number) {
    setHeading(step > index ? 1 : -1);
    setIndex(Math.max(0, Math.min(steps.length - 1, step)));
  }

  const q = copy.checkin.q[item.key];
  const title = item.key === "goals" || item.key === "medication" ? q.title : promptTitle(copy, item.key, lumina.data?.checkin.prompts[item.key]);
  const progress = ((index + (answered ? 1 : 0)) / steps.length) * 100;
  const missingRequired = !ready;

  return (
    <MoodStage mood={mood} className="grid lg:grid-cols-[minmax(0,1fr)_21rem]">
      <section aria-label={copy.checkin.title} className="flex min-w-0 flex-col p-5 sm:p-8">
        <div className="mb-6 flex items-center justify-between gap-3">
          <p className="text-xs font-medium text-ink-muted" aria-live="polite">{fill(copy.checkin.step, { a: index + 1, b: steps.length })}</p>
          <div className="h-1.5 w-32 overflow-hidden rounded-full bg-ink/10 sm:w-56" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
            <motion.div className="h-full rounded-full bg-gradient-to-r from-teal-400 to-teal-700 rtl:bg-gradient-to-l" animate={{ width: `${progress}%` }} transition={{ duration: reduce ? 0 : 0.5, ease: EASE_OUT }} />
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false} custom={heading}>
          <motion.div
            key={item.key}
            custom={heading}
            initial={{ opacity: 0, x: reduce ? 0 : 28 * heading * sign }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: reduce ? 0 : -28 * heading * sign }}
            transition={{ duration: reduce ? 0 : 0.28, ease: EASE_OUT }}
            className="flex-1"
          >
            <span className="stat-tile mb-4 size-11">{(() => { const Icon = STEP_ICON[item.key]; return <Icon className="size-5" aria-hidden />; })()}</span>
            <h2 className="text-[clamp(1.375rem,1.1rem+1vw,1.875rem)]  leading-snug tracking-tight text-ink">{title}</h2>
            {item.key === "mood" && <p className="mt-1.5 text-sm text-ink-soft">{copy.checkin.companion.pickMood}</p>}

            <div className="mt-7">
              {item.key === "mood" && (
                <>
                  <MoodPicker
                    value={answers.mood !== undefined ? answers.mood * 2 : null}
                    onChange={(score) => set("mood", { mood: score / 2 })}
                    labels={copy.checkin.moods}
                    ariaLabel={title}
                  />
                  <AnimatePresence mode="wait">
                    {mood && (
                      <motion.p
                        key={mood.level}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="mt-4 text-center text-xs font-medium text-teal-700"
                      >
                        {copy.moods.levels[mood.level - 1].tone}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </>
              )}
              {item.key === "sleep" && (
                <ScaleSlider
                  value={answers.sleepHours ?? 7}
                  onChange={(value) => set("sleep", { sleepHours: value })}
                  min={0}
                  max={24}
                  step={0.5}
                  ariaLabel={title}
                  format={(value) => `${value}${copy.checkin.q.sleep.unit}`}
                />
              )}
              {(item.key === "energy" || item.key === "focus") && (
                <ScaleSlider
                  value={answers[item.key] ?? 3}
                  onChange={(value) => set(item.key, { [item.key]: value })}
                  min={1}
                  max={5}
                  ariaLabel={title}
                  format={(value) => `${value}/5`}
                  lowLabel={copy.checkin.q[item.key].low}
                  highLabel={copy.checkin.q[item.key].high}
                />
              )}
              {item.key === "medication" && <MedicationQuestions medicines={medicines} doses={doses} answers={dosesAnswered} onAnswer={answerDose} />}
              {item.key === "goals" && <GoalInputs goals={goals} onChange={(next) => { clearError(); setGoals(next); }} locked={locked} />}
              {item.key === "sleep" && <p className="mt-3 text-center text-xs text-muted-foreground">{copy.checkin.q.sleep.hint}</p>}
            </div>

            <p className="mt-7 flex items-start gap-2 rounded-xl bg-white/60 px-3.5 py-2.5 text-xs leading-relaxed text-teal-800">
              <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              <span><span className="">{copy.checkin.why}: </span>{q.why}</span>
            </p>
          </motion.div>
        </AnimatePresence>

        {error && !repeatClosedBy(error) && (
          <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error instanceof ApiError && error.code === "GOALS_ALREADY_TRACKED" ? copy.checkin.goalsTracked : copy.checkin.error}
          </p>
        )}

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
          <Button variant="ghost" onClick={() => go(index - 1)} disabled={index === 0 || isSubmitting}>
            <ArrowLeft className="rtl:-scale-x-100" aria-hidden />{copy.checkin.back}
          </Button>
          <div className="flex items-center gap-2">
            {!item.required && !answered && !last && (
              <Button variant="ghost" onClick={() => go(index + 1)}>{copy.checkin.skip}</Button>
            )}
            {last ? (
              <Button size="lg" onClick={() => void finish()} disabled={isSubmitting || missingRequired}>
                {isSubmitting ? <LogoSpinner size={18} /> : <Check aria-hidden />}
                {isSubmitting ? copy.checkin.saving : copy.checkin.finish}
              </Button>
            ) : (
              <Button size="lg" onClick={() => go(index + 1)} disabled={!answered}>
                {copy.checkin.next}<ArrowRight className="rtl:-scale-x-100" aria-hidden />
              </Button>
            )}
          </div>
        </div>
        {last && missingRequired && <p className="mt-3 text-end text-xs text-muted-foreground">{copy.checkin.answerFirst}</p>}
      </section>

      <CompanionPanel mood={mood}>
        <ol className="space-y-1.5" aria-label={copy.checkin.companion.path}>
          {steps.map((entry, position) => {
            const Icon = STEP_ICON[entry.key];
            const done = entry.key === "goals" ? goals.some((title) => title.trim()) : entry.key === "medication" ? dosesDone : touched.has(entry.key);
            const current = position === index;
            const reachable = done || position <= index;
            return (
              <li key={entry.key}>
                <button
                  type="button"
                  onClick={() => reachable && go(position)}
                  disabled={!reachable}
                  aria-current={current ? "step" : undefined}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-start text-sm transition-colors focus-visible:outline-2 focus-visible:outline-teal-500 disabled:cursor-default",
                    current ? "bg-white/85 shadow-xs" : reachable && "hover:bg-white/50",
                  )}
                >
                  <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full border", done ? "border-teal-200 bg-teal-100 text-teal-700" : current ? "border-transparent bg-teal-600 text-white" : "border-line-strong bg-white/60 text-ink-subtle")}>
                    {done && !current ? <Check className="size-3.5" aria-hidden /> : <Icon className="size-3.5" aria-hidden />}
                  </span>
                  <span className={cn("min-w-0 flex-1 truncate", current ? " text-ink" : "text-ink-soft")}>{copy.checkin.steps[entry.key]}</span>
                  <span className="shrink-0 text-xs tabular-nums text-ink-muted">
                    {done ? answerText(entry.key, answers, goals, copy) : current ? "" : copy.checkin.companion.upcoming}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </CompanionPanel>
    </MoodStage>
  );
}

function answerText(key: StepKey, answers: Answers, goals: string[], copy: ReturnType<typeof usePatientCopy>): string {
  switch (key) {
    case "mood": { const level = moodForLevel(answers.mood); return level ? copy.moods.levels[level.level - 1].name : ""; }
    case "sleep": return answers.sleepHours === undefined ? "" : `${answers.sleepHours}${copy.checkin.q.sleep.unit}`;
    case "goals": return String(goals.filter((title) => title.trim()).length);
    case "medication": return "";
    default: return answers[key] === undefined ? "" : `${answers[key]}/5`;
  }
}

/** One line per active medicine: a question while no dose is logged today, and the logged state after. */
function MedicationQuestions({ medicines, doses, answers, onAnswer }: {
  medicines: Medication[];
  doses: MedicationIntake[];
  answers: Record<string, IntakeStatus>;
  onAnswer: (medicationId: string, status: IntakeStatus | null) => void;
}) {
  const copy = usePatientCopy();
  const q = copy.checkin.q.medication;
  const loggedStatus = new Map(doses.map((dose) => [dose.medicationId, dose.status]));

  return (
    <ul className="space-y-2.5">
      {medicines.map((medicine) => {
        const label = [medicine.name, medicine.dosage].filter(Boolean).join(" · ");
        const logged = loggedStatus.get(medicine.id);
        const loggedOption = DOSE_OPTIONS.find((option) => option.status === logged);
        return (
          <li key={medicine.id} className="rounded-2xl bg-white/70 px-4 py-3">
            <p dir="auto" className="text-sm font-medium text-ink">{label}</p>
            {logged !== undefined ? (
              <p className="mt-1 text-xs text-teal-700">{loggedOption ? `${q[loggedOption.copy]} · ${q.logged}` : q.logged}</p>
            ) : (
              <>
                <div role="group" aria-label={label} className="mt-2.5 flex flex-wrap gap-2">
                  {DOSE_OPTIONS.map((option) => (
                    <Button
                      key={option.status}
                      type="button"
                      size="sm"
                      variant={answers[medicine.id] === option.status ? "default" : "outline"}
                      aria-pressed={answers[medicine.id] === option.status}
                      // A second tap on the pressed option clears the answer.
                      onClick={() => onAnswer(medicine.id, answers[medicine.id] === option.status ? null : option.status)}
                    >
                      {q[option.copy]}
                    </Button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">{q.notYet}</p>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Up to three short goals for the day. Each is a plain line of text. */
function GoalInputs({ goals, onChange, locked }: { goals: string[]; onChange: (next: string[]) => void; locked: boolean }) {
  const copy = usePatientCopy();
  const g = copy.checkin.q.goals;
  const rows = goals.length ? goals : [""];

  if (locked) {
    return <p className="rounded-xl bg-white/60 px-3.5 py-3 text-sm text-ink-soft">{copy.checkin.goalsTracked}</p>;
  }

  return (
    <div className="space-y-2.5">
      {rows.map((title, position) => (
        <div key={position} className="flex items-center gap-2">
          <input
            value={title}
            onChange={(event) => onChange(rows.map((row, at) => (at === position ? event.target.value : row)))}
            placeholder={g.placeholder}
            aria-label={fill(g.label, { n: position + 1 })}
            maxLength={GOAL_MAX_LENGTH}
            dir="auto"
            className="min-h-11 min-w-0 flex-1 rounded-2xl border border-white/80 bg-white/75 px-4 text-sm text-ink outline-none placeholder:text-muted-foreground focus:border-teal-400"
          />
          {rows.length > 1 && (
            <Button type="button" variant="ghost" size="icon" aria-label={g.remove} onClick={() => onChange(rows.filter((_, at) => at !== position))}>
              <Trash2 aria-hidden />
            </Button>
          )}
        </div>
      ))}
      {rows.length < MAX_GOALS && (
        <Button type="button" variant="outline" size="sm" onClick={() => onChange([...rows, ""])}>
          <Plus aria-hidden />{g.add}
        </Button>
      )}
      <p className="text-xs text-muted-foreground">{fill(g.hint, { n: MAX_GOALS })}</p>
    </div>
  );
}

/**
 * The side of the check-in: a line that follows the mood they chose, the path through today's
 * questions, and why the minute is worth it.
 */
function CompanionPanel({ mood, children }: { mood: MoodLevel | null; children?: ReactNode }) {
  const copy = usePatientCopy();
  const status = useTodayStatus();
  const c = copy.checkin.companion;
  // Only a first-ever check-in (the server says null) gets the first-look line; an unknown answer keeps the default.
  const intro = status.data?.lastCheckinDate === null ? "FIRST_CHECKIN" : "DEFAULT";
  const line = mood ? copy.moods.levels[mood.level - 1].note : copy.checkin.intro[intro];
  return (
    <aside aria-label={c.title} className="flex flex-col gap-5 border-t border-white/70 bg-white/35 p-5 sm:p-6 lg:border-s lg:border-t-0">
      <div className="flex items-center gap-3">
        <LuminaLogo size={44} presence />
        <div className="min-w-0">
          <p className="text-sm  text-ink">{c.title}</p>
          {mood && <p className="text-xs text-ink-muted">{copy.moods.label}: <MoodEmoji level={mood} className="align-[-0.15em] text-base" /> {copy.moods.levels[mood.level - 1].name}</p>}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.p key={line} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className="lm-bubble-lumina px-4 py-3 text-sm leading-relaxed text-ink" dir="auto">
          {line}
        </motion.p>
      </AnimatePresence>
      {children && (
        <div>
          <p className="mb-2 text-xs font-medium text-ink-muted">{c.path}</p>
          {children}
        </div>
      )}
      <div className="mt-auto">
        <p className="mb-2 text-xs font-medium text-ink-muted">{c.valueTitle}</p>
        <ul className="space-y-2">
          {c.value.map((text, index) => {
            const Icon = VALUE_ICONS[index] ?? Sparkles;
            return (
              <li key={text} className="flex items-start gap-2.5 text-xs leading-relaxed text-ink-soft">
                <Icon className="mt-0.5 size-3.5 shrink-0 text-teal-600" aria-hidden />{text}
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}

/** Before the first question: what today's check-in covers, how long it takes and why it is worth doing. */
function StartCard({ onBegin, steps, repeat, failed, onFull }: {
  onBegin: () => void;
  steps: Step[];
  repeat: { busy: boolean; onRepeat: () => void } | null;
  /** The one-tap failed for a reason other than a refusal. */
  failed: boolean;
  /** Repair mode only: switches to the full check-in. */
  onFull: (() => void) | null;
}) {
  const copy = usePatientCopy();
  const lumina = useLuminaToday();
  const begin = useRef<HTMLButtonElement>(null);
  const hadRepeat = useRef(false);
  // When a refusal takes the one-tap button away, focus moves to Begin so keyboard and screen-reader users are not left on nothing.
  useEffect(() => {
    if (repeat) {
      hadRepeat.current = true;
    } else if (hadRepeat.current) {
      hadRepeat.current = false;
      begin.current?.focus();
    }
  });
  const intro = introText(copy, lumina.data?.checkin.intro);
  const s = copy.checkin.start;
  return (
    <MoodStage mood={null} className="grid lg:grid-cols-[minmax(0,1fr)_21rem]">
      <section className="flex flex-col gap-7 p-6 sm:p-10" aria-labelledby="checkin-start-title">
        <LuminaLogo size={84} presence float glow />
        <div>
          <h2 id="checkin-start-title" className="text-[clamp(1.625rem,1.2rem+1.4vw,2.25rem)]  leading-tight tracking-tight text-ink">{s.title}</h2>
          <p className="mt-2 text-sm font-medium text-teal-800">{fill(s.duration, { n: steps.length })}</p>
          {intro && <p className="mt-1 text-sm text-ink-soft">{intro}</p>}
        </div>

        <div>
          <p className="mb-2.5 text-xs font-medium text-ink-muted">{s.covers}</p>
          <ul className="flex flex-wrap gap-2">
            {steps.map((entry, position) => {
              const Icon = STEP_ICON[entry.key];
              return (
                <motion.li
                  key={entry.key}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + position * 0.05 }}
                  className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/75 px-3.5 py-2 text-sm font-medium text-ink shadow-xs"
                >
                  <Icon className="size-4 text-teal-700" aria-hidden />
                  {copy.checkin.steps[entry.key]}
                </motion.li>
              );
            })}
          </ul>
        </div>

        {failed && (
          <p role="alert" className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">{copy.checkin.repeat.failed}</p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <Button ref={begin} size="lg" onClick={onBegin}>{s.begin}<ArrowRight className="rtl:-scale-x-100" aria-hidden /></Button>
          {repeat && (
            <Button variant="outline" size="lg" onClick={repeat.onRepeat} disabled={repeat.busy}>
              {repeat.busy ? <LogoSpinner size={18} /> : <Check aria-hidden />}{copy.checkin.repeat.button}
            </Button>
          )}
          {onFull && <Button variant="ghost" size="lg" onClick={() => { onFull(); begin.current?.focus(); }}>{copy.checkin.fullCheckin}</Button>}
        </div>
      </section>
      <CompanionPanel mood={null} />
    </MoodStage>
  );
}

/** Today's goals, each resolved with one tap (done / partly / not today). */
export function GoalList({ goals, className }: { goals: CheckinGoal[]; className?: string }) {
  const copy = usePatientCopy();
  const { setStatus, pendingGoalId, error } = useSetGoalStatus();
  const labels = copy.checkin.goalStatus;

  return (
    <div className={className}>
      <ul className="space-y-2.5">
        {goals.map((goal) => (
          <li key={goal.id} className="lm-inset px-3.5 py-3">
            <p className="text-sm font-medium text-ink" dir="auto">{goal.title}</p>
            <div role="group" aria-label={goal.title} className="mt-2.5 flex flex-wrap gap-1.5">
              {GOAL_STATUSES.map((status) => {
                const active = goal.status === status;
                return (
                  <motion.button
                    key={status}
                    type="button"
                    aria-pressed={active}
                    disabled={pendingGoalId === goal.id}
                    onClick={() => void setStatus(goal.id, active ? "PENDING" : status)}
                    // A small pop rewards the choice; the press gives way under the finger (MotionConfig stills both under reduced motion).
                    initial={false}
                    animate={active ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                    transition={{ duration: 0.35, ease: EASE_OUT }}
                    whileTap={{ scale: 0.94 }}
                    className={cn(
                      "inline-flex min-h-9 items-center rounded-full border px-3.5 text-xs  transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 disabled:opacity-60",
                      active
                        ? status === "COMPLETED" ? "border-transparent bg-sage-100 text-sage-700" : status === "PARTIAL" ? "border-transparent bg-gold-100 text-gold-700" : "border-transparent bg-rose-50 text-rose-700"
                        : "border-white/80 bg-white/70 text-ink-soft hover:bg-white",
                    )}
                  >
                    {active && status === "COMPLETED" && <Check className="-ms-0.5 me-1 size-3.5" aria-hidden />}
                    {labels[status]}
                  </motion.button>
                );
              })}
            </div>
          </li>
        ))}
      </ul>
      {error && <p role="alert" className="mt-2 text-xs text-rose-700">{copy.checkin.error}</p>}
    </div>
  );
}

/** Already checked in: today's values, the goals (resolved as the day goes) and the way to update. */
function AlreadyDone({ checkin, onEdit }: { checkin: Checkin; onEdit: () => void }) {
  const copy = usePatientCopy();
  const mood = moodForLevel(checkin.mood);

  return (
    <MoodStage mood={mood} className="grid lg:grid-cols-[minmax(0,1fr)_21rem]">
      <section className="flex flex-col gap-6 p-6 sm:p-10">
        <div className="flex items-start gap-4">
          <span className="stat-tile stat-tile-sage size-12 shrink-0"><Check className="size-5" aria-hidden /></span>
          <div>
            <h2 className="text-2xl  leading-tight text-ink">{copy.checkin.alreadyTitle}</h2>
            <p className="mt-1 text-sm text-ink-soft">{copy.checkin.alreadyBody}</p>
          </div>
        </div>

        <Snapshot checkin={checkin} />

        {checkin.goals.length > 0 && (
          <div>
            <p className="mb-3 text-sm  text-ink">{copy.checkin.goalsToday}</p>
            <GoalList goals={checkin.goals} />
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button asChild><Link href="/dashboard/journal"><BookOpen aria-hidden />{copy.checkin.result.journal}</Link></Button>
          <Button variant="outline" onClick={onEdit}><PencilLine aria-hidden />{copy.checkin.edit}</Button>
        </div>
      </section>
      <CompanionPanel mood={mood} />
    </MoodStage>
  );
}

/** The four numbers of a check-in as quiet chips. */
function Snapshot({ checkin }: { checkin: Checkin }) {
  const copy = usePatientCopy();
  const mood = moodForLevel(checkin.mood);
  return (
    <div className="flex flex-wrap gap-2">
      <span className="chip">{copy.dimensions.mood}: {mood && <MoodEmoji level={mood} className="align-[-0.15em] text-base" />} {checkin.mood}/5</span>
      <span className="chip">{copy.dimensions.energy}: {checkin.energy}/5</span>
      {typeof checkin.focus === "number" && <span className="chip">{copy.dimensions.focus}: {checkin.focus}/5</span>}
      <span className="chip">{copy.dimensions.sleep}: {checkin.sleepHours}{copy.checkin.q.sleep.unit}</span>
    </div>
  );
}

/** Posts the medicine answers. One at a time; each log is an upsert, so posting or retrying the same dose is safe. */
function postDoses(entries: DoseAnswer[]): Promise<DoseAnswer[]> {
  return recordDoses(entries, ({ medicationId, status }) => careApi.logIntake(medicationId, { scheduledAt: doseTime(localDay()), status }))
    .then((failed) => {
      invalidatePatientData("care:intakes");
      return failed;
    });
}

/** Silent when every answer is recorded; otherwise says so, without blocking the saved check-in, and offers a retry. */
function DoseRecorder({ doses }: { doses: DoseAnswer[] }) {
  const copy = usePatientCopy();
  const [left, setLeft] = useState<DoseAnswer[]>([]);
  const [busy, setBusy] = useState(doses.length > 0);

  useEffect(() => {
    if (!doses.length) return;
    let current = true;
    void postDoses(doses).then((failed) => {
      if (!current) return;
      setLeft(failed);
      setBusy(false);
    });
    return () => { current = false; };
  }, [doses]);

  if (!left.length) return null;
  return (
    <div role="status" className="flex flex-wrap items-center gap-3 rounded-xl bg-amber-50 px-3.5 py-2.5 text-sm text-amber-800">
      <span>{copy.checkin.doseUnrecorded}</span>
      <Button
        variant="outline"
        size="sm"
        disabled={busy}
        onClick={() => {
          setBusy(true);
          void postDoses(left).then((failed) => {
            setLeft(failed);
            setBusy(false);
          });
        }}
      >
        {copy.checkin.retry}
      </Button>
    </div>
  );
}

function CheckinResultView({ checkin, showSpark, doses }: { checkin: Checkin; showSpark: boolean; doses: DoseAnswer[] }) {
  const copy = usePatientCopy();
  const { profile } = usePatient();
  const mood = moodForLevel(checkin.mood);
  // The re-plan is started by the save itself (lib/patient/checkin-spark.ts); this only shows its card, never on a crisis.
  const withSpark = showSpark && hasSpark(profile.track);

  return (
    <MoodStage mood={mood} className="grid lg:grid-cols-[minmax(0,1fr)_21rem]">
      <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE_OUT }} className="flex flex-col gap-6 p-6 sm:p-10">
        <div className="flex flex-col items-start gap-3">
          {mood && <MoodEmoji level={mood} className="text-[4.5rem]" />}
          <h2 className="text-[clamp(1.625rem,1.2rem+1.4vw,2.25rem)]  leading-tight tracking-tight text-ink">{copy.checkin.result.title}</h2>
          <p className="text-sm text-ink-soft">{copy.checkin.result.saved}</p>
        </div>

        <DoseRecorder doses={doses} />

        <div>
          <p className="mb-3 text-sm  text-ink">{copy.checkin.result.snapshot}</p>
          <Snapshot checkin={checkin} />
        </div>

        {checkin.goals.length > 0 && (
          <div>
            <p className="mb-1 text-sm  text-ink">{copy.checkin.goalsToday}</p>
            <p className="mb-3 text-xs text-muted-foreground">{copy.checkin.goalsLater}</p>
            <GoalList goals={checkin.goals} />
          </div>
        )}

        <CheckinRelevance />

        {withSpark && <SparkCard />}

        <div className="flex flex-wrap gap-2.5">
          <Button asChild size="lg"><Link href="/dashboard/journal"><BookOpen aria-hidden />{copy.checkin.result.journal}</Link></Button>
          <Button asChild size="lg" variant="ghost"><Link href="/dashboard">{copy.checkin.result.home}</Link></Button>
        </div>
      </motion.section>
      <CompanionPanel mood={mood} />
    </MoodStage>
  );
}

/** Lumina P2.07: was today's wording relevant? Rates the wording set actually shown, linked to its decision. */
function CheckinRelevance() {
  const copy = usePatientCopy();
  const lumina = useLuminaToday();
  const { rate, sent, failed } = useLuminaFeedback();
  const checkin = lumina.data?.checkin;
  if (!checkin || lumina.data?.mode === "SAFETY_YIELD") return null;
  const key = checkinSubjectKey(checkin.prompts);
  return (
    <RatingRow
      question={copy.lumina.rate.checkin}
      value={sent[key]}
      failed={failed === key}
      onRate={(usefulness) => void rate({ subject: "CHECKIN", subjectKey: key, usefulness, decisionId: checkin.decisionId ?? undefined })}
    />
  );
}
