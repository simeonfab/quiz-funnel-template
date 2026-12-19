"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ARCHETYPES, QUESTIONS, TOTAL_QUESTIONS, type ArchetypeSlug } from "@/lib/quiz-data";
import { computeScores, winningArchetype } from "@/lib/scoring";
import { insertResponse } from "@/lib/supabase";
import { loadUtm, saveResponseId, saveResult } from "@/lib/session";
import { Emblem } from "@/components/emblems";

// Reveal duration: "cinematic" is the shipped default (see README).
const REVEAL_MS = 2600;
const REVEAL_MS_REDUCED = 400;
const ADVANCE_MS = 300;
const ADVANCE_MS_REDUCED = 120;

export function QuizFlow() {
  const router = useRouter();
  const [qi, setQi] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [pending, setPending] = useState<number | null>(null);
  const [reveal, setReveal] = useState<ArchetypeSlug | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reducedMotion = useRef(false);

  useEffect(() => {
    reducedMotion.current = !!window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const finish = useCallback(
    (finalAnswers: number[]) => {
      const scores = computeScores(finalAnswers);
      const archetype = winningArchetype(scores);
      saveResult({ archetype, scores, responseId: null });

      // Fire-and-forget storage; never blocks routing to the result.
      insertResponse({
        answers: finalAnswers,
        archetype,
        scores,
        utm: loadUtm(),
        referrer: document.referrer || null,
      }).then((id) => saveResponseId(id));

      setReveal(archetype);
      router.prefetch(`/result/${archetype}`);
      const dur = reducedMotion.current ? REVEAL_MS_REDUCED : REVEAL_MS;
      timer.current = setTimeout(
        () => router.push(`/result/${archetype}`),
        dur,
      );
    },
    [router],
  );

  const choose = (i: number) => {
    if (pending !== null || reveal) return;
    setPending(i);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(
      () => {
        const next = answers.slice();
        next[qi] = i;
        setAnswers(next);
        if (qi >= TOTAL_QUESTIONS - 1) {
          finish(next);
        } else {
          setQi(qi + 1);
          setPending(null);
        }
      },
      reducedMotion.current ? ADVANCE_MS_REDUCED : ADVANCE_MS,
    );
  };

  const back = () => {
    if (pending !== null || reveal) return;
    if (qi === 0) router.push("/");
    else setQi(qi - 1);
  };

  if (reveal) {
    const arche = ARCHETYPES[reveal];
    return (
      <section
        className="relative flex min-h-screen w-full flex-col items-center justify-center gap-[22px] overflow-hidden p-10 text-center"
        style={{ "--ac": arche.accent } as React.CSSProperties}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(50% 40% at 50% 42%, color-mix(in oklab, var(--ac) 34%, transparent) 0%, transparent 70%)",
            animation: "glowP 2s ease-in-out infinite",
          }}
        />
        <div className="relative" style={{ animation: "popIn .7s both" }}>
          <div
            className="absolute -inset-[30px] rounded-full"
            style={{
              background:
                "radial-gradient(circle, color-mix(in oklab, var(--ac) 50%, transparent), transparent 70%)",
              filter: "blur(14px)",
              animation: "glowP 2s ease-in-out infinite",
            }}
          />
          <div className="relative" style={{ color: "var(--ac)" }}>
            <Emblem type={arche.slug} size={150} color={arche.accent} />
          </div>
        </div>
        <div
          className="relative font-display text-xs font-bold uppercase tracking-[.24em] text-ink-muted"
          style={{ animation: "fadeUp .5s .35s both" }}
        >
          Your AI archetype
        </div>
        <h1
          className="relative m-0 font-display text-[clamp(40px,11vw,68px)] font-extrabold leading-none tracking-[-.02em]"
          style={{ color: "var(--ac)", animation: "popIn .6s .55s both" }}
        >
          {arche.name}
        </h1>
      </section>
    );
  }

  const q = QUESTIONS[qi];
  const progressPct = Math.round(((qi + 1) / TOTAL_QUESTIONS) * 100);

  return (
    <section className="flex min-h-screen w-full max-w-[520px] flex-col px-[22px] pb-10 pt-[22px]">
      <div className="flex items-center gap-3.5 pb-5 pt-1.5">
        <button
          type="button"
          onClick={back}
          aria-label="Back"
          className="flex h-[38px] w-[38px] flex-none cursor-pointer items-center justify-center rounded-[10px] border border-line bg-transparent text-lg leading-none text-ink-muted transition-colors hover:border-accent hover:text-accent"
        >
          ←
        </button>
        <div className="flex-1">
          <div className="mb-2 flex justify-between font-display text-xs font-bold uppercase tracking-[.14em] text-ink-dim">
            <span>
              Question {qi + 1} of {TOTAL_QUESTIONS}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-track">
            <div
              className="h-full rounded-full"
              style={{
                background: "linear-gradient(90deg,#a99ee0,#9184d9)",
                width: `${progressPct}%`,
                transition: "width .35s cubic-bezier(.2,.7,.2,1)",
              }}
            />
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col justify-center gap-[26px] py-2">
        <h2 className="m-0 font-display text-[clamp(24px,6.4vw,32px)] font-bold leading-[1.18] tracking-[-.01em] [text-wrap:pretty]">
          {q.title}
        </h2>
        <div className="flex flex-col gap-3">
          {q.options.map((opt, i) => {
            const selected = pending === i || (pending === null && answers[qi] === i);
            return (
              <button
                key={i}
                type="button"
                onClick={() => choose(i)}
                className="flex w-full cursor-pointer items-center gap-3.5 rounded-option border border-line bg-surface px-[18px] py-[17px] text-left font-body text-[15.5px] leading-[1.4] text-ink transition-[border-color,background,transform] duration-150 hover:border-accent hover:bg-surface-raised active:scale-[.99]"
              >
                <span className="flex h-[22px] w-[22px] flex-none items-center justify-center rounded-full border-2 border-radio transition-colors">
                  {selected && (
                    <span
                      className="h-[11px] w-[11px] rounded-full bg-accent"
                      style={{
                        boxShadow: "0 0 10px #9184d9",
                        animation: "popIn .25s both",
                      }}
                    />
                  )}
                </span>
                <span className="flex-1 [text-wrap:pretty]">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="pt-2.5 text-center text-xs text-ink-faint">
        One tap to continue
      </div>
    </section>
  );
}
