// 브라우저 탭 아이콘: 허브·로그인은 Dev Quest, 과목은 과목 아이콘. 로그인 전에도 받아져야 해요
const { test, expect } = require('@playwright/test');
const { uniqueName, isolate, signup } = require('./helpers');

const PAGES = [['/', 'dev-quest'], ['/algo/', 'algo'], ['/sql/', 'sql'], ['/git/', 'git'], ['/linux/', 'linux']];

test('로그인 전: 로그인 화면 아이콘과 /favicon.ico 가 열려요', async ({ page, request, context, baseURL }) => {
  await isolate(context, baseURL);
  await page.goto('/login/');
  const hrefs = await page.locator('link[rel="icon"], link[rel="apple-touch-icon"]').evaluateAll((ls) => ls.map((l) => l.href));
  expect(hrefs.some((h) => h.endsWith('/shared/icons/dev-quest.svg'))).toBe(true);
  for (const h of [...hrefs, new URL('/favicon.ico', baseURL).href]) {
    const res = await request.get(h, { maxRedirects: 0 });
    expect(res.status(), h).toBe(200);
    expect(res.headers()['content-type'], h).toMatch(/^image\//);
  }
});

test('허브와 과목 화면은 각자의 아이콘을 써요', async ({ page, context, baseURL }) => {
  await isolate(context, baseURL);
  await signup(page, uniqueName('ico'));
  for (const [path, name] of PAGES) {
    await page.goto(path);
    const icons = await page.locator('link[rel="icon"]').evaluateAll((ls) => ls.map((l) => l.href));
    expect(icons, path).toContain(new URL(`/shared/icons/${name}.svg`, baseURL).href);
    expect(icons, path).toContain(new URL(`/shared/icons/${name}-32.png`, baseURL).href);
    for (const h of icons) expect((await page.request.get(h)).status(), h).toBe(200);
  }
});
