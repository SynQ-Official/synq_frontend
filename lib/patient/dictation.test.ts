import { describe, expect, it } from "vitest";
import { appendDictation, dictationFailure, dictationMode, finalTranscript, hasEntryContent, releaseRecognizer, wireRecognizer, type Recognizer } from "./dictation";

describe("appendDictation", () => {
  it("adds the transcript after the text the patient already wrote", () => {
    expect(appendDictation("Felt calm", "went for a walk", 12000)).toBe("Felt calm went for a walk");
  });

  it("keeps a line break the patient left at the end of the draft", () => {
    expect(appendDictation("Felt calm\n", "went for a walk", 12000)).toBe("Felt calm\nwent for a walk");
  });

  it("starts the text when the draft is empty and ignores a blank transcript", () => {
    expect(appendDictation("", "  walk  ", 12000)).toBe("walk");
    expect(appendDictation("Felt calm", "   ", 12000)).toBe("Felt calm");
  });

  it("never exceeds the maximum length", () => {
    expect(appendDictation("abc", "defgh", 6)).toBe("abc de");
    expect(appendDictation("x".repeat(12000), "more", 12000)).toHaveLength(12000);
  });

  it("appends Arabic text the same way", () => {
    expect(appendDictation("شعرت بالهدوء", "مشيت قليلًا", 12000)).toBe("شعرت بالهدوء مشيت قليلًا");
  });
});

describe("finalTranscript", () => {
  it("returns only the final results from the change index, never interim text", () => {
    const event = {
      resultIndex: 1,
      results: [result("first sentence. ", true), result("second sentence", false), result("third. ", true)],
    };
    expect(finalTranscript(event)).toBe("third. ");
  });
});

describe("dictationMode", () => {
  it("hides the button when the browser has no speech recognition", () => {
    expect(dictationMode(false, true)).toBe("hidden");
    expect(dictationMode(false, false)).toBe("hidden");
  });

  it("asks for consent first, and only listens once consent is given", () => {
    expect(dictationMode(true, false)).toBe("ask");
    expect(dictationMode(true, true)).toBe("on");
  });
});

describe("dictationFailure", () => {
  it("treats a refused microphone as a refusal", () => {
    expect(dictationFailure("not-allowed")).toBe("refused");
    expect(dictationFailure("service-not-allowed")).toBe("refused");
  });

  it("ignores silence and our own stop, and reports any other error as a failure", () => {
    expect(dictationFailure("no-speech")).toBeNull();
    expect(dictationFailure("aborted")).toBeNull();
    expect(dictationFailure("network")).toBe("failed");
  });
});

describe("hasEntryContent", () => {
  const blank = { content: "", moodScore: null, emotions: [] as string[] };

  it("refuses an entry with no text, emotion or mood, including blank text", () => {
    expect(hasEntryContent(blank)).toBe(false);
    expect(hasEntryContent({ ...blank, content: "  \n " })).toBe(false);
  });

  it("accepts an entry with only an emotion or a mood", () => {
    expect(hasEntryContent({ ...blank, emotions: ["calm"] })).toBe(true);
    expect(hasEntryContent({ ...blank, moodScore: 3 })).toBe(true);
  });

  it("accepts an entry with only text", () => {
    expect(hasEntryContent({ ...blank, content: "Quiet day" })).toBe(true);
  });
});

function result(transcript: string, isFinal: boolean) {
  return Object.assign([{ transcript }], { isFinal });
}

describe("wireRecognizer", () => {
  it("drops every event from a recognizer that is no longer the current one", () => {
    const { rec, calls, setCurrent } = fakeWiring();
    setCurrent(false);
    rec.onresult?.({ resultIndex: 0, results: [result("late words. ", true)] });
    rec.onerror?.({ error: "network" });
    rec.onend?.();
    expect(calls).toEqual([]);
  });

  it("reports the text, a refusal and the end of a current recognizer", () => {
    const { rec, calls } = fakeWiring();
    rec.onresult?.({ resultIndex: 0, results: [result("hello. ", true)] });
    rec.onerror?.({ error: "not-allowed" });
    expect(calls).toEqual(["text:hello. ", "end", "failure:refused"]);
  });

  it("ends quietly on an ordinary end and on a silent error", () => {
    const { rec, calls } = fakeWiring();
    rec.onerror?.({ error: "no-speech" });
    rec.onend?.();
    expect(calls).toEqual(["end", "end"]);
  });
});

describe("releaseRecognizer", () => {
  it("detaches every handler and aborts, so nothing arrives after leaving", () => {
    const { rec, calls } = fakeWiring();
    releaseRecognizer(rec);
    expect(rec.onresult).toBeNull();
    expect(rec.onerror).toBeNull();
    expect(rec.onend).toBeNull();
    expect(calls).toEqual(["abort"]);
  });

  it("does nothing without a recognizer", () => {
    expect(() => releaseRecognizer(null)).not.toThrow();
  });
});

describe("hasEntryContent with tags", () => {
  it("accepts an entry whose only content is an existing tag", () => {
    expect(hasEntryContent({ content: "", moodScore: null, emotions: [], tags: ["sleep"] })).toBe(true);
  });
});

/** A recognizer stand-in, wired like the real one. `calls` records what the wiring reported. */
function fakeWiring() {
  const calls: string[] = [];
  let current = true;
  const rec: Recognizer = {
    lang: "", interimResults: false, maxAlternatives: 1,
    onresult: null, onerror: null, onend: null,
    start() {}, stop() {}, abort() { calls.push("abort"); },
  };
  wireRecognizer(rec, {
    isCurrent: () => current,
    onText: (text) => calls.push(`text:${text}`),
    onFailure: (kind) => calls.push(`failure:${kind}`),
    onEnd: () => calls.push("end"),
  });
  return { rec, calls, setCurrent: (value: boolean) => (current = value) };
}
