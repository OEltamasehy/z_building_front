/** The pages served publicly (no sign-in) at `/<slug>`: the app's terms and privacy policy. */
export const LEGAL_SLUGS = ['terms', 'privacy'] as const;

export type LegalSlug = (typeof LEGAL_SLUGS)[number];

export const isLegalSlug = (slug: string): slug is LegalSlug => (LEGAL_SLUGS as readonly string[]).includes(slug);
