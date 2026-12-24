import Link from 'next/link';
import GalleryBrowser from './GalleryBrowser';
import ImageCarousel from './ImageCarousel';
import type { Gallery } from './galleries';

export type ProjectData = {
  number: string;
  title: string;
  english: string;
  taglineZh: string;
  taglineEn: string;
  introZh: string;
  introEn: string;
  theme: string;
  symbol: string;
  logo: { src: string; altZh: string; altEn: string };
  /** Optional: pin a folder to the top with a custom title. All other
   *  folders under images/<project>/ are auto-discovered at build time. */
  galleries?: { titleZh: string; titleEn: string; folder: string }[];
  /** Eyebrow label for the pinned galleries (e.g. 活動照片 / Activity Photos). */
  pinnedLabelZh?: string;
  pinnedLabelEn?: string;
  /** When set, the online picture book is embedded where the auto-synced
   *  gallery used to be, and the auto gallery is not shown (its images
   *  duplicate the picture book). */
  pictureBook?: { titleZh: string; titleEn: string; url: string };
  embeds: { titleZh: string; titleEn: string; url: string }[];
  sections: { titleZh: string; titleEn: string; textZh: string; textEn: string }[];
  youtube: { titleZh: string; titleEn: string; url: string }[];
  links: { labelZh: string; labelEn: string; url: string }[];
};

const isSafeUrl = (url: string) => /^(https?:\/\/|\/)/.test(url);

export default function ProjectIndex({
  data,
  galleries,
  logoSrc: syncedLogoSrc,
  totalProjects,
}: {
  data: ProjectData;
  /** From app/generated/<project>.json, regenerated on every build. */
  galleries: Gallery[];
  /** Auto-detected public/logos/<project>.* file, if one exists. */
  logoSrc?: string | null;
  totalProjects?: number;
}) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
  const rawLogoSrc = syncedLogoSrc || data.logo.src;
  const logoSrc = rawLogoSrc.startsWith('/') ? `${basePath}${rawLogoSrc}` : rawLogoSrc;
  const showLogo = logoSrc && isSafeUrl(logoSrc);
  const pinnedGalleries = galleries.filter((gallery) => gallery.pinned);
  const autoGalleries = galleries.filter((gallery) => !gallery.pinned);

  return (
    <main className={`simple-project ${data.theme}`}>
      <nav className="simple-nav">
        <Link className="brand" href="/">
          <span className="brand-mark">忠</span>
          <span className="brand-copy"><b>忠信FRP雙語教案特色課程</b><small>Signature Bi-Lingual Courses @ FRP CHHS</small></span>
        </Link>
        <Link href="/">回到五個專案 / All Projects</Link>
      </nav>

      <header className="simple-hero">
        <div>
          <p>專案 {data.number} / PROJECT {data.number}</p>
          <h1>{data.title}</h1>
          <span>{data.english}</span>
        </div>
        <div className="project-logo" aria-label="專案標誌 / Project logo">
          {showLogo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoSrc} alt={`${data.logo.altZh} / ${data.logo.altEn}`} />
          ) : (
            <><strong aria-hidden="true">{data.symbol}</strong><p>專案標誌<br /><span>PROJECT LOGO</span></p></>
          )}
        </div>
        <p className="simple-intro">{data.introZh}<span>{data.introEn}</span></p>
      </header>

      {data.pictureBook ? (
        <section className="embed-section" aria-labelledby={`picture-book-title-${data.number}`}>
          <div className="simple-section-title">
            <p>線上繪本 / ONLINE PICTURE BOOK</p>
            <h2 id={`picture-book-title-${data.number}`}>{data.pictureBook.titleZh}<span>{data.pictureBook.titleEn}</span></h2>
          </div>
          <div className="embed-frame">
            <iframe src={data.pictureBook.url} title={`${data.pictureBook.titleZh} / ${data.pictureBook.titleEn}`} loading="lazy" allowFullScreen sandbox="allow-forms allow-popups allow-presentation allow-same-origin allow-scripts" />
            <a href={data.pictureBook.url} target="_blank" rel="noreferrer">無法顯示？另開頁面 / Open in a new tab ↗</a>
          </div>
        </section>
      ) : (
        <GalleryBrowser galleries={autoGalleries} projectNumber={data.number} />
      )}

      {pinnedGalleries.map((gallery, index) => (
        <section className="carousel-section" aria-labelledby={`gallery-title-${data.number}-${index}`} key={gallery.folder}>
          <div className="simple-section-title">
            <p>{data.pinnedLabelZh ?? '圖片集'} {String(index + 1).padStart(2, '0')} / {(data.pinnedLabelEn ?? 'Gallery').toUpperCase()} {String(index + 1).padStart(2, '0')}</p>
            <h2 id={`gallery-title-${data.number}-${index}`}>{gallery.titleZh}<span>{gallery.titleEn}</span></h2>
          </div>
          <ImageCarousel slides={gallery.images} title={`${gallery.titleZh} / ${gallery.titleEn}`} />
        </section>
      ))}

      {data.sections.length > 0 && (
        <section className="text-section">
          {data.sections.map((section) => (
            <article key={section.titleEn}>
              <h2>{section.titleZh}<span>{section.titleEn}</span></h2>
              <p>{section.textZh}<span>{section.textEn}</span></p>
            </article>
          ))}
        </section>
      )}

      {data.embeds.map((embed, index) => {
        const showEmbed = embed.url && /^https?:\/\//.test(embed.url);
        return (
          <section className="embed-section" aria-labelledby={`embed-title-${data.number}-${index}`} key={`${embed.titleEn}-${index}`}>
            <div className="simple-section-title">
              <p>外部頁面 {String(index + 1).padStart(2, '0')} / EXTERNAL PAGE {String(index + 1).padStart(2, '0')}</p>
              <h2 id={`embed-title-${data.number}-${index}`}>{embed.titleZh}<span>{embed.titleEn}</span></h2>
            </div>
            {showEmbed ? (
              <div className="embed-frame">
                <iframe src={embed.url} title={`${embed.titleZh} / ${embed.titleEn}`} loading="lazy" allowFullScreen sandbox="allow-forms allow-popups allow-presentation allow-same-origin allow-scripts" />
                <a href={embed.url} target="_blank" rel="noreferrer">無法顯示？另開頁面 / Open in a new tab ↗</a>
              </div>
            ) : (
              <div className="embed-empty"><span>IFRAME {String(index + 1).padStart(2, '0')}</span><p>在 data.json 填入外部網址後，頁面會嵌入顯示在這裡。<br />Add an external URL in data.json to embed the page here.</p></div>
            )}
          </section>
        );
      })}

      {(data.youtube.length > 0 || data.links.length > 0) && (
        <section className="link-section" aria-label="影音與延伸連結 / Videos and additional links">
          {data.youtube.map((video) => <a key={video.url} href={video.url} target="_blank" rel="noreferrer">▶ {video.titleZh} / {video.titleEn}</a>)}
          {data.links.map((link) => <a key={link.url} href={link.url} target="_blank" rel="noreferrer">{link.labelZh} / {link.labelEn} ↗</a>)}
        </section>
      )}

      <footer className="project-footer"><span>{data.taglineZh} / {data.taglineEn}</span><span>專案 {data.number} / PROJECT {data.number}{totalProjects ? ` OF ${String(totalProjects).padStart(2, '0')}` : ''}</span></footer>
    </main>
  );
}
