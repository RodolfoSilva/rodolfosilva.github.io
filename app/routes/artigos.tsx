import { Link, useLoaderData, useSearchParams } from '@remix-run/react';
import { getPosts } from '~/utils/post';
import { Page, Arrow } from '~/components/Layout';
export const meta = () => [{ title: 'Artigos — Rodolfo Silva' }];
export const loader = async () => getPosts();
// The loader returns the entire index. Query changes only filter it in the browser.
export const shouldRevalidate = () => false;
const fold = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
export default function Archive() {
  const posts = useLoaderData<typeof loader>();
  const [query, setQuery] = useSearchParams();
  const search = query.get('q') ?? '';
  const results = posts.filter((p) =>
    fold([p.title, p.topic, ...p.tags].join(' ')).includes(fold(search.trim())),
  );
  return (
    <Page>
      <h1>Artigos</h1>
      <form className="filter" role="search">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          stroke="currentColor"
          strokeWidth="1.6"
          fill="none"
        >
          <circle cx="10" cy="10" r="7" />
          <path d="m15 15 6 6" />
        </svg>
        <input
          name="q"
          type="search"
          placeholder="Buscar por título ou assunto"
          aria-label="Buscar artigos"
          defaultValue={search}
          onChange={(e) =>
            setQuery(e.target.value ? { q: e.target.value } : {}, {
              replace: true,
              preventScrollReset: true,
            })
          }
        />
        <span id="count" aria-live="polite">
          {results.length}
        </span>
      </form>
      {results.map((p) => (
        <Link
          className="entry"
          key={p.slug}
          to={p.slug}
          state={{ archive: search }}
        >
          <div>
            <small>
              {p.topic} · {p.minutes} min{p.lang === 'en' ? ' · Em inglês' : ''}
            </small>
            <h3>{p.title}</h3>
          </div>
          <Arrow />
        </Link>
      ))}
      {!results.length && (
        <p className="label">
          Nenhum artigo encontrado. Tente outro título ou assunto.
        </p>
      )}
    </Page>
  );
}
