import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

test('index.html includes favicon, robots, Open Graph, and Twitter Card metadata', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  assert.ok(html.includes('rel="icon"'));
  assert.ok(html.includes('name="robots"'));
  assert.ok(html.includes('property="og:title"'));
  assert.ok(html.includes('property="og:description"'));
  assert.ok(html.includes('property="og:image"'));
  assert.ok(html.includes('name="twitter:card"'));
  assert.ok(html.includes('rel="canonical"'));
  assert.ok(html.includes('application/ld+json'));
});

test('public/robots.txt and public/sitemap.xml exist and exclude /admin', () => {
  const robots = fs.readFileSync('public/robots.txt', 'utf8');
  const sitemap = fs.readFileSync('public/sitemap.xml', 'utf8');
  assert.ok(robots.includes('Disallow: /#/admin'));
  assert.ok(sitemap.includes('<urlset'));
  assert.ok(!sitemap.includes('/admin'));
  assert.ok(sitemap.includes('#/apply'));
});

test('App.jsx uses React.lazy code splitting and ErrorBoundary', () => {
  const app = fs.readFileSync('src/App.jsx', 'utf8');
  assert.ok(app.includes('ErrorBoundary'));
  assert.ok(app.includes('Suspense'));
  assert.ok(app.includes("lazy(() => import('./pages/AdminPage.jsx'))"));
});

test('AdminPage and NotFoundPage opt out of search indexing', () => {
  const admin = fs.readFileSync('src/pages/AdminPage.jsx', 'utf8');
  const notFound = fs.readFileSync('src/pages/NotFoundPage.jsx', 'utf8');
  assert.ok(admin.includes('noIndex: true'));
  assert.ok(notFound.includes('noIndex: true'));
});
