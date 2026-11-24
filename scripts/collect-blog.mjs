/**
 * Collect data/blog/YYYY/MM/<title>-<lang>.md into data/blog-posts.json.
 * Posts sharing the same `key` are translations of each other; each one has
 * its own localized `slug`, title and description.
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { remark } from 'remark';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';
import { visit } from 'unist-util-visit';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const contentDir = path.join(root, 'data', 'blog');
const outFile = path.join(root, 'data', 'blog-posts.json');

function infoboxPlugin() {
  return (tree) => {
    visit(tree, 'blockquote', (node) => {
      const first = node.children?.[0];
      const text = first?.children?.[0];
      if (first?.type !== 'paragraph' || text?.type !== 'text') return;
      const match = text.value.match(/^\[!(TIP|NOTE|WARNING)\]\s*/);
      if (!match) return;
      text.value = text.value.slice(match[0].length);
      node.data = {
        hName: 'div',
        hProperties: {
          className: ['md-callout', `md-callout-${match[1].toLowerCase()}`],
        },
      };
    });
  };
}

function tocExtractPlugin(store) {
  if (!store) return () => {};
  return (tree) => {
    visit(tree, 'element', (node) => {
      if (node.tagName !== 'h2' || !node.properties?.id) return;
      let title = '';
      visit(node, 'text', (n) => { title += n.value; });
      if (title.trim()) store.push({ id: String(node.properties.id), title: title.trim() });
    });
  };
}

async function render(md, toc) {
  const file = await remark()
    .use(remarkGfm)
    .use(infoboxPlugin)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeSlug)
    .use(tocExtractPlugin, toc)
    .use(rehypeStringify)
    .process(md);
  return String(file);
}

async function* walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name.startsWith('_')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (entry.name.endsWith('.md')) yield full;
  }
}

const grouped = new Map();
const today = new Date().toISOString().slice(0, 10);
const includeFuture = process.env.BLOG_INCLUDE_FUTURE === '1';

for await (const full of walk(contentDir)) {
  const raw = await readFile(full, 'utf8');
  const { data, content } = matter(raw);
  const rel = path.relative(contentDir, full);
  const missing = ['key', 'lang', 'title', 'description', 'date', 'slug'].filter((key) => !data[key]);
  if (missing.length) {
    console.warn(`skip ${rel}: missing ${missing.join(', ')}`);
    continue;
  }
  if (data.draft) continue;
  const day = data.date instanceof Date
    ? data.date.toISOString().slice(0, 10)
    : String(data.date).slice(0, 10);
  if (day > today && !includeFuture) continue;

  const toc = [];
  const html = await render(content, toc);
  const words = content.split(/\s+/).filter(Boolean).length;
  const translation = {
    lang: String(data.lang),
    title: String(data.title),
    description: String(data.description),
    slug: String(data.slug),
    date: new Date(data.date).toISOString(),
    minutes: Math.max(1, Math.round(words / 200)),
    html,
    toc,
    image: data.image ? String(data.image) : `/img/blog/${path.dirname(rel)}/${data.slug}.webp`,
  };
  const key = String(data.key);
  if (!grouped.has(key)) {
    grouped.set(key, {
      key,
      categories: (data.categories ?? []).map(String),
      tags: (data.tags ?? []).map(String),
      translations: {},
    });
  }
  grouped.get(key).translations[translation.lang] = translation;
  console.log(`${translation.lang}: ${key} -> ${translation.slug}`);
}

const posts = [...grouped.values()].sort((a, b) => {
  const aDate = a.translations.en?.date ?? Object.values(a.translations)[0]?.date ?? '';
  const bDate = b.translations.en?.date ?? Object.values(b.translations)[0]?.date ?? '';
  return aDate < bDate ? 1 : -1;
});
await writeFile(outFile, JSON.stringify(posts, null, 2) + '\n');
console.log(`blog manifest: ${posts.length} keys -> data/blog-posts.json`);
