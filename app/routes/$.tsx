import { getMDXComponent } from 'mdx-bundler/client';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Link,
  useLoaderData,
  useLocation,
  useRouteError,
  isRouteErrorResponse,
} from '@remix-run/react';
import type { LoaderArgs, V2_MetaFunction } from '@remix-run/node';
import { getPost } from '~/utils/post';
import { Page, Portrait, Arrow } from '~/components/Layout';
import Discussion from '~/components/Discussion';
export const loader = async ({ params }: LoaderArgs) => {
  const result = await getPost(params['*'] ?? '');
  if (!result) throw new Response('Not found', { status: 404 });
  return result;
};
export const meta: V2_MetaFunction<typeof loader> = ({ data }) => {
  if (!data) return [{ title: 'Página indisponível — Rodolfo Silva' }];
  const { post } = data;
  return [
    { title: post.title },
    { property: 'og:title', content: post.title },
    { name: 'keywords', content: post.tags.join(', ') },
    ...(post.description
      ? [
          { name: 'description', content: post.description },
          { property: 'og:description', content: post.description },
        ]
      : []),
  ];
};
export function ErrorBoundary() {
  const error = useRouteError();
  return (
    <Page>
      <h1>
        {isRouteErrorResponse(error) && error.status === 404
          ? 'Página não encontrada'
          : 'Não foi possível carregar este artigo'}
      </h1>
      <Link to="/artigos">
        Ver artigos <Arrow />
      </Link>
    </Page>
  );
}
function Comments({ path, title }: { path: string; title: string }) {
  const [open, setOpen] = useState(false);
  return (
    <details onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>Comentários</summary>
      {open && <Discussion path={path} title={title} />}
    </details>
  );
}
function Progress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function update() {
      const length = Math.max(
        1,
        document.documentElement.scrollHeight - innerHeight,
      );
      const fraction = Math.min(1, Math.max(0, scrollY / length));
      if (ref.current) ref.current.style.transform = 'scaleX(' + fraction + ')';
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  return <div className="progress" ref={ref} />;
}
export default function Post() {
  const { post, code, next } = useLoaderData<typeof loader>();
  const Component = useMemo(() => getMDXComponent(code), [code]);
  const { state } = useLocation();
  const list = state?.archive
    ? '/artigos?q=' + encodeURIComponent(state.archive)
    : '/artigos';
  return (
    <Page
      back={
        <Link className="back" to={list}>
          <Arrow />
          Artigos
        </Link>
      }
      action={
        <>
          <Link to="/">Início</Link>
          <Progress key={post.slug} />
        </>
      }
    >
      <article>
        <span className="tag">
          {post.topic} · {post.minutes} min de leitura
        </span>
        <h1 lang={post.lang}>{post.title}</h1>
        <div className="by">
          <Portrait />
          <span>Rodolfo Silva</span>
          <time dateTime={post.date}>
            {new Date(post.date).toLocaleDateString('pt-BR', {
              timeZone: 'America/Bahia',
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </time>
        </div>
        <div className="prose" lang={post.lang}>
          <Component />
        </div>
        <Comments
          key={post.slug}
          path={post.slug.slice(1)}
          title={post.title}
        />
        <div className="btm">
          <Link to={next.slug} state={state}>
            <small>Próximo artigo</small>
            {next.title}
          </Link>
          <Arrow />
        </div>
      </article>
    </Page>
  );
}
