import { Page, ProfileLinks } from '~/components/Layout';
export const meta = () => [{ title: 'Currículo — Rodolfo Silva' }];
const cv = [
  ['Salão 365', 'Fundador em tempo integral', 'Jan 2027 — Hoje'],
  ['Infleet', 'VP de Engenharia', 'Jan 2025 — Dez 2026'],
  ['Infleet', 'CTO', 'Jun 2021 — Dez 2024'],
  ['Infleet', 'Engenheiro de software', 'Jan 2020 — Jun 2021'],
  ['Agilize', 'Engenheiro de software', 'Jul 2016 — Dez 2019'],
  ['Capgemini', 'Consultor de tecnologia', 'Jun 2015 — Jul 2016'],
  ['EEEMBA', 'Programador', 'Ago 2014 — Jun 2015'],
  ['.COMPOS', 'Programador', 'Nov 2012 — Ago 2014'],
  ['JCL Tecnologia', 'Programador', 'Jul 2012 — Nov 2012'],
  ['EEEMBA', 'Programador', 'Jan 2011 — Jul 2012'],
  ['MegaDesign', 'Programador', 'Nov 2009 — Jan 2011'],
  ['Empacser Soft', 'Programador', 'Jan 2008 — Jan 2009'],
];
const school = [
  ['Faculdade Ruy Barbosa', 'Sistemas de Informação', '2012 — 2017'],
  ['EEEMBA', 'Técnico em Tecnologia da Informação', '2011'],
];

function rows(entries: string[][]) {
  return entries.map(([name, role, period]) => (
    <div className="cv-row" key={period}>
      <div>
        {name}
        <span>{role}</span>
      </div>
      <time>{period}</time>
    </div>
  ));
}
export default function Resume() {
  return (
    <Page
      action={
        <button className="glass" onClick={() => window.print()}>
          Imprimir / PDF
        </button>
      }
    >
      <div className="cv-body">
        <span className="tag">Currículo</span>
        <h1>Rodolfo Silva</h1>
        <p className="label">Engenheiro de software e fundador do Salão 365</p>
        <ProfileLinks includeProduct={false} />
        <h2>Experiência</h2>
        {rows(cv)}
        <h2>Formação</h2>
        {rows(school)}
      </div>
    </Page>
  );
}
