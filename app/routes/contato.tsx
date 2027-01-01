import { useState, useRef } from 'react';
import { Link } from '@remix-run/react';
import { Page, Arrow, email, profiles } from '~/components/Layout';
export const meta = () => [{ title: 'Contato — Rodolfo Silva' }];
export default function Contact() {
  const ref = useRef<HTMLAnchorElement>(null);
  const [label, setLabel] = useState('Copiar');
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setLabel('Copiado');
    } catch {
      if (ref.current) {
        window.getSelection()?.selectAllChildren(ref.current);
        setLabel('Selecionado');
      }
    }
  }
  return (
    <Page
      action={
        <Link to="/curriculo">
          Currículo <Arrow />
        </Link>
      }
    >
      <div className="contactBody">
        <h1>Vamos conversar.</h1>
        <p>
          Se quiser falar sobre engenharia, produto ou o Salão 365, me escreva.
        </p>
        <div className="line">
          <div>
            <small>E-mail</small>
            <a ref={ref} href={'mailto:' + email}>
              {email}
            </a>
          </div>
          <button className="glass" onClick={copy} aria-live="polite">
            {label}
          </button>
        </div>
        {Object.entries(profiles)
          .reverse()
          .map(([name, url]) => (
            <a
              className="line"
              key={url}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {name}
              <Arrow external />
            </a>
          ))}
      </div>
    </Page>
  );
}
