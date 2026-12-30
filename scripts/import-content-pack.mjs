import fs from 'node:fs/promises';
import path from 'node:path';
import { JSDOM } from 'jsdom';

// The reviewed reading copies are retained beside the supplied Markdown.
// Unreviewed practical articles remain outside the production bundle.
const root = process.cwd();
const directory = path.join(root, 'docs/content-pack-20261230');
const index = JSON.parse(await fs.readFile(path.join(directory, 'content-index.json'), 'utf8'));
const images = JSON.parse(await fs.readFile(path.join(directory, 'image-variants.json'), 'utf8'));
const publication = JSON.parse(await fs.readFile(path.join(directory, 'publication.json'), 'utf8'));
const eligible = new Set(publication.publishNumbers);
const draftPaths = new Map(index.map(item => [path.basename(item.preview), item.slug]));
const categories = {
  1: 'Road Rules', 2: 'Road Rules', 3: 'Road Rules', 4: 'Road Rules',
  5: 'Road Rules', 6: 'Road Rules', 7: 'Road Rules', 8: 'Parking',
  9: 'Seasonal Driving', 10: 'Road Test Planning', 11: 'Vehicle Guides',
  12: 'Vehicle Guides', 13: 'Parent Practice', 22: 'Lesson Planning',
  23: 'Community', 24: 'Driver Education', 25: 'Driving Careers', 26: 'Returning Drivers',
};
const related = {
  10: ['pass-road-test', 'icbc-road-test-victoria-mckenzie-office'],
  13: ['parents-teen-drivers-victoria-bc-guide'],
  22: ['driving-lessons-cost-victoria-bc-2026', 'how-many-driving-lessons-before-victoria-driving-test'],
  23: ['weekday-driving-lessons-victoria'],
  24: ['choosing-driving-school-first-time-victoria-langford', 'bc-glp-changes-2026'],
  25: ['choosing-driving-school-first-time-victoria-langford'],
  26: ['returning-to-driving-victoria-refresher-lessons', 'helping-parent-era-preparation-victoria'],
};

const articles = [];
for (const item of index.filter(item => item.kind === 'article' && eligible.has(item.number))) {
  const document = new JSDOM(await fs.readFile(path.join(directory, item.preview), 'utf8')).window.document;
  const body = document.querySelector('main.article');
  if (!body) throw new Error(`Missing article body: ${item.source}`);
  body.querySelector(':scope > a')?.remove();
  body.querySelector('h1')?.remove();
  body.querySelectorAll('.review-note, .footer, .caption').forEach(element => element.remove());
  const cover = body.querySelector('img');
  if (!cover) throw new Error(`Missing cover: ${item.source}`);
  cover.closest('p').remove();

  for (const link of body.querySelectorAll('a')) {
    let href = link.getAttribute('href') || '';
    if (href.startsWith('https://www.shanayasdrivingschool.com/')) href = href.replace('https://www.shanayasdrivingschool.com', '');
    if (href.includes('preview/') || (/\.html$/.test(href) && !href.startsWith('http'))) {
      href = draftPaths.get(path.basename(href)) || href;
    }
    if (href.startsWith('../')) throw new Error(`Unresolved preview link: ${href}`);
    if (!/^(\/[^/]|https:\/\/|mailto:|tel:|#)/.test(href)) throw new Error(`Unexpected link: ${href}`);
    link.setAttribute('href', href);
  }
  for (const table of body.querySelectorAll('table')) {
    const wrapper = table.parentElement;
    wrapper.className = 'my-7 overflow-x-auto rounded-xl border border-slate-200';
    wrapper.setAttribute('role', 'region');
    wrapper.setAttribute('tabindex', '0');
    if (!wrapper.getAttribute('aria-label')) throw new Error(`Unlabelled table: ${item.source}`);
    table.querySelectorAll('thead th').forEach(cell => cell.setAttribute('scope', 'col'));
  }
  if (body.querySelector('script, iframe, form, style, h1')) throw new Error(`Unexpected article markup: ${item.source}`);
  for (const element of body.querySelectorAll('*')) {
    for (const attribute of element.attributes) {
      if (/^on/i.test(attribute.name)) throw new Error(`Event attribute: ${item.source}`);
    }
  }

  const variants = images[path.basename(item.image)];
  const large = variants[1440];
  const srcset = [480, 800, 1440].map(width => `${variants[width].path} ${variants[width].width}w`).join(', ');
  const figure = document.createElement('figure');
  figure.className = 'mb-8';
  const image = document.createElement('img');
  image.src = large.path;
  image.srcset = srcset;
  image.sizes = '(min-width: 1200px) 560px, (min-width: 1024px) calc(100vw - 560px), (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)';
  image.alt = item.image_alt;
  image.width = large.width;
  image.height = large.height;
  image.loading = 'lazy';
  image.setAttribute('decoding', 'async');
  image.className = 'h-auto w-full rounded-xl bg-slate-100';
  const caption = document.createElement('figcaption');
  caption.className = 'mt-3 text-sm leading-relaxed text-slate-500';
  caption.textContent = item.image.endsWith('.webp')
    ? 'Shanaya’s Driving School vehicle photograph.'
    : 'Editorial illustration; the scene and people are illustrative.';
  figure.append(image, caption);
  body.prepend(figure);
  const html = body.innerHTML.trim();
  const wordCount = body.textContent.trim().split(/\s+/).length;
  const slug = item.slug.replace(/^\/blog\//, '').replace(/\/$/, '');
  articles.push({
    number: item.number,
    slug, title: item.title, seoTitle: item.title,
    description: item.description, canonicalPath: item.slug,
    heroImage: large.path, heroImageAlt: item.image_alt, heroImageSrcSet: srcset,
    heroImageWidth: large.width, heroImageHeight: large.height, heroImageInContent: true,
    author: "Shanaya's Driving School",
    date: 'December 30, 2026', datePublished: '2026-12-30', dateModified: '2026-12-30',
    category: categories[item.number], readTime: `${Math.max(1, Math.ceil(wordCount / 220))} min read`,
    relatedSlugs: related[item.number] || ['defensive-driving'],
    contentHtml: html,
  });
}
await fs.writeFile(path.join(directory, 'prepared-articles.json'), JSON.stringify(articles, null, 2) + '\n');
const publicArticles = articles.filter(article => eligible.has(article.number)).map(({ number, ...article }) => article);
await fs.writeFile(path.join(root, 'src/data/contentPackArticles.json'), JSON.stringify(publicArticles, null, 2) + '\n');
console.log(`Prepared ${articles.length} articles; selected ${publicArticles.length} for publication.`);
