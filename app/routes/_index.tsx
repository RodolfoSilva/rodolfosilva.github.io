import { Link, useLoaderData } from '@remix-run/react';
import { getPosts } from '~/utils/post';
import { Arrow, ProfileLinks, Portrait } from '~/components/Layout';
import Sculpture from '~/components/Sculpture';
export const meta = () => [
  { title: 'Rodolfo Silva — Engenheiro de software e fundador do Salão 365' },
  { property: 'og:title', content: 'Rodolfo Silva' },
  {
    name: 'description',
    content:
      'Engenheiro de software e fundador do Salão 365. Trajetória profissional e artigos sobre engenharia de software.',
  },
];
export const loader = async () => (await getPosts()).slice(0, 2);
function Study({ square }: { square: boolean }) {
  return (
    <svg
      viewBox="0 0 96 96"
      className="study"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth=".75"
    >
      {Array.from({ length: 19 }, (_, i) =>
        square ? (
          <rect
            key={i}
            x="21"
            y="21"
            width="54"
            height="54"
            rx="12"
            transform={'rotate(' + i * 4.75 + ' 48 48)'}
            opacity={0.75 - 0.24 * Math.sin(i * 0.34)}
          />
        ) : (
          <ellipse
            key={i}
            cx="48"
            cy={27 + i * 2.35}
            rx="28"
            ry="11"
            transform="rotate(-20 48 48)"
            opacity={0.52 + 0.42 * Math.cos(i * 0.34)}
          />
        ),
      )}
    </svg>
  );
}
export default function Home() {
  const posts = useLoaderData<typeof loader>();
  return (
    <main>
      <div className="hero" id="start">
        <header>
          <svg className="mark" aria-label="RS">
            <use href="#monogram" />
          </svg>
          <nav>
            <a href="#sobre">Sobre</a>
            <Link to="/artigos">Artigos</Link>
            <Link to="/curriculo">Currículo</Link>
            <Link className="contact glass" to="/contato">
              Contato <Arrow />
            </Link>
          </nav>
        </header>
        <Sculpture />
        <div className="identity">
          <h1>
            Rodolfo
            <br />
            Silva<span>.</span>
          </h1>
          <p className="intro">
            Engenheiro de software
            <br />e fundador do <em>Salão 365.</em>
          </p>
        </div>
        <div className="rail">
          <a href="#sobre" className="walk">
            <Arrow angle={90} />
            Explorar
          </a>
        </div>
      </div>
      <section id="sobre">
        <div className="eyebrow">
          <Portrait />
          <span>Sobre mim</span>
        </div>
        <p className="bio">
          Hoje me dedico em tempo integral ao Salão&nbsp;365.{' '}
          <span>
            Ajudo profissionais da beleza a organizar a agenda e as finanças em
            um só app.
          </span>
        </p>
        <p className="career">
          Comecei a programar em 2008. Entrei na Infleet em 2020 como engenheiro
          de software e assumi como CTO em 2021. De janeiro de 2025 a dezembro
          de 2026, fui VP de Engenharia.
        </p>
        <ProfileLinks />
      </section>
      <section id="textos">
        <div className="sectionHead">
          <h2>Artigos</h2>
          <Link to="/artigos">
            Ver todos <Arrow />
          </Link>
        </div>
        {posts.map((p, i) => (
          <Link className="entry" key={p.slug} to={p.slug}>
            <Study square={i === 0} />
            <div>
              <small>
                {p.topic}
                {p.lang === 'en' ? ' · Em inglês' : ''}
              </small>
              <h3>{p.title}</h3>
            </div>
            <Arrow />
          </Link>
        ))}
      </section>
      <footer>
        <Link to="/contato" className="cta">
          Vamos conversar
          <Arrow external />
        </Link>
        <a className="glass" aria-label="Voltar ao início" href="#start">
          <Arrow angle={-90} />
        </a>
      </footer>
    </main>
  );
}
