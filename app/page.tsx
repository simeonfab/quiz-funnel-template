import Link from "next/link";
import { SLUGS } from "@/lib/quiz-data";
import { Emblem } from "@/components/emblems";
import { UtmCapture } from "@/components/utm-capture";
import { SITE, brandMark } from "@/lib/site-config";

const FLOAT_DURATIONS = [4, 4.6, 4.2, 4.8, 4.4, 5];

export default function LandingPage() {
  return (
    <section className="flex min-h-screen w-full max-w-[640px] flex-col justify-center gap-7 px-6 py-[clamp(28px,7vh,64px)]">
      <UtmCapture />
      <div className="flex items-center gap-2.5 font-display text-xs font-bold uppercase tracking-[.22em] text-accent-300">
        <span
          className="h-2 w-2 rounded-full bg-accent"
          style={{ boxShadow: "0 0 12px #9184d9" }}
        />
        {brandMark()}
      </div>
      <div>
        <h1 className="m-0 font-display text-[clamp(38px,9vw,64px)] font-extrabold leading-[1.02] tracking-[-.02em] [text-wrap:balance]">
          What kind of
          <br />
          AI user
          <br />
          <span className="text-accent">are you?</span>
        </h1>
        <p className="mt-[18px] max-w-[30ch] text-[clamp(15px,4vw,18px)] leading-[1.55] text-ink-muted [text-wrap:pretty]">
          Six archetypes run the way people actually work with AI. Ten
          questions decide which one is yours.
        </p>
      </div>
      <div className="my-0.5 flex flex-wrap gap-3">
        {SLUGS.map((slug, i) => (
          <span
            key={slug}
            style={{
              animation: `floaty ${FLOAT_DURATIONS[i]}s ease-in-out ${i * 0.3}s infinite`,
              display: "inline-flex",
            }}
          >
            <Emblem type={slug} size={42} />
          </span>
        ))}
      </div>
      <div className="flex flex-col items-start gap-3.5">
        <Link
          href="/quiz"
          className="rounded-xl bg-accent px-[30px] py-4 font-display text-lg font-bold tracking-[.01em] !text-[#161826] transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 active:translate-y-0"
          style={{
            boxShadow: "0 0 0 1px #9184d9, 0 12px 34px -12px #9184d9",
          }}
        >
          Find your archetype →
        </Link>
        <div className="flex items-center gap-2 text-[13px] text-ink-dim">
          10 questions · about 90 seconds · no sign-up
        </div>
      </div>
      <Link href="/privacy" className="mt-1.5 text-[12.5px] !text-ink-faint hover:!text-accent">
        Privacy &amp; what we collect
      </Link>
    </section>
  );
}
