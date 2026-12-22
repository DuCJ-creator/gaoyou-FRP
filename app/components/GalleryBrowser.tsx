'use client';

import { useState, useSyncExternalStore } from 'react';
import ImageCarousel from './ImageCarousel';
import type { Gallery } from './galleries';

/**
 * Auto-discovered galleries (every folder under images/<project>/ that is
 * not pinned in data.json). They are browsed one at a time instead of
 * stacking dozens of carousels down the page. A gallery can be linked
 * directly with #gallery=<folder-name>, e.g. #gallery=story-01.
 */
export default function GalleryBrowser({
  galleries,
  projectNumber,
}: {
  galleries: Gallery[];
  projectNumber: string;
}) {
  const [chosen, setChosen] = useState<number | null>(null);
  const hash = useSyncExternalStore(
    (onChange) => {
      window.addEventListener('hashchange', onChange);
      return () => window.removeEventListener('hashchange', onChange);
    },
    () => window.location.hash,
    () => '',
  );
  const hashName = hash.match(/^#gallery=(.+)$/)?.[1];
  const hashIndex = hashName
    ? galleries.findIndex((gallery) => gallery.name === decodeURIComponent(hashName))
    : -1;
  const selected = chosen ?? (hashIndex >= 0 ? hashIndex : 0);

  if (!galleries.length) return null;

  const choose = (index: number) => {
    const next = (index + galleries.length) % galleries.length;
    setChosen(next);
    window.history.replaceState(null, '', `#gallery=${encodeURIComponent(galleries[next].name)}`);
  };

  const gallery = galleries[Math.min(selected, galleries.length - 1)];

  return (
    <section
      className="carousel-section gallery-browser"
      aria-labelledby={`auto-gallery-title-${projectNumber}`}
    >
      <div className="simple-section-title">
        <p>自動同步圖片集 / AUTO-SYNCED GALLERIES</p>
        <h2 id={`auto-gallery-title-${projectNumber}`}>
          {gallery.titleZh}
          <span>{gallery.titleEn}</span>
        </h2>
        <p className="gallery-browser-note">
          共 {galleries.length} 組，push 新資料夾到 GitHub 後自動加入，不需改程式或 JSON。
          <span>{galleries.length} galleries, synced automatically from GitHub folders.</span>
        </p>
      </div>

      <div className="gallery-picker">
        <button type="button" onClick={() => choose(selected - 1)} aria-label="上一組圖片集 / Previous gallery">←</button>
        <label>
          <span className="sr-only">選擇圖片集 / Choose a gallery</span>
          <select value={selected} onChange={(event) => choose(Number(event.target.value))}>
            {galleries.map((item, index) => (
              <option key={item.folder} value={index}>
                {item.titleZh} / {item.titleEn}（{item.images.length} 張）
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={() => choose(selected + 1)} aria-label="下一組圖片集 / Next gallery">→</button>
      </div>

      <ImageCarousel
        key={gallery.folder}
        slides={gallery.images}
        title={`${gallery.titleZh} / ${gallery.titleEn}`}
      />
    </section>
  );
}
