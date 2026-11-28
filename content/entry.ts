import type { ComponentType } from "react";
import type { ItemMeta } from "./types";

export type Entry = {
  meta: ItemMeta;
  Demo: ComponentType;
  /** Repo-relative paths of the item's source files. */
  files: string[];
  demoFile: string;
  dependencies: string[];
  registryDependencies: string[];
};
