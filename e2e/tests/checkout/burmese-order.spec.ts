import {expect, test} from '../../fixtures';
import {createCompletedOrder, createLiveEventWithProduct, createSoldOutEvent} from '../../api/factory';
import {API_BASE_URL, BASE_URL} from '../../utils/env';
import {uniqueEmail} from '../../utils/unique';

test.use({locale: 'my-MM'});

test('a Burmese free order preserves JPY, Tokyo time, ticket email and check-in', async ({account, api, page, playwright, mailpit}) => {
    const event = await createLiveEventWithProduct(api, {
        organizerId: account.organizerId,
        title: 'တိုကျို မြန်မာဂီတည',
        productTitle: 'ပုံမှန်ဝင်ခွင့်',
        currency: 'JPY',
        timezone: 'Asia/Tokyo',
    });
    const details = await api.getEvent(event.eventId);
    expect(details.currency).toBe('JPY');
    expect(details.timezone).toBe('Asia/Tokyo');

    const request = await playwright.request.newContext({
        baseURL: API_BASE_URL,
        extraHTTPHeaders: {Accept: 'application/json', 'X-HiEvents-Locale': 'my-MM', 'Accept-Language': 'ja-JP'},
    });

    try {
        const order = await createCompletedOrder(request, event, {
            buyerFirstName: 'ကျော်ဖြိုး',
            buyerLastName: 'ဝင်း',
        });
        const mail = await mailpit.waitForMessage(order.buyerEmail);
        const message = await mailpit.getMessage(mail.ID);
        expect(message.Subject).toMatch(/[\u1000-\u109f]/);
        expect(message.HTML).toContain('lang="my"');
        expect(message.HTML).toContain(event.title);

        const attendee = order.attendees[0];

        const list = await api.createCheckInList(event.eventId, {name: 'တိုကျို ဝင်ရောက်သူစာရင်း'});
        const checkIn = await request.post('public/check-in-lists/' + list.short_id + '/check-ins', {
            data: {attendees: [{public_id: attendee.publicId, action: 'check-in'}]},
        });
        expect(checkIn.ok()).toBeTruthy();
        expect((await checkIn.json()).data).toHaveLength(1);

        const ticketResponse = await page.goto('/product/' + event.eventId + '/' + attendee.shortId);
        expect(ticketResponse?.ok()).toBeTruthy();
        await expect(page.locator('html')).toHaveAttribute('lang', 'my-MM');
        await expect(page.getByText(event.productTitle, {exact: true}).first()).toBeVisible();
        await expect(page.getByRole('button', {name: 'PDF အဖြစ် ပုံနှိပ်ရန်'})).toBeVisible();

        await page.setViewportSize({width: 390, height: 844});
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    } finally {
        await request.dispose();
    }
});


test('a Burmese waitlist request keeps its language for confirmation email', async ({api, account, publicApi, mailpit}) => {
    const event = await createSoldOutEvent(api, publicApi, account.organizerId, {waitlist: true});
    const email = uniqueEmail('burmese-waitlist');
    const response = await publicApi.post('public/events/' + event.eventId + '/waitlist', {
        headers: {'X-HiEvents-Locale': 'my-MM', 'Accept-Language': 'ja-JP'},
        data: {product_price_id: event.priceId, email, first_name: 'မေသက်'},
    });
    expect(response.ok()).toBeTruthy();

    const summary = await mailpit.waitForMessage(email);
    const message = await mailpit.getMessage(summary.ID);
    expect(message.Subject).toMatch(/[\u1000-\u109f]/);
    expect(message.HTML).toContain('lang="my"');
});


test('L10N-021 public visitor language and organizer language are independent', async ({ authedPage, api, account }) => {
    const event = await createLiveEventWithProduct(api, {organizerId: account.organizerId});
    await authedPage.goto('/settings/profile');
    await expect(authedPage.locator('html')).toHaveAttribute('lang', 'en');
    await authedPage.goto('/event/' + event.eventId + '/' + event.slug);
    await expect(authedPage.locator('html')).toHaveAttribute('lang', 'my-MM');
    const picker = authedPage.getByRole('combobox').first();
    await picker.click();
    await expect(authedPage.getByRole('option')).toHaveCount(22);
    await authedPage.getByRole('option').nth(8).click();
    await expect(authedPage.locator('html')).toHaveAttribute('lang', 'zh-hk');
    await authedPage.reload();
    await expect(authedPage.locator('html')).toHaveAttribute('lang', 'zh-hk');
    const me = await authedPage.request.get(BASE_URL + '/api/users/me');
    expect((await me.json()).data.locale).toBe('en');
    await authedPage.goto('/settings/profile');
    await expect(authedPage.locator('html')).toHaveAttribute('lang', 'en');
});
