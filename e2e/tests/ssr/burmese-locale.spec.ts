import {expect, test} from '@playwright/test';

const cases = [
    ['en', 'en'], ['de', 'de'], ['fr', 'fr'], ['it', 'it'], ['nl', 'nl'], ['pt', 'pt'],
    ['es', 'es'], ['zh-cn', 'zh-cn'], ['zh-hk', 'zh-hk'], ['pt-br', 'pt-br'], ['vi', 'vi'],
    ['tr', 'tr'], ['hu', 'hu'], ['pl', 'pl'], ['se', 'sv'], ['sk', 'sk'], ['el', 'el'],
    ['ko', 'ko'], ['ja', 'ja'], ['fi', 'fi'], ['cs', 'cs'], ['my', 'my-MM'],
];

test('the original language cookies and Burmese render concurrently with their own locale', async ({request}) => {
    await Promise.all(cases.map(async ([locale, htmlLang]) => {
        const response = await request.get('/auth/login', {
            headers: {Cookie: 'locale=' + locale, 'Accept-Language': 'en-US'},
        });
        expect(response.ok()).toBeTruthy();
        expect(await response.text()).toContain('<html lang="' + htmlLang + '">');
    }));
});

test.describe('Burmese browser preference', () => {
    test.use({locale: 'my-MM'});

    test('the selected locale survives hydration and can switch to English', async ({page}) => {
        const errors: string[] = [];
        page.on('pageerror', error => errors.push(error.message));
        const response = await page.goto('/auth/login');
        expect(await response?.text()).toContain('မြန်မာဘာသာ');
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
