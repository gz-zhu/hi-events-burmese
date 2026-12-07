import { type APIRequestContext, type Page } from '@playwright/test';
import { expect, test } from '../../fixtures';
import { authCookieName, BASE_URL, LOCALE_COOKIE_NAME } from '../../utils/env';
import { waitForHydration } from '../../utils/hydration';
import { uniqueEmail } from '../../utils/unique';

const catalogs = [
  ['en', 'en-US', 'en'], ['de', 'de-DE', 'de'], ['fr', 'fr-FR', 'fr'], ['it', 'it-IT', 'it'],
  ['nl', 'nl-NL', 'nl'], ['pt', 'pt-PT', 'pt'], ['es', 'es-MX', 'es'],
  ['zh-cn', 'zh-SG', 'zh-cn'], ['zh-hk', 'zh-TW', 'zh-hk'], ['pt-br', 'pt-BR', 'pt-br'],
  ['vi', 'vi-VN', 'vi'], ['tr', 'tr-TR', 'tr'], ['hu', 'hu-HU', 'hu'], ['pl', 'pl-PL', 'pl'],
  ['se', 'sv-SE', 'sv'], ['sk', 'sk-SK', 'sk'], ['el', 'el-GR', 'el'], ['ko', 'ko-KR', 'ko'],
  ['ja', 'ja-JP', 'ja'], ['fi', 'fi-FI', 'fi'], ['cs', 'cs-CZ', 'cs'], ['my', 'my-MM', 'my-MM'],
];
const emailInput = 'input[placeholder*="@"]';

const switchLocale = async (page: Page, locale: string) => {
  await page.getByRole('combobox').first().click();
  await expect(page.getByRole('option')).toHaveCount(catalogs.length);
  await page.getByRole('option').nth(catalogs.findIndex(([id]) => id === locale)).click();
};

const expectLocale = async (page: Page, language: string) => {
  await expect(page.locator('html')).toHaveAttribute('lang', language);
  await expect(page.getByRole('combobox').first()).toBeVisible();
};

const register = async (request: APIRequestContext, root: string, locale: string) => {
  const email = uniqueEmail('locale');
  const password = 'Locale-Test123!';
  const response = await request.post(root + '/api/auth/register', {
    data: {
      first_name: 'Language', last_name: 'Tester', email, password, password_confirmation: password,
      timezone: 'Asia/Tokyo', currency_code: 'JPY', locale,
    },
  });
  expect(response.ok(), 'synthetic registration').toBeTruthy();
  return { email, password };
};

const accountLocale = async (request: APIRequestContext, root = BASE_URL) => {
  const response = await request.get(root + '/api/users/me');
  expect(response.status()).toBe(200);
  return (await response.json()).data.locale as string;
};

for (const [catalog, browserLocale, htmlLanguage] of catalogs) {
  test(`L10N-001/015/025 ${catalog} first visit, SSR, explicit selection and refresh`, async ({ browser }) => {
    const context = await browser.newContext({ locale: browserLocale });
    try {
      const page = await context.newPage();
      const errors: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('console', entry => {
        if (/hydrat|Failed to fetch dynamically imported module/i.test(entry.text())) errors.push(entry.text());
      });
      const response = await page.goto(BASE_URL + '/auth/login');
      expect(response?.status()).toBe(200);
      expect(await response?.text()).toContain(`lang="${htmlLanguage}"`);
      await waitForHydration(page, 'form');
      await expectLocale(page, htmlLanguage);
      await switchLocale(page, catalog === 'en' ? 'ja' : 'en');
      await expectLocale(page, catalog === 'en' ? 'ja' : 'en');
      await switchLocale(page, catalog);
      await expectLocale(page, htmlLanguage);
      expect((await context.cookies(BASE_URL)).find(cookie => cookie.name === LOCALE_COOKIE_NAME)?.value).toBe(catalog);
      await page.reload();
      await waitForHydration(page, 'form');
      await expectLocale(page, htmlLanguage);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

test('L10N-002/003/023 weights, unsupported languages and malformed saved preference', async ({ page }) => {
  await page.setExtraHTTPHeaders({ 'Accept-Language': 'zz-ZZ, en-US;q=0, ja-JP;q=0.3, my-MM;q=0.9' });
  await page.context().addCookies([{name:LOCALE_COOKIE_NAME, value:'invalid-value', url:BASE_URL}]);
  await page.goto('/auth/login');
  await expectLocale(page, 'my-MM');
  await page.setExtraHTTPHeaders({ 'Accept-Language': 'zz-ZZ, qaa;q=0.8, *;q=0.7' });
  await page.reload();
  await expectLocale(page, 'en');
});

test('L10N-004/005/006/007/008/014 auth form continuity, rapid choices and persisted preference', { tag: '@smoke' }, async ({ browser }, testInfo) => {
  const context = await browser.newContext({ locale: 'ja-JP' });
  let storage;
  try {
    const page = await context.newPage();
    await page.goto(BASE_URL + '/auth/login');
    await waitForHydration(page, 'form');
    await page.locator(emailInput).first().fill('kept@example.test');
    await switchLocale(page, 'my');
    await expectLocale(page, 'my-MM');
    await expect(page.locator(emailInput).first()).toHaveValue('kept@example.test');
    await page.locator('a[href="/auth/register"]').first().click();
    await expectLocale(page, 'my-MM');
    await page.locator(emailInput).first().fill('kept@example.test');
    await switchLocale(page, 'ja');
    await switchLocale(page, 'zh-hk');
    await switchLocale(page, 'zh-cn');
    await expectLocale(page, 'zh-cn');
    await expect(page.locator(emailInput).first()).toHaveValue('kept@example.test');
    await switchLocale(page, 'my');
    await expectLocale(page, 'my-MM');
    await page.screenshot({ path: testInfo.outputPath('register-myanmar.png') });
    await page.locator('a[href="/auth/login"]').first().click();
    await page.reload();
    await expectLocale(page, 'my-MM');
    storage = await context.storageState();
  } finally {
    await context.close();
  }
  const reopened = await browser.newContext({ storageState: storage, locale: 'en-US' });
  try {
    const page = await reopened.newPage();
    await page.goto(BASE_URL + '/auth/forgot-password');
    await waitForHydration(page, 'form');
    await expectLocale(page, 'my-MM');
    await page.screenshot({ path: testInfo.outputPath('forgot-password-myanmar.png') });
  } finally {
    await reopened.close();
  }
});

test('L10N-009 language switched on a filled registration form is the new account and mail locale', async ({ page, mailpit }) => {
  const email = uniqueEmail('locale-ui');
  await page.goto('/auth/register');
  await waitForHydration(page, 'form');
  await page.getByLabel(/^First Name/).fill('Language');
  await page.getByLabel(/^Last Name/).fill('Tester');
  await page.locator(emailInput).first().fill(email);
  await page.locator('input[type=password]').first().fill('Locale-Test123!');
  await page.locator('input[type=password]').last().fill('Locale-Test123!');
  await switchLocale(page, 'my');
  await expectLocale(page, 'my-MM');
  const response = page.waitForResponse(reply => reply.url().endsWith('/api/auth/register') && reply.request().method() === 'POST');
  await page.locator('form button[type=submit]').click();
  expect((await response).ok()).toBeTruthy();
  expect(await accountLocale(page.request)).toBe('my');
  await expect(page.locator('html')).toHaveAttribute('lang', 'my-MM');
  const summary = await mailpit.waitForMessage(email);
  const message = await mailpit.getMessage(summary.ID);
  expect(message.HTML).toContain('lang="my"');
});

test('L10N-010/011/012/013/016/020 account priority, successful and rejected saves, and new browser context', async ({ browser }, testInfo) => {
  const primary = await browser.newContext({ locale: 'en-US' });
  const clean = await browser.newContext({ locale: 'en-US' });
  try {
    const creds = await register(primary.request, BASE_URL, 'ja');
    await primary.addCookies([{ name: LOCALE_COOKIE_NAME, value: 'my', url: BASE_URL }]);
    const page = await primary.newPage();
    await page.goto(BASE_URL + '/settings/profile');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
    await waitForHydration(page, '#profile-locale');
    const secondary = await primary.newPage();
    await secondary.goto(BASE_URL + '/settings/profile');
    await page.locator('#profile-locale').click();
    await page.getByRole('option').filter({hasText:'မြန်မာဘာသာ'}).click();
    const saved = page.waitForResponse(r => r.url().endsWith('/api/users/me') && r.request().method() === 'PUT');
    await page.getByTestId('profile-save-button').click();
    expect((await saved).status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', 'my-MM');
    expect(await accountLocale(primary.request)).toBe('my');
    await secondary.reload();
    await expect(secondary.locator('html')).toHaveAttribute('lang', 'my-MM');
    await page.screenshot({ path: testInfo.outputPath('profile-myanmar.png') });
    await page.route('**/api/users/me', async route => {
      if (route.request().method() === 'PUT') {
        await route.fulfill({status: 500, json: {message: 'Synthetic save failure'}});
      } else {
        await route.continue();
      }
    });
    await waitForHydration(page, '#profile-locale');
    await page.locator('#profile-locale').click();
    await page.getByRole('option').nth(0).click();
    await page.getByTestId('profile-save-button').click();
    await expect(page.getByText('Synthetic save failure')).toBeVisible();
    expect(await accountLocale(primary.request)).toBe('my');
    await expect(page.locator('html')).toHaveAttribute('lang', 'my-MM');
    expect((await primary.request.post(BASE_URL + '/api/auth/logout')).status()).toBe(200);
    await page.goto(BASE_URL + '/auth/login');
    await expectLocale(page, 'my-MM');
    expect((await clean.request.post(BASE_URL + '/api/auth/login', {data:creds})).ok()).toBeTruthy();
    const reopened = await clean.newPage();
    await reopened.goto(BASE_URL + '/settings/profile');
    await expect(reopened.locator('html')).toHaveAttribute('lang', 'my-MM');
  } finally {
    await Promise.all([primary.close(), clean.close()]);
  }
});

test('L10N-018/019 separate cookies and logout in a single profile', async ({ browser }) => {
  const other = process.env.E2E_SECOND_BASE_URL;
  test.skip(!other, 'Set E2E_SECOND_BASE_URL to the second isolated localization QA installation');
  if (!other) return;
  const context = await browser.newContext();
  try {
    const firstCredentials = await register(context.request, BASE_URL, 'my');
    const secondCredentials = await register(context.request, other, 'zh-hk');
    const first = await context.newPage();
    const second = await context.newPage();
    await first.goto(BASE_URL + '/settings/profile');
    await second.goto(other + '/settings/profile');
    await expect(first.locator('html')).toHaveAttribute('lang', 'my-MM');
    await expect(second.locator('html')).toHaveAttribute('lang', 'zh-hk');
    const cookies = await context.cookies();
    for (const origin of [BASE_URL, other]) {
      expect(cookies.find(cookie => cookie.name === authCookieName(origin))).toMatchObject({
        domain: 'localhost', path: '/', httpOnly: true, secure: true, sameSite: 'Lax',
      });
    }
    for (const [origin, peer, creds, peerLocale] of [
      [BASE_URL, other, firstCredentials, 'zh-hk'],
      [other, BASE_URL, secondCredentials, 'my'],
    ] as const) {
      expect((await context.request.post(origin + '/api/auth/logout')).ok()).toBeTruthy();
      expect((await context.request.get(origin + '/api/users/me')).status()).toBe(401);
      expect(await accountLocale(context.request, peer)).toBe(peerLocale);
      expect((await context.request.post(origin + '/api/auth/login', {data:creds})).ok()).toBeTruthy();
    }
  } finally {
    await context.close();
  }
});

test('L10N-017 localized form validation reaches the API', async ({ page }) => {
  await page.goto('/auth/register');
  await waitForHydration(page, 'form');
  await switchLocale(page, 'my');
  await expectLocale(page, 'my-MM');
  await page.locator(emailInput).first().fill('invalid-email');
  await page.locator(emailInput).first().blur();
  await expect(page.locator('form').getByText(/[\u1000-\u109F]/).filter({hasText: /အီးမေးလ်/}).first()).toBeVisible();
  const result = await page.request.post(BASE_URL + '/api/auth/register', {
    headers: {'X-HiEvents-Locale': 'my'},
    data: {},
  });
  expect(result.status()).toBe(422);
  expect(JSON.stringify((await result.json()).errors)).toMatch(/[\u1000-\u109F]/);
});

test('L10N-012/017 password recovery uses the recorded mail locale and current form locale', async ({ browser, mailpit }) => {
  const seed = await browser.newContext();
  const context = await browser.newContext({locale:'ja-JP'});
  try {
    const {email} = await register(seed.request, BASE_URL, 'my');
    const existing = await mailpit.waitForMessage(email);
    const page = await context.newPage();
    await page.goto(BASE_URL + '/auth/forgot-password');
    await waitForHydration(page, 'form');
    await switchLocale(page, 'my');
    await expectLocale(page, 'my-MM');
    await page.locator(emailInput).fill(email);
    const sent = page.waitForResponse(reply => reply.url().endsWith('/api/auth/forgot-password') && reply.request().method() === 'POST');
    await page.locator('form button[type=submit]').click();
    expect((await sent).status()).toBe(200);
    let resetMessage: string | undefined;
    await expect.poll(async () => {
      const candidates = await mailpit.search(email);
      resetMessage = candidates.find(candidate => candidate.ID !== existing.ID)?.ID;
      return !!resetMessage;
    }).toBe(true);
    if (!resetMessage) throw new Error('Reset message is missing');
    const mail = await mailpit.getMessage(resetMessage);
    expect(mail.HTML).toContain('lang="my"');
    const link = (await mailpit.getLinks(resetMessage)).find(link => new URL(link).pathname.includes('/auth/reset-password/'));
    if (!link) throw new Error('Reset link is missing');
    await page.goto(BASE_URL + new URL(link).pathname);
    await waitForHydration(page, 'form');
    await expectLocale(page, 'my-MM');
    await switchLocale(page, 'ja');
    await expectLocale(page, 'ja');
    const newPassword = 'Locale-Reset456!';
    await page.locator('input[type=password]').first().fill(newPassword);
    await page.locator('input[type=password]').last().fill(newPassword);
    await page.locator('form button[type=submit]').click();
    await expect(page).toHaveURL(/\/auth\/login/);
    await expectLocale(page, 'ja');
    expect((await context.request.post(BASE_URL + '/api/auth/login', {data:{email,password:newPassword}})).ok()).toBeTruthy();
    expect(await accountLocale(context.request)).toBe('my');
  } finally {
    await Promise.all([seed.close(), context.close()]);
  }
});
