// 정답 보기: SQL · Linux 도 한 번 더 권한 뒤 정답을 보여 주고, 본 기록은 오답 노트에 남아요
const { test, expect } = require('@playwright/test');
const { uniqueName, isolate, signup, api, questIds } = require('./helpers');

test.beforeEach(async ({ context, baseURL, page }) => {
  await isolate(context, baseURL);
  await signup(page, uniqueName('ans'));
});

test('SQL: 정답 보기 → 에디터에 넣고 실행하면 정답, 오답 노트에 "정답 봄"', async ({ page }) => {
  await page.goto('/sql/#basics-vip');
  await expect(page.locator('#problemTitle')).toContainText('VIP');
  await expect(page.locator('#answerText')).toBeHidden();

  await page.click('#answerBtn');
  await expect(page.locator('#answerText')).toContainText('한 번 더 시도해 보면'); // 바로 보여 주지 않고 한 번 권해요
  await page.click('#answerText [data-answer="show"]');
  await expect(page.locator('#answerText .answer-code')).toContainText("grade = 'VIP'");

  await page.click('#answerText [data-answer="paste"]');
  await expect(page.locator('#sqlEditor')).toHaveValue(/grade = 'VIP'/);
  await page.click('#runBtn');
  await expect(page.locator('#runStatus')).toContainText('정답');

  await page.goto('/');
  await expect(page.locator('#review .review-list li')).toContainText('정답 봄');
});

test('SQL: 인덱스 문제와 단답형도 정답이 있어요', async ({ page }) => {
  await page.goto('/sql/#perf-add-index');
  await expect(page.locator('#problemTitle')).toContainText('SEARCH');
  await page.click('#answerBtn');
  await page.click('#answerText [data-answer="show"]');
  await expect(page.locator('#answerText .answer-code')).toContainText('CREATE INDEX');
  await page.click('#answerText [data-answer="paste"]');
  await page.click('#runBtn');
  await expect(page.locator('#runStatus')).toContainText('정답');

  await page.goto('/sql/#perf-read-scan');
  await page.reload(); // 해시만 바뀌면 다시 열리지 않아요
  await expect(page.locator('#shortAnswerQuestion')).toBeVisible();
  await page.click('#answerBtn');
  await page.click('#answerText [data-answer="show"]');
  await expect(page.locator('#answerText .answer-code')).toHaveText('orders');
  await expect(page.locator('#answerText [data-answer="paste"]')).toHaveCount(0); // 단답형은 에디터가 없어요
});

test('Linux: 정답 보기 → 입력 칸에 넣고 실행하면 미션 성공', async ({ page }) => {
  await page.goto('/linux/');
  await expect(page.locator('#missionTitle')).toContainText('1화');
  await page.click('#answerBtn');
  await page.click('#answerText [data-answer="show"]');
  await expect(page.locator('#answerText .answer-code')).toContainText('$ pwd');
  await page.click('#answerText [data-answer="paste"]');
  await expect(page.locator('#terminalInput')).toHaveValue('pwd');
  await page.press('#terminalInput', 'Enter');
  await expect(page.locator('.success-banner')).toBeVisible();

  await page.goto('/');
  await expect(page.locator('#review .review-list li')).toContainText('정답 봄');
});

// vi 미션의 정답(js/mission-answers.js 의 # 설명)을 실제 키 입력으로 따라 해서 파일이 바뀌는지 확인해요
const VI = [
  { id: 'vi-insert-save', file: 'empty.txt', keys: ['i', 'Hello Vim', 'Escape', ':wq', 'Enter'], expect: ['Hello Vim'] },
  { id: 'vi-quit-nosave', file: 'readonly.conf', keys: ['i', 'oops', 'Escape', ':q!', 'Enter'], expect: ['IMPORTANT=do-not-change'] },
  { id: 'vi-delete-line', file: 'app.env', keys: ['j', 'dd', ':wq', 'Enter'], expect: ['PORT=8080', 'ENV=production'], absent: 'DEBUG=true' },
  { id: 'vi-append-line', file: 'app.env', keys: ['G', 'o', 'TIMEOUT=30', 'Escape', ':wq', 'Enter'], expect: ['PORT=8080', 'ENV=production', 'TIMEOUT=30'] },
  { id: 'vi-final', file: 'server.conf', keys: ['dd', 'O', 'PORT=8080', 'Escape', 'G', 'o', 'MAX_CONN=100', 'Escape', ':wq', 'Enter'], expect: ['PORT=8080', 'HOST=0.0.0.0', 'MAX_CONN=100'], absent: 'PROT=8080' },
];

test('Linux: vi 미션의 정답대로 키를 누르면 파일이 바뀌어요', async ({ page }) => {
  test.setTimeout(90_000);
  // vi 미션은 뒤쪽이라 앞 미션을 모두 끝낸 상태로 열어요
  const all = questIds('linux');
  await api(page, '/api/progress/linux', { method: 'PUT', body: { data: { completed: all.filter((id) => !id.startsWith('vi-')), currentIndex: 0 }, version: 0 } });

  for (const v of VI) {
    await page.goto(`/linux/#${v.id}`);
    await page.reload(); // 해시만 바뀌면 다시 열리지 않을 수 있어요
    await expect(page.locator(`.dq-item.active[data-id="${v.id}"]`)).toHaveCount(1, { timeout: 15_000 });
    await page.click('#answerBtn');
    await page.click('#answerText [data-answer="show"]');
    const answer = await page.locator('#answerText .answer-code').textContent();
    expect(answer, v.id).toContain(`vi ${v.file}`);

    await page.fill('#terminalInput', `vi ${v.file}`);
    await page.press('#terminalInput', 'Enter');
    await expect(page.locator('#viBuffer')).toBeVisible();
    for (const k of v.keys) {
      if (k === 'Escape' || k === 'Enter') await page.keyboard.press(k);
      else await page.keyboard.type(k);
    }
    await expect(page.locator('#viBuffer')).toBeHidden();

    // 미션을 끝내면 "Enter → 다음 미션"이 걸려 있어서, 사람처럼 글자를 먼저 쳐서 풀어요
    await page.locator('#terminalInput').pressSequentially(`cat ${v.file}`);
    await page.press('#terminalInput', 'Enter');
    const out = page.locator('#terminalOutput');
    for (const line of v.expect) await expect(out, v.id).toContainText(line);
    if (v.absent) {
      const lastLines = await out.locator('.output-line').allTextContents();
      expect(lastLines.join('\n'), v.id).not.toContain(v.absent);
    }
  }
});
