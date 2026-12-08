import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {expect, test} from '../../fixtures';
import {createLiveEventWithFreeTicket} from '../../api/factory';

test.skip(process.env.E2E_BRAND_EXAMPLE !== 'true', 'Run against the Example Events Compose overlay');
test.use({locale: 'my-MM'});

test('the neutral brand uses the Burmese localization on its own instance', async ({page, freshAccount}, testInfo) => {
  const response = await page.goto('/auth/login');
  expect(await response?.text()).toContain('<html lang="en">');
  await expect(page).toHaveTitle(/Example Events/);
  const favicon = '/custom-brand/favicon.png';
  const configured = await page.evaluate(() => (
    window as Window & {hievents?: Record<string, string>}
  ).hievents?.VITE_APP_FAVICON);
  expect(configured).toBe(favicon);

  const icon = page.locator(`link[rel="icon"][href*="${favicon}"]`);
  await expect(icon).toHaveCount(1);
  const href = await icon.getAttribute('href');
  expect(href).toBeTruthy();
  const iconUrl = new URL(href!, page.url());
  expect(iconUrl.origin).toBe(new URL(page.url()).origin);
  expect(iconUrl.pathname).toBe(favicon);
  const asset = readFileSync(new URL('../../../examples/customization/my-brand/public/favicon.png', import.meta.url));
  const digest = createHash('sha256').update(asset).digest('hex');
  if (iconUrl.searchParams.has('v')) {
    expect(iconUrl.searchParams.getAll('v')).toEqual([digest.slice(0, 12)]);
  }
  const png = await page.request.get(iconUrl.href);
  expect(png.ok()).toBe(true);
  expect(png.headers()['content-type']).toMatch(/^image\/png(?:;|$)/i);
  expect(createHash('sha256').update(await png.body()).digest('hex')).toBe(digest);
  const iconWidth = await page.evaluate(async (url) => {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image.naturalWidth;
  }, iconUrl.href);
  expect(iconWidth).toBeGreaterThan(0);
  await expect(page.locator('img[src="/custom-brand/wordmark.svg"]').first()).toBeVisible();
  await expect.poll(() => page.evaluate(() => {
    const theme = (window as Window & {__THEME_COLORS__?: {primary: string[]}}).__THEME_COLORS__;
    return theme?.primary.some(color => color.toLowerCase() === '#395e73');
  })).toBe(true);
  await expect(page.locator('body')).toHaveCSS('background-color', /^rgb\(/);

  await page.getByRole('combobox', {name: 'Language'}).click();
  await page.getByRole('option', {name: 'မြန်မာဘာသာ', exact: true}).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'my-MM');
  await expect(page.getByRole('button', {name: 'အကောင့်ဝင်ရန်'})).toBeVisible();
  await expect(page.locator('body')).toHaveCSS('font-family', /Noto Sans Myanmar/);

  const event = await createLiveEventWithFreeTicket(freshAccount.api, freshAccount.organizerId);
  const dashboard = await freshAccount.newAuthedPage();
  await dashboard.setViewportSize({width: 1440, height: 1000});
  await dashboard.goto(`/manage/organizer/${freshAccount.organizerId}/dashboard`);
  await expect(dashboard.getByRole('heading', {name: /Dashboard$/})).toBeVisible();
  await expect(dashboard.locator('#app-manage-sidebar img[src="/custom-brand/wordmark.svg"]')).toHaveCount(1);
  await expect(dashboard.getByRole('navigation', {name: 'Main navigation'})).toBeVisible();
  await expect(dashboard.locator('img[src="/custom-brand/wordmark.svg"]:visible').first()).toBeVisible();
  await dashboard.screenshot({path: testInfo.outputPath('example-dashboard.png'), animations: 'disabled'});
  await dashboard.setViewportSize({width: 390, height: 844});
  const menu = dashboard.locator('button[aria-controls="app-manage-sidebar"]');
  await expect(menu).toBeVisible();
  await expect(dashboard.locator('img[src="/custom-brand/wordmark.svg"]:visible').first()).toBeVisible();
  if (await menu.getAttribute('aria-expanded') === 'true') await menu.click();
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await dashboard.screenshot({path: testInfo.outputPath('example-mobile-sidebar.png'), animations: 'disabled'});

  await page.goto(`/event/${event.eventId}/${event.slug}`);
  await expect(page.getByRole('heading', {name: event.title})).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'my-MM');
});
