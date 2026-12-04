import type { PublicationSet } from "@/domain/publishing/types";
import { works } from "./works";
import { editions } from "./editions";
import { volumes } from "./volumes";
import { products } from "./products";
import { contributors } from "@/data/contributors";
import { subjects } from "@/data/subjects";
import { series } from "@/data/series";

/**
 * The official publication records. Everything in this set is shipped in
 * the site's public JavaScript, so it must hold public, real records only:
 * drafts and unannounced manuscripts are never committed here
 * (validatePublicationSet reports them as errors).
 */
export const publications: PublicationSet = {
  works,
  editions,
  volumes,
  products,
  contributors,
  subjects,
  seriesIds: series.map((s) => s.id),
};
