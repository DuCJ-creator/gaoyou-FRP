export type GalleryImage = {
  name: string;
  url: string;
};

/**
 * One image folder, as produced by scripts/sync-galleries.mjs into
 * app/generated/<project>.json. `pinned` galleries come from the optional
 * data.json "galleries" list (custom title, shown first); every other
 * folder under images/<project>/ is auto-discovered.
 */
export type Gallery = {
  folder: string;
  name: string;
  titleZh: string;
  titleEn: string;
  pinned: boolean;
  images: GalleryImage[];
};
