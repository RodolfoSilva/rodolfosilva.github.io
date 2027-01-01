import { Link } from '@remix-run/react';
import type { ReactNode } from 'react';
export const email = 'readme@rodolfosilva.com';
export const profiles = {
  'Salão 365': 'https://salao365.com/',
  GitHub: 'https://github.com/rodolfosilva',
  LinkedIn: 'https://www.linkedin.com/in/ro-dolfosilva/',
};
export function Arrow({
  external = false,
  angle = 0,
}: {
  external?: boolean;
  angle?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      className="arrow"
      style={{ transform: 'rotate(' + angle + 'deg)' }}
    >
      <use href={external ? '#external' : '#arrow'} />
    </svg>
  );
}
export function Portrait() {
  return <img src="/rodolfo.jpg" alt="" width="52" height="52" />;
}
export function ProfileLinks({
  includeProduct = true,
}: {
  includeProduct?: boolean;
}) {
  return (
    <div className="links">
      {!includeProduct && <a href={'mailto:' + email}>{email}</a>}
      {Object.entries(profiles)
        .slice(includeProduct ? 0 : 1)
        .map(([name, url]) => (
          <a key={url} href={url} target="_blank" rel="noopener noreferrer">
            {name}
            <Arrow external />
          </a>
        ))}
    </div>
  );
}
export function Page({
  children,
  back,
  action,
}: {
  children: ReactNode;
  back?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <main id="detail">
      <div className="topbar">
        {back ?? (
          <Link className="back" to="/">
            <Arrow /> Início
          </Link>
        )}
        {action ?? (
          <Link className="glass" to="/contato">
            Contato <Arrow />
          </Link>
        )}
      </div>
      {children}
    </main>
  );
}
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="world">
      <svg
        aria-hidden="true"
        style={{ position: 'absolute', width: 0, height: 0 }}
      >
        <defs>
          <symbol viewBox="0 0 58 30" id="monogram">
            <path
              fill="currentColor"
              d="M0 29 10 1h15c8 0 10 6 6 12-1.6 2.3-4 3.9-7.5 4.7L28 29h-9l-4.5-13L10 29zm15-15h5c4 0 7-6 3-6h-6zM57 1H42C31 1 27 14 36 17L43 19Q46 22 40 22H29L27 29H41C54 29 57 16 48 13L40 10Q39 8 43 8H55Z"
              fillRule="evenodd"
            />
          </symbol>
          <symbol viewBox="0 0 16 16" id="external">
            <path
              d="M3 13 13 3M3 3h10v10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.35"
            />
          </symbol>
          <symbol viewBox="0 0 20 20" id="arrow">
            <path
              d="M2 10h16m-7-7 7 7-7 7"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.35"
            />
          </symbol>
        </defs>
      </svg>
      {children}
    </div>
  );
}
