// 라이트·다크 모드: 기기 설정을 따르고, 고르면 기억하고, 모든 화면에 적용돼요
const { test, expect } = require('@playwright/test');
const { uniqueName, isolate, signup } = require('./helpers');

test.beforeEach(async ({ context, baseURL }) => { await isolate(context, baseURL); });

const theme = (page) => page.evaluate(() => document.documentElement.dataset.theme);
const bg = (page) => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());

test.describe('기기가 라이트 모드면', () => {
  test.use({ colorScheme: 'light' });

  test('처음엔 밝게, 바꾸면 기억하고, 다른 화면도 같은 테마', async ({ page }) => {
    await page.goto('/login/');
    expect(await theme(page)).toBe('light');
    expect(await bg(page)).toBe('#f6f8fa');

    await signup(page, uniqueName('th'));
    expect(await theme(page)).toBe('light');
    const btn = page.locator('#account .dq-theme-btn');
    await expect(btn).toHaveAttribute('aria-label', '어두운 화면으로');
    await btn.click();
    expect(await theme(page)).toBe('dark');
    await expect(btn).toHaveAttribute('aria-label', '밝은 화면으로');
    expect(await bg(page)).toBe('#0d1117');

    // 새로고침·다른 과목에서도 어둡게 (이 브라우저에 기억)
    await page.reload();
    expect(await theme(page)).toBe('dark');
    await page.goto('/sql/');
    expect(await theme(page)).toBe('dark');

    // 내 계정에서 "기기 설정 따르기" → 다시 밝게
    await page.click('.dq-user');
    await page.click('[data-theme-mode="system"]');
    expect(await theme(page)).toBe('light');
    await expect(page.locator('[data-theme-mode="system"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('라이트 모드에서도 터미널은 어두운 색', async ({ page }) => {
    await signup(page, uniqueName('th'));
    await page.goto('/linux/');
    expect(await theme(page)).toBe('light');
    const term = await page.evaluate(() => getComputedStyle(document.getElementById('terminalWindow')).backgroundColor);
    expect(term).toBe('rgb(5, 7, 10)');
    const text = await page.evaluate(() => getComputedStyle(document.getElementById('terminalWindow')).color);
    expect(text).toBe('rgb(201, 209, 217)');
  });
});

test.describe('기기가 다크 모드면', () => {
  test.use({ colorScheme: 'dark' });

  test('처음엔 어둡게', async ({ page }) => {
    await page.goto('/login/');
    expect(await theme(page)).toBe('dark');
    await page.click('.theme-corner');
    expect(await theme(page)).toBe('light');
  });
});
