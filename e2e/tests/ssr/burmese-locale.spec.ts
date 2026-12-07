import {LOCALE_COOKIE_NAME} from '../../utils/env';
import {expect, test} from '@playwright/test';

const cases = [
    ['en', 'en'], ['de', 'de'], ['fr', 'fr'], ['it', 'it'], ['nl', 'nl'], ['pt', 'pt'],
    ['es', 'es'], ['zh-cn', 'zh-cn'], ['zh-hk', 'zh-hk'], ['pt-br', 'pt-br'], ['vi', 'vi'],
    ['tr', 'tr'], ['hu', 'hu'], ['pl', 'pl'], ['se', 'sv'], ['sk', 'sk'], ['el', 'el'],
    ['ko', 'ko'], ['ja', 'ja'], ['fi', 'fi'], ['cs', 'cs'], ['my', 'my-MM'],
];

test('the original language cookies and Burmese render concurrently with their own locale', async ({request}) => {
    for (let start = 0; start < cases.length; start += 4) {
        await Promise.all(cases.slice(start, start + 4).map(async ([locale, htmlLang]) => {
            const response = await request.get('/auth/login', {
                headers: {Cookie: `${LOCALE_COOKIE_NAME}=${locale}`, 'Accept-Language': 'en-US'},
            });
            expect(response.ok()).toBeTruthy();
            const html = await response.text();
            expect(html).toContain('<html lang="' + htmlLang + '">');
            if (locale === 'my') expect(html).toContain('မြန်မာဘာသာ');
        }));
    }
});

test.describe('Burmese browser preference', () => {
    test.use({locale: 'my-MM'});

    test('a first visit stays English and selecting Burmese survives hydration and reuse', async ({page, baseURL}) => {
        await page.context().addCookies([{name: 'locale_65535', value: 'my', url: baseURL!}]);
        const initial = await page.goto('/auth/login');
        expect(await initial?.text()).toContain('<html lang="en">');
        await expect(page.locator('html')).toHaveAttribute('lang', 'en');
        await page.getByRole('combobox', {name: 'Language'}).click();
        await page.getByRole('option', {name: 'မြန်မာဘာသာ', exact: true}).click();
        await expect(page.locator('html')).toHaveAttribute('lang', 'my-MM');
        expect(await page.context().cookies()).toContainEqual(expect.objectContaining({name: LOCALE_COOKIE_NAME, value: 'my'}));
        const next = await page.reload();
        expect(await next?.text()).toContain('<html lang="my-MM">');
        await expect(page.getByRole('button', {name: 'အကောင့်ဝင်ရန်'})).toBeVisible();
    });

    test('the selected locale survives hydration and can switch to English', async ({page, baseURL}) => {
        await page.context().addCookies([{name: LOCALE_COOKIE_NAME, value: 'my', url: baseURL!}]);
        const errors: string[] = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto('/auth/login');
        await expect(page.locator('html')).toHaveAttribute('lang', 'my-MM');
        await expect(page.getByRole('button', {name: 'အကောင့်ဝင်ရန်'})).toBeVisible();
        const switcher = page.getByRole('combobox', {name: 'ဘာသာစကား'});
        await expect(switcher).toHaveValue('မြန်မာဘာသာ');
        await switcher.click();
        await page.getByRole('option', {name: 'အင်္ဂလိပ်', exact: true}).click();
        await expect(page.locator('html')).toHaveAttribute('lang', 'en');
        await expect(page.getByRole('button', {name: 'Sign in'})).toBeVisible();
        expect(errors).toEqual([]);
    });
});
