// Central site configuration.
// Environment variables override the defaults so Vercel can change them
// without a code edit (see .env.example).

export const SITE = {
  calendlyUrl:
    process.env.NEXT_PUBLIC_CALENDLY_URL ?? "",
  domain: process.env.NEXT_PUBLIC_SITE_DOMAIN ?? "quiz.example.com",
  // Deletion-request contact for the privacy page.
  privacyEmail: process.env.NEXT_PUBLIC_PRIVACY_EMAIL ?? "privacy@example.com",
  // Rarity stat stays hidden until total responses pass this threshold.
  rarityThreshold: 50,
} as const;

// The mark printed on the result card and landing chip — always the live domain
// so a screenshot leads a stranger back to the quiz.
export const brandMark = () => SITE.domain;

export const siteUrl = () => `https://${SITE.domain}`;

// When the Calendly link is live the HIGH-tier button books directly;
// until then it reads "Claim a free session" (matches the prototype's bookingLive prop).
export const bookingLive = () => SITE.calendlyUrl.length > 0;
