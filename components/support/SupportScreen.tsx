"use client";

import { AgentShell } from "@/components/agents/shared";
import { CallLink } from "@/components/help/EmergencyNumbers";
import { DrawCheck } from "@/components/home/DrawCheck";
import { HomeSection } from "@/components/home/HomeSection";
import { MoreLink } from "@/components/home/Links";
import { PageHero, Questions, RingStatement } from "@/components/home/PageParts";
import { SectionHeader } from "@/components/home/SectionHeader";
import { DISPLAY_S, SERIF } from "@/components/home/typography";
import { FormField, IconInput } from "@/components/shared/FormField";
import { Button } from "@/components/ui/button";
import { linesByCountry } from "@/config/emergency";
import { useLanguage } from "@/contexts/LanguageContext";
import { CONTACT } from "@/lib/config/brand";
import { ROUTES } from "@/lib/config/routes";
import { fillHelpAnswer, helpCopy } from "@/lib/i18n/help";
import { EASE_OUT, REVEAL_VIEWPORT, fadeUp } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { Mail, MessageSquare, Send, UserRound } from "lucide-react";
import { useState } from "react";

const MESSAGE_MAX = 2000;

/** /support: write to the team, the emergency number for those who cannot wait, and the questions asked most. */
export function SupportScreen() {
    const { dictionary, siteLanguage: language } = useLanguage();
    const copy = dictionary.support;
    const help = helpCopy[language];
    const name = dictionary.header.links.support;
    const [sent, setSent] = useState(false);
    const [subject, setSubject] = useState("");
    const [topic, setTopic] = useState<number | null>(null);
    const [message, setMessage] = useState("");

    const fields = [
        { name: "name", label: copy.name, input: { icon: UserRound, type: "text", placeholder: copy.namePlaceholder, autoComplete: "name" } },
        { name: "email", label: copy.email, input: { icon: Mail, type: "email", placeholder: copy.emailPlaceholder, autoComplete: "email", dir: "ltr" } },
        { name: "subject", label: copy.subject, wide: true, input: { icon: MessageSquare, type: "text", placeholder: copy.subjectPlaceholder } },
    ] as const;

    function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        // No support API exists: the message goes out through the visitor's own e-mail app, never silently dropped.
        if (!CONTACT.email) return;
        const form = new FormData(event.currentTarget);
        const body = `${form.get("message") ?? ""}\n\n${form.get("name") ?? ""} <${form.get("email") ?? ""}>`;
        window.location.href = `mailto:${CONTACT.inbox}?subject=${encodeURIComponent(String(form.get("subject") ?? ""))}&body=${encodeURIComponent(body)}`;
        setSent(true);
        event.currentTarget.reset();
        setSubject("");
        setTopic(null);
        setMessage("");
    }

    return (
        <AgentShell>
            <PageHero id="page-title" name={name} subtitle={copy.title} lead={copy.description} form="reply">
                <MoreLink href="#write">{copy.formTitle}</MoreLink>
            </PageHero>

            <HomeSection id="write" labelledBy="write-title" tone="tint">
                <div className="grid gap-x-10 gap-y-12 lg:grid-cols-12">
                    <div className="lg:col-span-5">
                        <SectionHeader variant="editorial" id="write-title" eyebrow={name} titleA={copy.formTitle} intro={copy.formDescription} />
                        <ul role="list" className="mt-10 max-w-md list-none border-b border-line-strong max-lg:hidden">
                            {copy.channels.map((channel) => (
                                <li key={channel.title} className="border-t border-line-strong py-5">
                                    <p className={cn(DISPLAY_S, "text-ink")}>{channel.title}</p>
                                    <p className="mt-1 text-[1rem] leading-[1.6] text-ink-soft">{channel.body}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <motion.div variants={fadeUp(0, 22)} initial="hidden" whileInView="show" viewport={REVEAL_VIEWPORT} className="lg:col-span-6 lg:col-start-7 lg:pt-3">
                <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                        <p id="support-topics" className="mb-2.5 text-[0.875rem] font-medium text-ink-soft">{copy.topicLabel}</p>
                        <div role="group" aria-labelledby="support-topics" className="flex flex-wrap gap-2">
                            {copy.topics.map((label, i) => (
                                <button
                                    key={label}
                                    type="button"
                                    aria-pressed={topic === i}
                                    onClick={() => {
                                        setTopic(i);
                                        setSubject(label);
                                    }}
                                    className="min-h-11 cursor-pointer rounded-full border border-line-strong px-4 text-[0.9375rem] text-ink-soft transition-colors duration-200 hover:border-teal-500 hover:text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500"
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {fields.map((f) => (
                        <div key={f.name} className={"wide" in f ? "sm:col-span-2" : ""}>
                            <FormField id={`support-${f.name}`} label={f.label} compact>
                                {f.name === "subject" ? (
                                    <IconInput
                                        id="support-subject"
                                        name="subject"
                                        required
                                        {...f.input}
                                        value={subject}
                                        onChange={(event) => {
                                            setSubject(event.target.value);
                                            setTopic(null);
                                        }}
                                    />
                                ) : (
                                    <IconInput id={`support-${f.name}`} name={f.name} required {...f.input} />
                                )}
                            </FormField>
                        </div>
                    ))}

                    <div className="sm:col-span-2">
                        <FormField id="support-message" label={copy.message} compact>
                            <textarea
                                id="support-message"
                                name="message"
                                placeholder={copy.messagePlaceholder}
                                value={message}
                                onChange={(event) => setMessage(event.target.value)}
                                maxLength={MESSAGE_MAX}
                                className="min-h-36 w-full resize-y rounded-control border border-line-strong bg-white px-4 py-3 text-base leading-6 text-ink lg:text-[0.9375rem] shadow-xs outline-none transition-[border-color,box-shadow] placeholder:text-ink-subtle hover:border-teal-300 focus:border-teal-500 focus:shadow-focus"
                                required
                            />
                        </FormField>
                        <p className="mt-1.5 text-end text-[0.8125rem] tabular-nums text-ink-muted" dir="ltr">
                            {copy.counter.replace("{n}", String(message.length)).replace("{max}", String(MESSAGE_MAX))}
                        </p>
                    </div>

                    <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                        <Button type="submit" size="lg" disabled={!CONTACT.email} className="group min-h-13 w-full rounded-full px-7 sm:w-auto">
                            <Send className="size-4 transition-transform duration-300 ease-out-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" aria-hidden />
                            {copy.send}
                        </Button>

                        <AnimatePresence initial={false}>
                            {sent && (
                                <motion.p
                                    role="status"
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -6 }}
                                    transition={{ duration: 0.4, ease: EASE_OUT }}
                                    className="flex items-center gap-2.5 rounded-full border border-sage-100 bg-sage-50 px-4 py-2.5 text-[0.9375rem] font-medium text-sage-700"
                                >
                                    <DrawCheck className="size-5 shrink-0" strokeWidth={2.5} />
                                    {copy.success}
                                </motion.p>
                            )}
                        </AnimatePresence>
                    </div>
                </form>
                    </motion.div>
                </div>
            </HomeSection>

            <RingStatement id="urgent" title={copy.urgentTitle} body={copy.urgentBody}>
                <ul role="list" className="flex list-none flex-wrap justify-center gap-x-12 gap-y-6">
                    {linesByCountry(language).flatMap(({ lines }) => lines).map((line) => (
                        <li key={line.id}>
                            <CallLink line={line} className={cn(SERIF, "block text-[clamp(4rem,6vw+1.5rem,7rem)] font-light leading-none text-gold-300 focus-visible:outline-gold-300")} />
                            <p className="mt-3 text-[1rem] text-white">{help.lines[line.labelKey]}</p>
                        </li>
                    ))}
                </ul>
            </RingStatement>

            <Questions label={name} title={[copy.faqTitle, ""]} items={copy.faq.map(({ question, answer }) => [question, fillHelpAnswer(answer, language)] as const)}>
                <div className="mt-8">
                    <MoreLink href={ROUTES.privacy}>{copy.faqMore}</MoreLink>
                </div>
            </Questions>
        </AgentShell>
    );
}
