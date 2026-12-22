#!/usr/bin/env node
/**
 * Auto-sync galleries from the images/ folder.
 *
 * Maintenance rule: push image files, nothing else.
 *   images/<project>/<gallery-folder>/<image files>
 *
 * This script runs automatically before dev / build / build:pages / lint
 * (see package.json) and in GitHub Actions before the Pages build.
 * It regenerates app/generated/*.json (git-ignored, never edited by hand):
 *   - one manifest per project: galleries, image URLs, logo, project count
 *   - projects.json: home-page project list, taken from each data.json
 *
 * data.json "galleries" is now OPTIONAL. An entry there only pins a gallery
 * to the top of the page with a custom bilingual title. Every other folder
 * under images/<project>/ is discovered automatically and shown in the
 * auto-synced gallery picker. Deleting or renaming files/folders is picked
 * up on the next build in the same way.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const imagePattern = /\.(avif|gif|jpe?g|png|webp)$/i;
const logoExtensions = ['.png', '.jpg', '.jpeg', '.webp', '.svg', '.avif'];
const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
const warnings = [];

// --- Image source: site.config.ts, overridden by CI environment -----------
function imageSource() {
  let owner = '';
  let repo = '';
  let branch = 'main';
  const configPath = join(root, 'site.config.ts');
  if (existsSync(configPath)) {
    const text = readFileSync(configPath, 'utf8');
    owner = text.match(/owner:\s*'([^']+)'/)?.[1] ?? owner;
    repo = text.match(/repo:\s*'([^']+)'/)?.[1] ?? repo;
    branch = text.match(/branch:\s*'([^']+)'/)?.[1] ?? branch;
  }
  if (process.env.GITHUB_REPOSITORY?.includes('/')) {
    [owner, repo] = process.env.GITHUB_REPOSITORY.split('/');
  }
  if (process.env.GITHUB_REF_NAME) branch = process.env.GITHUB_REF_NAME;
  return { owner, repo, branch };
}

const { owner, repo, branch } = imageSource();
if (!owner || !repo) {
  console.error('[sync] site.config.ts must set githubImages.owner and .repo');
  process.exit(1);
}

const rawUrl = (repoPath) =>
  `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/` +
  repoPath.split('/').map(encodeURIComponent).join('/');

// --- Helpers ----------------------------------------------------------------
const listDir = (path) => (existsSync(path) ? readdirSync(path, { withFileTypes: true }) : []);
const natural = (a, b) => collator.compare(a, b);

/** cover.* first, then natural order so p2 comes before p10 and 2 before 10. */
function sortImages(names) {
  return [...names].sort((a, b) => {
    const aCover = /^cover\./i.test(a) ? 0 : 1;
    const bCover = /^cover\./i.test(b) ? 0 : 1;
    return aCover - bCover || natural(a, b);
  });
}

function prettify(name) {
  return name
    .replace(/[-_]+/g, ' ')
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

/** Bilingual title derived from the folder name; data.json may override it. */
function deriveTitle(name) {
  let match = name.match(/^story-(\d+)$/i);
  if (match) return { titleZh: `故事 ${match[1]}`, titleEn: `Story ${match[1]}` };
  match = name.match(/^([IVX]+)-R(\d+)$/i);
  if (match) {
    const code = `${match[1].toUpperCase()}-R${match[2]}`;
    return { titleZh: `閱讀 ${code}`, titleEn: `Reading ${code}` };
  }
  match = name.match(/^project(\d+)$/i);
  if (match) return { titleZh: `專案 ${match[1]}`, titleEn: `Project ${match[1]}` };
  const pretty = prettify(name);
  return { titleZh: pretty, titleEn: pretty };
}

function galleryFromFolder(slug, name, pinnedTitle) {
  const folder = name ? `images/${slug}/${name}` : `images/${slug}`;
  const dir = join(root, folder);
  const entries = listDir(dir);
  const files = entries.filter((entry) => entry.isFile()).map((entry) => entry.name);
  for (const file of files) {
    if (!imagePattern.test(file) && file !== '.gitkeep') {
      warnings.push(`${folder}/${file} is not a supported image (avif/gif/jpg/png/webp); skipped`);
    }
  }
  const images = sortImages(files.filter((file) => imagePattern.test(file))).map((file) => ({
    name: file.replace(/[-_]/g, ' ').replace(/\.[^.]+$/, ''),
    url: rawUrl(`${folder}/${file}`),
  }));
  const title = pinnedTitle ?? (name ? deriveTitle(name) : { titleZh: '最新圖片', titleEn: 'Latest Images' });
  return { folder, name: name || 'latest', ...title, pinned: Boolean(pinnedTitle), images };
}

// --- Discover projects from app/projects/<slug>/data.json -------------------
const projectsDir = join(root, 'app', 'projects');
const slugs = listDir(projectsDir)
  .filter((entry) => entry.isDirectory() && existsSync(join(projectsDir, entry.name, 'data.json')))
  .map((entry) => entry.name)
  .sort(natural);

for (const entry of listDir(join(root, 'images'))) {
  if (entry.isDirectory() && !slugs.includes(entry.name)) {
    warnings.push(
      `images/${entry.name}/ has no matching app/projects/${entry.name}/data.json; ` +
        'folder names must match a project slug exactly, so these images are not shown',
    );
  }
}

const generatedDir = join(root, 'app', 'generated');
mkdirSync(generatedDir, { recursive: true });
for (const file of readdirSync(generatedDir)) {
  if (file.endsWith('.json')) rmSync(join(generatedDir, file));
}

const homeProjects = [];
let totalGalleries = 0;
let totalImages = 0;
let totalAuto = 0;

for (const slug of slugs) {
  const data = JSON.parse(readFileSync(join(projectsDir, slug, 'data.json'), 'utf8'));
  homeProjects.push({
    slug,
    number: data.number ?? '',
    title: data.title ?? slug,
    english: data.english ?? slug,
    href: `/projects/${slug}`,
  });

  // Optional pinned galleries from data.json: custom title + top placement.
  const pinned = (data.galleries ?? []).map((gallery) => ({
    folder: String(gallery.folder ?? '').replace(/^\/+|\/+$/g, ''),
    titleZh: gallery.titleZh,
    titleEn: gallery.titleEn,
  }));
  const pinnedFolders = new Set(pinned.map((gallery) => gallery.folder));
  // Folders listed in data.json "hiddenGalleries" stay in the repo but are
  // not shown on the page and are not auto-discovered either.
  const hiddenFolders = new Set(
    (data.hiddenGalleries ?? []).map((folder) => String(folder).replace(/^\/+|\/+$/g, '')),
  );

  const galleries = [];
  for (const pin of pinned) {
    const prefix = `images/${slug}/`;
    const name = pin.folder.startsWith(prefix) ? pin.folder.slice(prefix.length) : pin.folder.split('/').pop();
    const gallery = galleryFromFolder(slug, name, { titleZh: pin.titleZh, titleEn: pin.titleEn });
    gallery.folder = pin.folder;
    if (!gallery.images.length) warnings.push(`pinned gallery ${pin.folder} has no images`);
    galleries.push(gallery);
  }

  // Everything else under images/<slug>/ is auto-discovered.
  const projectImagesDir = join(root, 'images', slug);
  const autoNames = listDir(projectImagesDir)
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => !pinnedFolders.has(`images/${slug}/${name}`) && !hiddenFolders.has(`images/${slug}/${name}`))
    .sort(natural);
  // Images dropped directly into images/<slug>/ form one "Latest Images" set.
  const hasRootImages = listDir(projectImagesDir).some(
    (entry) => entry.isFile() && imagePattern.test(entry.name),
  );
  if (hasRootImages && !pinnedFolders.has(`images/${slug}`)) autoNames.unshift('');

  let autoCount = 0;
  for (const name of autoNames) {
    const gallery = galleryFromFolder(slug, name, null);
    if (!gallery.images.length) {
      if (name) warnings.push(`images/${slug}/${name}/ contains no supported images; skipped`);
      continue;
    }
    galleries.push(gallery);
    autoCount += 1;
  }

  // Logo auto-detected from public/logos/<slug>.* (any common extension).
  const logoFile = logoExtensions
    .map((ext) => `${slug}${ext}`)
    .find((file) => existsSync(join(root, 'public', 'logos', file)) && statSync(join(root, 'public', 'logos', file)).isFile());

  const imageCount = galleries.reduce((sum, gallery) => sum + gallery.images.length, 0);
  totalGalleries += galleries.length;
  totalImages += imageCount;
  totalAuto += autoCount;

  writeFileSync(
    join(generatedDir, `${slug}.json`),
    `${JSON.stringify(
      {
        slug,
        logoSrc: logoFile ? `/logos/${logoFile}` : null,
        totalProjects: slugs.length,
        galleries,
      },
      null,
      2,
    )}\n`,
  );
  console.log(
    `[sync] ${slug}: ${galleries.length} galleries (${pinned.length} pinned, ${autoCount} auto), ${imageCount} images`,
  );
}

homeProjects.sort((a, b) => natural(a.number, b.number));
writeFileSync(join(generatedDir, 'projects.json'), `${JSON.stringify({ projects: homeProjects }, null, 2)}\n`);

console.log(
  `[sync] done: ${slugs.length} projects, ${totalGalleries} galleries (${totalAuto} auto-discovered), ${totalImages} images`,
);
for (const warning of warnings) console.warn(`[sync] warning: ${warning}`);
