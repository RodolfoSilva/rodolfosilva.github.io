import parseFrontMatter from 'front-matter';
import path from 'path';
import { readdir, readFile } from 'fs/promises';
import { parseMdx } from './parse-mdx';
type Attributes = {
  title: string;
  slug: string;
  date: string;
  tags?: string[];
  description?: string;
  lang?: string;
};
const topics: Record<string, string> = {
  'github-actions': 'Infraestrutura',
  elixir: 'Elixir',
  python: 'Python',
  php: 'PHP',
  javascript: 'JavaScript',
  opensource: 'Ferramentas',
  utilitarios: 'Utilitários',
  outros: 'Notas',
};
const dir = path.join(__dirname, '../../src/_posts');
async function articles() {
  const files = (await readdir(dir))
    .filter((name) => /\.mdx?$/.test(name))
    .sort()
    .reverse();
  return Promise.all(
    files.map(async (name) => {
      const source = await readFile(path.join(dir, name), 'utf8');
      const { attributes: a, body } = parseFrontMatter<Attributes>(source);
      const slug =
        '/' +
        (a.slug || name.replace(/\.mdx?$/, '')).replace(/^\/+|\/+$/g, '') +
        '/';
      const topic = slug.split('/')[1];
      return {
        source,
        summary: {
          slug,
          title: a.title,
          date: new Date(a.date).toISOString(),
          topic: topics[topic] ?? topic,
          lang: a.lang ?? 'pt-BR',
          minutes: Math.max(
            1,
            Math.ceil(body.trim().split(/\s+/).length / 190),
          ),
          description: a.description,
          tags: a.tags ?? [],
        },
      };
    }),
  );
}
export type Summary = Awaited<ReturnType<typeof articles>>[number]['summary'];
export async function getPosts() {
  return (await articles()).map((p) => p.summary);
}
export async function getPost(path: string) {
  const posts = await articles();
  const slug = '/' + path.replace(/^\/+|\/+$/g, '') + '/';
  const i = posts.findIndex((p) => p.summary.slug === slug);
  if (i < 0) return;
  const { code } = await parseMdx(posts[i].source);
  return {
    code,
    post: posts[i].summary,
    next: posts[(i + 1) % posts.length].summary,
  };
}
