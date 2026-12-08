import {readFile} from 'node:fs/promises';
import {expect, test} from '../../fixtures';
import {createLiveEventWithProduct} from '../../api/factory';
import {CheckoutPage} from '../../pages/checkout.page';
import {API_BASE_URL, BASE_URL} from '../../utils/env';

test.skip(process.env.E2E_PUBLIC_STORAGE_DRIVER !== 'public', 'Requires FILESYSTEM_PUBLIC_DISK=public');

test('a local disk serves uploaded images and updates the public event after replacement and deletion', async ({freshAccount, playwright, request, page}) => {
  const {api, organizerId, token} = freshAccount;
  const event = await createLiveEventWithProduct(api, {organizerId});
  const png = await readFile(new URL('../../fixtures/assets/event-cover.png', import.meta.url));
  const authorized = await playwright.request.newContext({
    baseURL: API_BASE_URL,
    extraHTTPHeaders: {Authorization: `Bearer ${token}`, Accept: 'application/json'},
  });
  const upload = async (type: string, entityId: number) => {
    const response = await authorized.post('images', {
      multipart: {image_type: type, entity_id: entityId, image: {name: 'test-cover.png', mimeType: 'image/png', buffer: png}},
    });
    expect(response.ok()).toBeTruthy();
    const result = (await response.json()).data;
    const url = new URL(result.url);
    expect(url.origin).toBe(new URL(BASE_URL).origin);
    expect(url.pathname).toMatch(/^\/storage\//);
    const file = await request.get(url.href);
    expect(file.status()).toBe(200);
    expect(file.headers()['content-type']).toBe('image/png');
    expect(await file.body()).toEqual(png);
    return result;
  };

  try {
    await upload('ORGANIZER_COVER', organizerId);
    await upload('ORGANIZER_LOGO', organizerId);
    const original = await upload('EVENT_COVER', event.eventId);
    const replacement = await upload('EVENT_COVER', event.eventId);
    expect(replacement.id).not.toBe(original.id);

    const publicEvent = async () => {
      const result = await request.get(new URL(`public/events/${event.eventId}`, API_BASE_URL).href);
      expect(result.ok()).toBeTruthy();
      return JSON.stringify((await result.json()).data.images ?? []);
    };
    expect(await publicEvent()).toContain(replacement.url);
    expect(await publicEvent()).not.toContain(original.url);
    await page.goto(`/event/${event.eventId}/${event.slug}`);
    await expect(page.getByText(event.title, {exact: true}).first()).toBeVisible();
    const checkout = new CheckoutPage(page);
    await checkout.setFirstProductQuantity(1);
    await checkout.continueToCheckout();
    await expect(page.getByLabel(/^First Name/).first()).toBeVisible();
    await expect(page.getByText(event.productTitle, {exact: true}).first()).toBeVisible();

    expect((await authorized.delete(`images/${replacement.id}`)).status()).toBe(204);
    expect(await publicEvent()).not.toContain(replacement.url);
  } finally {
    await authorized.dispose();
  }
});
