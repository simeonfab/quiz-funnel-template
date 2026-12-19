"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ARCHETYPES, type ArchetypeSlug } from "@/lib/quiz-data";
import { mixPhrase, topThreeMix, type MixEntry } from "@/lib/scoring";
import { fetchRarityPct, insertLead } from "@/lib/supabase";
import { loadResult, type StoredResult } from "@/lib/session";
import { SITE, bookingLive, brandMark, siteUrl } from "@/lib/site-config";
import { Emblem } from "@/components/emblems";

export function ResultView({ slug }: { slug: ArchetypeSlug }) {
  const arche = ARCHETYPES[slug];
  const [stored, setStored] = useState<StoredResult | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [rarityPct, setRarityPct] = useState<number | null>(null);
  const [emailVal, setEmailVal] = useState("");
  const [consentVal, setConsentVal] = useState(false);
  const [emailDone, setEmailDone] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Played takers arrive with their result in sessionStorage; anyone else is
  // a direct visit from a shared link (mix hidden, retake CTA swaps).
  useEffect(() => {
    const r = loadResult();
    if (r && r.archetype === slug) setStored(r);
    setHydrated(true);
  }, [slug]);

  useEffect(() => {
    fetchRarityPct(slug, SITE.rarityThreshold).then(setRarityPct);
  }, [slug]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 1900);
    return () => clearTimeout(t);
  }, [toast]);

  const directVisit = hydrated && !stored;
  const mix: MixEntry[] = stored ? topThreeMix(stored.scores) : [];
  const hasMix = mix.length > 0;
  const tier = arche.tier;

  const share = () => {
    const url = `${siteUrl()}/result/${arche.slug}`;
    const text = `I got ${arche.name}. ${arche.identity} What kind of AI user are you?`;
    if (navigator.share) {
      navigator.share({ title: "AI Archetype Quiz", text, url }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(`${text} ${url}`);
      setToast("Copied to clipboard");
    } else {
      setToast(`Copy: ${url}`);
    }
  };

  const submitEmail = () => {
    if (!emailVal || !emailVal.includes("@")) {
      setToast("Enter a valid email");
      return;
    }
    if (!consentVal) {
      setToast("Please tick consent first");
      return;
    }
    setEmailDone(true);
    insertLead({
      responseId: stored?.responseId ?? null,
      email: emailVal,
      consent: consentVal,
      archetype: slug,
    });
  };

  const accentBtn =
    "cursor-pointer rounded-[11px] px-[22px] py-3.5 text-center font-display font-bold !text-[#161826] transition-transform duration-150 hover:-translate-y-0.5";

  return (
    <section
      className="flex w-full max-w-[560px] flex-col gap-[22px] px-[22px] pb-12 pt-[26px]"
      style={{ "--ac": arche.accent } as React.CSSProperties}
    >
      {/* Hero card — the screenshot target */}
      <div
        className="relative overflow-hidden rounded-card px-[26px] pb-[30px] pt-[34px]"
        style={{
          background:
            "linear-gradient(180deg, color-mix(in oklab, var(--ac) 15%, #14151f) 0%, #14151f 62%)",
          border: "1px solid color-mix(in oklab, var(--ac) 34%, #2a2c3e)",
          animation: "fadeUp .5s both",
        }}
      >
        <div
          className="absolute -top-[70px] left-1/2 h-[220px] w-[260px] -translate-x-1/2"
          style={{
            background:
              "radial-gradient(circle, color-mix(in oklab, var(--ac) 40%, transparent), transparent 68%)",
            filter: "blur(6px)",
          }}
        />
        <div className="relative mb-5 flex items-center justify-between">
          <span
            className="font-display text-[11px] font-bold uppercase tracking-[.2em]"
            style={{ color: "color-mix(in oklab, var(--ac) 60%, #c4c5cf)" }}
          >
            Your AI archetype
          </span>
          <span className="font-display text-[11px] font-medium tracking-[.12em] text-ink-dim">
            {brandMark()}
          </span>
        </div>
        <div className="relative flex flex-col items-center gap-4 text-center">
          <div className="relative" style={{ animation: "popIn .6s .1s both" }}>
            <div
              className="absolute -inset-[18px] rounded-full"
              style={{
                background:
                  "radial-gradient(circle, color-mix(in oklab, var(--ac) 46%, transparent), transparent 70%)",
                filter: "blur(8px)",
              }}
            />
            <div className="relative" style={{ color: "var(--ac)" }}>
              <Emblem type={slug} size={128} color={arche.accent} />
            </div>
          </div>
          <h1
            className="m-0 font-display text-[clamp(34px,9vw,52px)] font-extrabold leading-none tracking-[-.02em]"
            style={{ color: "var(--ac)" }}
          >
            {arche.name}
          </h1>
          <p className="m-0 max-w-[34ch] text-base leading-[1.55] text-ink-soft [text-wrap:pretty]">
            {arche.identity}
          </p>
          {rarityPct !== null && hasMix && (
            <div
              className="rounded-full px-3.5 py-1.5 text-[13px]"
              style={{
                color: "color-mix(in oklab, var(--ac) 55%, #c4c5cf)",
                border: "1px solid color-mix(in oklab, var(--ac) 30%, #2a2c3e)",
              }}
            >
              You&rsquo;re among the {rarityPct}% who land as {arche.short}
            </div>
          )}
        </div>
      </div>

      {/* Top-three mix — only when the taker actually played */}
      {hasMix && (
        <div
          className="flex flex-col gap-[15px]"
          style={{ animation: "fadeUp .5s .08s both" }}
        >
          <div className="flex items-baseline justify-between">
            <h3 className="m-0 font-display text-[13px] font-bold uppercase tracking-[.16em] text-ink-dim">
              Your mix
            </h3>
            <span className="text-[13px] text-ink-muted">{mixPhrase(mix)}</span>
          </div>
          <div className="flex flex-col gap-3.5">
            {mix.map((m) => (
              <div key={m.slug} className="flex items-center gap-[13px]">
                <span className="flex-none" style={{ color: m.color }}>
                  <Emblem type={m.slug} size={32} color={m.color} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex justify-between text-[13.5px]">
                    <span>{m.short}</span>
                    <span className="opacity-55">{m.pct}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-track">
                    <div
                      className="h-full rounded-full"
                      style={{
                        background: m.color,
                        width: `${m.pct}%`,
                        transition: "width .6s cubic-bezier(.2,.7,.2,1)",
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Evolution */}
      <div
        className="flex flex-col gap-[5px] py-1 pl-4"
        style={{
          borderLeft: "2px solid var(--ac)",
          animation: "fadeUp .5s .14s both",
        }}
      >
        <span
          className="font-display text-[11px] font-bold uppercase tracking-[.18em]"
          style={{ color: "color-mix(in oklab, var(--ac) 55%, #9a9ba6)" }}
        >
          Evolution
        </span>
        <span className="text-[15.5px] leading-[1.5] text-ink [text-wrap:pretty]">
          {arche.evolution}
        </span>
      </div>

      {/* Tier CTA panel */}
      <div
        className="flex flex-col gap-4 rounded-panel border border-line-subtle bg-surface-2 p-5"
        style={{ animation: "fadeUp .5s .2s both" }}
      >
        <p className="m-0 text-[15px] leading-[1.58] text-ink-soft [text-wrap:pretty]">
          {arche.cta}
        </p>

        {tier === "HIGH" && (
          <div className="flex flex-col gap-4">
            <a
              href={bookingLive() ? SITE.calendlyUrl : "#book"}
              target={bookingLive() ? "_blank" : undefined}
              rel={bookingLive() ? "noopener noreferrer" : undefined}
              onClick={
                bookingLive()
                  ? undefined
                  : (e) => {
                      e.preventDefault();
                      setToast("Booking opens soon — grab the email breakdown below");
                    }
              }
              className={`${accentBtn} text-base`}
              style={{
                background: "var(--ac)",
                boxShadow: "0 10px 30px -12px var(--ac)",
              }}
            >
              {bookingLive() ? "Book your Roadmap Session" : "Claim a free session"}
            </a>
            <div className="h-px bg-line-subtle" />
            {emailDone ? (
              <div
                className="flex items-center gap-[9px] text-sm"
                style={{ color: "color-mix(in oklab, var(--ac) 55%, #c4c5cf)" }}
              >
                <span className="text-[17px]">✓</span> Thanks — your full
                breakdown is on its way.
              </div>
            ) : (
              <div className="flex flex-col gap-[11px]">
                <label
                  htmlFor="breakdown-email"
                  className="text-[13.5px] text-ink-muted"
                >
                  Or get your full breakdown by email
                </label>
                <input
                  id="breakdown-email"
                  type="email"
                  placeholder="you@work.com"
                  value={emailVal}
                  onChange={(e) => setEmailVal(e.target.value)}
                  className="w-full rounded-[10px] border border-line bg-surface-deep px-3.5 py-3 font-body text-[15px] text-ink placeholder:text-ink-faint"
                />
                <label className="flex cursor-pointer items-start gap-[9px] text-[12.5px] leading-[1.45] text-ink-dim">
                  <input
                    type="checkbox"
                    checked={consentVal}
                    onChange={(e) => setConsentVal(e.target.checked)}
                    className="mt-0.5 h-4 w-4 flex-none accent-accent"
                  />
                  <span>
                    I agree to be contacted about my result. See the{" "}
                    <Link href="/privacy">privacy note</Link>.
                  </span>
                </label>
                <button
                  type="button"
                  onClick={submitEmail}
                  className="self-start cursor-pointer whitespace-nowrap rounded-[10px] border border-accent bg-transparent px-[18px] py-2.5 font-body text-sm font-semibold text-accent-300 transition-colors hover:bg-accent/15"
                >
                  Email my breakdown
                </button>
              </div>
            )}
          </div>
        )}

        {tier === "MEDIUM" && (
          <a
            href="#follow"
            onClick={(e) => {
              e.preventDefault();
              setToast("Follow link goes live at launch");
            }}
            className={`${accentBtn} self-start text-[15px]`}
            style={{ background: "var(--ac)" }}
          >
            Follow along
          </a>
        )}

        {tier === "LOW" && (
          <div className="flex flex-col items-start gap-3">
            <button
              type="button"
              onClick={share}
              className={`${accentBtn} border-none text-base`}
              style={{
                background: "var(--ac)",
                boxShadow: "0 10px 30px -12px var(--ac)",
              }}
            >
              ↗ Share your result
            </button>
            <a href="#about" className="text-[13px] !text-ink-dim hover:!text-accent">
              Curious what Resolve is?
            </a>
          </div>
        )}
      </div>

      {/* Bottom actions */}
      <div
        className="flex flex-wrap items-center gap-3"
        style={{ animation: "fadeUp .5s .26s both" }}
      >
        {tier !== "LOW" && (
          <button
            type="button"
            onClick={share}
            className="flex cursor-pointer items-center gap-2 rounded-[10px] border border-line bg-transparent px-[18px] py-[11px] font-body text-sm font-semibold text-ink transition-colors hover:border-accent"
          >
            ↗ Share result
          </button>
        )}
        <Link
          href="/quiz"
          className="rounded-[10px] border border-line bg-transparent px-[18px] py-[11px] font-body text-sm font-semibold !text-ink-muted transition-colors hover:border-accent"
        >
          {directVisit ? "Take the quiz yourself →" : "Take it again"}
        </Link>
      </div>

      <div className="flex items-center justify-between pt-1 text-xs text-ink-faint">
        <span className="font-display tracking-[.08em]">
          {brandMark()}/r/{arche.slug}
        </span>
        <Link href="/privacy" className="!text-ink-faint hover:!text-accent">
          Privacy
        </Link>
      </div>

      {toast && (
        <div
          className="fixed bottom-7 left-1/2 z-50 -translate-x-1/2 rounded-[11px] border border-line bg-surface-raised px-[18px] py-[11px] text-sm text-ink"
          style={{
            boxShadow: "0 12px 30px -10px rgba(0,0,0,.6)",
            animation: "fadeUp .3s both",
          }}
        >
          {toast}
        </div>
      )}
    </section>
  );
}
