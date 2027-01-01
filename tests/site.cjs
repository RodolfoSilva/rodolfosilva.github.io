const { test } = require('node:test');
const assert = require('node:assert/strict');
const { installGlobals, createRequestHandler } = require('@remix-run/node');
installGlobals();
const handle = createRequestHandler(
  require('../.netlify/functions-internal/server.js'),
  'production',
);
async function page(path, status = 200) {
  const res = await handle(
    new Request('https://rodolfosilva.com' + path, {
      headers: { 'User-Agent': 'Googlebot' },
    }),
  );
  assert.equal(res.status, status, path);
  return res.text();
}
test('renders the portfolio and contact details without JavaScript', async () => {
  assert.match(await page('/'), /fundador do/);
  assert.match(await page('/contato'), /mailto:/);
  const cv = await page('/curriculo');
  assert.match(cv, /VP de Engenharia/);
  assert.match(cv, /Salão 365/);
});
test('all published articles render and missing posts return 404', async () => {
  const archive = await page('/artigos');
  const links = [...archive.matchAll(/href="(\/[^"]+\/[^"]+\/)"/g)].map(
    (match) => match[1],
  );
  assert.ok(links.includes('/outros/hello-world/'));
  assert.ok(links.length >= 12);
  for (const href of links) assert.match(await page(href), /<article/);
  await page('/outros/missing', 404);
});
