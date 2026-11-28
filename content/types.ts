export type Source = {
  /** Repository the original lived in. */
  repo: string;
  /** Path inside that repository. */
  path: string;
  /** Commit the extraction was taken from. */
  sha: string;
};

export type PropDoc = {
  name: string;
  type: string;
  default?: string;
  required?: boolean;
  description: string;
};

export type ItemMeta = {
  /** Must match the registry item name and the content/<slug> folder. */
  slug: string;
  title: string;
  description: string;
  tier: 1 | 2;
  sources: Source[];
  /** What changed from the source, in the POLISH.md vocabulary. */
  polishNotes: string[];
  props: PropDoc[];
};

export const defineMeta = (meta: ItemMeta) => meta;
