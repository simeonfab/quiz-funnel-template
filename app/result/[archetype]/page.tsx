import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ARCHETYPES, SLUGS, isArchetypeSlug } from "@/lib/quiz-data";
import { siteUrl } from "@/lib/site-config";
import { ResultView } from "./result-view";

// 6 static routes, one per archetype, each with its own OG image so shared
// links unfurl with the matching card.
export function generateStaticParams() {
  return SLUGS.map((archetype) => ({ archetype }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ archetype: string }>;
}): Promise<Metadata> {
  const { archetype } = await params;
  if (!isArchetypeSlug(archetype)) return {};
  const arche = ARCHETYPES[archetype];
  const title = `${arche.name} — AI Archetype Quiz`;
  const description = `${arche.identity} What kind of AI user are you?`;
  const url = `${siteUrl()}/result/${arche.slug}`;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url,
      images: [
        {
          url: `/og/${arche.slug}.png`,
          width: 1200,
          height: 630,
          alt: `${arche.name} — AI Archetype Quiz result card`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`/og/${arche.slug}.png`],
    },
  };
}

export default async function ResultPage({
  params,
}: {
  params: Promise<{ archetype: string }>;
}) {
  const { archetype } = await params;
  if (!isArchetypeSlug(archetype)) notFound();
  return <ResultView slug={archetype} />;
}
