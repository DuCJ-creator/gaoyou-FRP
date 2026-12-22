'use client';

import type { CSSProperties, MouseEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

import manifest from '../generated/projects.json';

/**
 * Project names/numbers come from each app/projects/<slug>/data.json via
 * scripts/sync-galleries.mjs, so editing a title there updates the home
 * page on the next build. Only the door position/colour (artwork layout)
 * is fixed here.
 */
const doorDesign: Record<string, { x: number; color: string }> = {
  ivocab: { x: 11.5, color: '#dda11f' },
  stories: { x: 30.5, color: '#b85838' },
  world: { x: 50.5, color: '#718f5f' },
  science: { x: 70, color: '#287a87' },
  'ai-writing': { x: 89, color: '#303d74' },
};

const projects = manifest.projects.map((project, index, all) => ({
  ...project,
  x: doorDesign[project.slug]?.x ?? ((index + 0.5) / all.length) * 100,
  color: doorDesign[project.slug]?.color ?? '#5d6863',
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
    timer.current = window.setTimeout(() => window.location.assign(`${basePath}${projects[index].href}/`), 950);
  };

  const activeProject = active === null ? null : projects[active];
  const transitionStyle = activeProject ? ({ '--portal-x': `${activeProject.x}%`, '--portal-color': activeProject.color } as CSSProperties) : undefined;

  return (
    <main className={`portal-home ${active !== null ? 'is-entering' : ''}`} style={transitionStyle}>
      <h1 className="sr-only">忠信雙語教案特色課程 / Signature Bi-Lingual Courses @ FRP CHHS</h1>
      <header className="portal-masthead">
        <p className="portal-eyebrow">忠信學校附設初中階段 · FRP 雙語教案</p>
        <p className="portal-title">忠信雙語教案特色課程</p>
        <span>Signature Bi-Lingual Courses @ FRP CHHS</span>
        <div className="portal-rule" aria-hidden="true"><i /></div>
        <p className="portal-subtitle">五種探索，打開學習的五扇門</p>
      </header>

      <section className="portal-scene" aria-label="選擇一扇門進入特色課程 / Choose a door to enter a signature course">
        <div className="portal-stage">
          {/* The supplied social-preview artwork is used as the interactive home scene. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="portal-artwork" src={`${basePath}/og.png`} alt="五條彩色道路通往五扇學習之門 / Five colorful paths leading to five doors of learning" />
          <div className="portal-light" aria-hidden="true" />
          {projects.map((project, index) => (
            <a
              className={`portal-door ${active === index ? 'is-selected' : ''}`}
              href={`${basePath}${project.href}/`}
              key={project.number}
              onClick={(event) => enterDoor(event, index)}
              style={{ '--door-x': `${project.x}%`, '--door-color': project.color } as CSSProperties}
              aria-label={`進入${project.title} / Enter ${project.english}`}
            >
              <span>{project.title} / {project.english}</span>
            </a>
          ))}
        </div>

        <nav className="portal-links" aria-label="特色課程入口 / Signature course entrances">
          {projects.map((project, index) => (
            <a
              href={`${basePath}${project.href}/`}
              key={project.number}
              onClick={(event) => enterDoor(event, index)}
              style={{ '--door-color': project.color } as CSSProperties}
              className={active === index ? 'is-selected' : ''}
            >
              <span>專案 {project.number} / PROJECT {project.number}</span>
              <strong>{project.title}</strong>
              <em>{project.english}</em>
              <i aria-hidden="true">進入 / ENTER →</i>
            </a>
          ))}
        </nav>
      </section>

      <footer className="portal-footer">
        <span>選擇一扇門，沿著路徑進入課程。</span>
        <span>Choose a door and follow its path into the course.</span>
      </footer>
      <div className="portal-transition" aria-hidden="true" />
      <p className="sr-only" aria-live="polite">{activeProject ? `正在進入${activeProject.title} / Entering ${activeProject.english}` : ''}</p>
    </main>
  );
}
