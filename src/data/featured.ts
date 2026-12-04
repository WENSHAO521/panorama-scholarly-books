import type { FeaturedPublication } from "@/domain/publishing/types";

/**
 * Homepage featured publication, chosen by the editors. The first enabled
 * entry (lowest priority number) that is public and not withdrawn is shown.
 * If none qualifies, the homepage falls back to the newest published work,
 * then to a formally announced forthcoming work (see selectFeatured).
 *
 * Changing this list is an editorial decision; it was set to the title the
 * homepage already featured before this configuration existed.
 */
export const featuredPublications: FeaturedPublication[] = [
  { workId: "chan-buddhism-sinicization-essays", enabled: true, priority: 1 },
];
