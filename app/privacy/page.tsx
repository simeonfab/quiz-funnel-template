import type { Metadata } from "next";
import { SITE } from "@/lib/site-config";
import { BackButton } from "./back-button";

export const metadata: Metadata = {
  title: "Privacy — AI Archetype Quiz",
  description: "What the AI Archetype Quiz collects, why, and how to have it deleted.",
};

const H3 = ({ children }: { children: React.ReactNode }) => (
  <h3 className="m-0 mb-1.5 font-display text-sm font-bold uppercase tracking-[.1em] text-ink-dim">
    {children}
  </h3>
);

export default function PrivacyPage() {
  return (
    <section className="flex min-h-screen w-full max-w-[560px] flex-col gap-5 px-6 pb-12 pt-[34px]">
      <BackButton />
      <h1 className="m-0 font-display text-[34px] font-extrabold tracking-[-.01em]">
        Privacy
      </h1>
      <div className="flex flex-col gap-[18px] text-[15px] leading-[1.6] text-ink-soft">
        <div>
          <H3>What we collect</H3>
          <p className="m-0">
            Your ten answers and the archetype they produce, stored anonymously
            so we can understand how people use AI. If you choose to share your
            email, we store that too, only to send your breakdown and to
            contact you about your result.
          </p>
        </div>
        <div>
          <H3>Why</H3>
          <p className="m-0">
            To improve the quiz and, only with your consent, to reach out about
            a guided session. No account, no login, no tracking beyond basic
            analytics.
          </p>
        </div>
        <div>
          <H3>Your data, your call</H3>
          <p className="m-0">
            Want your data removed? Email{" "}
            <a href={`mailto:${SITE.privacyEmail}`}>{SITE.privacyEmail}</a> and
            we&rsquo;ll delete it. Consent for email contact can be withdrawn
            any time.
          </p>
        </div>
      </div>
    </section>
  );
}
