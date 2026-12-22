'use client';

import { useCallback, useEffect, useState } from 'react';
import type { GalleryImage } from './galleries';

/**
 * Slides come from the build-time gallery manifest
 * (scripts/sync-galleries.mjs), so the browser never calls the GitHub API
 * and there is no per-folder request or rate limit to hit.
 */
export default function ImageCarousel({ slides, title }: { slides: GalleryImage[]; title: string }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback(
    (index: number) => {
      if (slides.length) setCurrent((index + slides.length) % slides.length);
    },
    [slides.length],
  );

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const timer = window.setInterval(() => goTo(current + 1), 5000);
    return () => window.clearInterval(timer);
  }, [current, goTo, paused, slides.length]);

  if (!slides.length) {
    return (
      <div className="carousel-empty">
        <span>圖片輪播 / IMAGE CAROUSEL</span>
        <p>這個資料夾目前沒有圖片。把圖片 push 到 GitHub 後會自動顯示在這裡。<br />No images yet. Push images to GitHub and they will appear here automatically.</p>
      </div>
    );
  }

  const index = Math.min(current, slides.length - 1);
  const slide = slides[index];

  return (
    <div className="carousel" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="carousel-stage" aria-live="polite">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={slide.url} alt={`${title}：${slide.name}`} loading="lazy" decoding="async" />
        <p>{slide.name} · {index + 1} / {slides.length}</p>
      </div>
      {slides.length > 1 && (
        <div className="carousel-controls">
          <button type="button" onClick={() => goTo(current - 1)} aria-label="上一張圖片 / Previous image">←</button>
          <div className="carousel-dots" aria-label="選擇圖片 / Choose an image">
            {slides.map((item, itemIndex) => (
              <button key={item.url} type="button" className={itemIndex === index ? 'active' : ''} onClick={() => goTo(itemIndex)} aria-label={`第 ${itemIndex + 1} 張 / Image ${itemIndex + 1}: ${item.name}`} />
            ))}
          </div>
          <button type="button" onClick={() => goTo(current + 1)} aria-label="下一張圖片 / Next image">→</button>
        </div>
      )}
      {slides.length > 1 && (
        <div className="carousel-thumbs" aria-label="圖片縮圖 / Image thumbnails">
          {slides.map((item, itemIndex) => (
            <button key={item.url} type="button" className={itemIndex === index ? 'active' : ''} onClick={() => goTo(itemIndex)} aria-label={`第 ${itemIndex + 1} 張 / Image ${itemIndex + 1}: ${item.name}`} aria-current={itemIndex === index}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.url} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
