'use client';

import type { CSSProperties, MouseEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

import manifest from '../generated/projects.json';
import coverG7 from '../assets/cover-g7.jpg';
import coverG8 from '../assets/cover-g8.jpg';
import coverG9 from '../assets/cover-g9.jpg';
import logoIvocab from '../assets/logo-ivocab.png';
import logoAiWriting from '../assets/logo-ai-writing.png';
import logoGold from '../assets/logo-gold.png';

/**
 * Editorial home page: deep-green masthead, then five arched "door" cards
 * straddling the hero boundary, all on one skeleton so nothing jars.
 * Projects 02–04 carry the calm CHHS watercolour covers (lots of white
 * space, the two students from behind); 01 and 05 carry their project logo small and far
 * away on a pale parchment panel, lots of white space around it. The lower title block is
 * identical on all five. Project names/numbers come from each data.json
 * via scripts/sync-galleries.mjs; only colour/cover per project is fixed
 * here (design, not content).
 */
const doorDesign: Record<string, { color: string; accent: string; cover?: typeof coverG7; logo?: typeof logoIvocab; chip?: string; focus?: string }> = {
  ivocab: { color: '#5f4517', accent: '#8a5f18', logo: logoIvocab, chip: '單字 · WORDS' },
  stories: { color: '#2c4638', accent: '#3a5c49', cover: coverG7, chip: 'G7 · 啟程 WANDER', focus: '38% 42%' },
  world: { color: '#671f30', accent: '#7d2a3c', cover: coverG8, chip: 'G8 · 拓展 EXPLORE', focus: '42% 42%' },
  science: { color: '#27514d', accent: '#35665f', cover: coverG9, chip: 'G9 · 探究 DISCOVER', focus: '56% 38%' },
  'ai-writing': { color: '#33365a', accent: '#454a73', logo: logoAiWriting, chip: '寫作 · WRITE' },
};

const projects = manifest.projects.map((project) => ({
  ...project,
  color: doorDesign[project.slug]?.color ?? '#571a29',
  accent: doorDesign[project.slug]?.accent ?? '#671f30',
  cover: doorDesign[project.slug]?.cover,
  logo: doorDesign[project.slug]?.logo,
  chip: doorDesign[project.slug]?.chip,
  focus: doorDesign[project.slug]?.focus ?? '50% 50%',
}));

export default function DoorPortalHome() {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
  const router = useRouter();
  const timer = useRef<number | null>(null);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    projects.forEach((project) => router.prefetch(project.href));
    return () => { if (timer.current) window.clearTimeout(timer.current); };
  }, [router]);

  const enterDoor = (event: MouseEvent<HTMLAnchorElement>, index: number) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (active !== null) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.location.assign(`${basePath}${projects[index].href}/`);
      return;
    }
    setActive(index);
    timer.current = window.setTimeout(() => window.location.assign(`${basePath}${projects[index].href}/`), 720);
  };

  const activeProject = active === null ? null : projects[active];

  return (
    <main className={`portal-home ${active !== null ? 'is-entering' : ''}`}>
      <header className="portal-hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="portal-crest" src={logoGold.src} alt="忠信學校校徽" />
        <div className="portal-hero-inner">
          <p className="portal-eyebrow">忠信學校</p>
          <h1 className="portal-title">忠信FRP雙語教案特色課程</h1>
          <p className="portal-english">Signature Bi-Lingual Courses @ FRP CHHS</p>
          <div className="portal-rule" aria-hidden="true"><i /></div>
          <p className="portal-subtitle">五種探索，打開學習的五扇門</p>
        </div>
      </header>

      <nav className="portal-arches" aria-label="特色課程入口 / Signature course entrances">
        {projects.map((project, index) => (
          <a
            key={project.number}
            href={`${basePath}${project.href}/`}
            onClick={(event) => enterDoor(event, index)}
            style={{ '--door-color': project.color, '--door-accent': project.accent, '--rise-delay': `${index * 90}ms` } as CSSProperties}
            className={`arch-card ${active === index ? 'is-selected' : ''} ${active !== null && active !== index ? 'is-dimmed' : ''}`}
            aria-label={`進入${project.title} / Enter ${project.english}`}
          >
            <span className={`arch-media ${project.cover ? 'has-cover' : 'has-logo'}`} aria-hidden="true">
              {project.cover ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={project.cover.src} alt="" style={{ objectPosition: project.focus }} />
                  <span className="arch-chip">{project.chip}</span>
                </>
              ) : (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="arch-logo" src={project.logo?.src} alt="" />
                  <span className="arch-chip">{project.chip}</span>
                </>
              )}
            </span>
            <span className="arch-body">
              <span className="arch-label">專案 {project.number} / PROJECT {project.number}</span>
              <strong>{project.title}</strong>
              <em>{project.english}</em>
              <i className="arch-enter" aria-hidden="true">進入 / ENTER →</i>
            </span>
          </a>
        ))}
      </nav>

      <footer className="portal-footer">
        <span>選擇一扇門，沿著路徑進入課程。</span>
        <span>Choose a door and follow its path into the course.</span>
      </footer>
      <div className="portal-transition" aria-hidden="true" />
      <p className="sr-only" aria-live="polite">{activeProject ? `正在進入${activeProject.title} / Entering ${activeProject.english}` : ''}</p>
    </main>
  );
}
