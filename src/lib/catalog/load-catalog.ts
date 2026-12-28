import manifest from "../../../data/snapshots/github-refresh.json";
import { risingScore } from "./rising";
import catalogData from "../../../public/catalog/tavernary-catalog-v8.json";
import type { Catalog } from "@/features/catalog/catalog-types";

export function loadCatalog(): Catalog {
  return catalogData as Catalog;
}

export function loadBrowseCatalog(): Catalog {
  const catalog = loadCatalog();
  const entries = Object.values(manifest.star_history ?? {});
  const now = Math.max(
    Date.parse(manifest.completed_at),
    ...entries.map((entry) => entry.samples.at(-1)?.[0] ?? 0),
  );
  const scores = new Map(
    entries.map(({ repository, samples }) => [
      "https://github.com/" + repository.toLowerCase(),
      risingScore(samples, now),
    ]),
  );
  return {
    ...catalog,
    projects: catalog.projects.map((project) => {
      const score = scores.get(project.canonicalUrl.toLowerCase());
      return score && project.community
        ? {
            ...project,
            community: { ...project.community, risingScore: score },
          }
        : project;
    }),
  };
}
