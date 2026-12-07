# Example Events

This sample uses existing runtime brand variables. From `docker/all-in-one` in the full Burmese source checkout, with an independently configured `.env`, overlay the sample for a third deployment.

```bash
docker compose -p example-events -f docker-compose.yml -f compose.burmese-local.yml \
  -f ../../examples/customization/my-brand/compose.brand.yml up -d --build --wait
```

Adjust the host port in a copy of the local overlay and the public URLs in `.env` if the default port is already in use. Check the login page title, light and dark logos, favicon, and a Mailpit order email. When returning to stock branding, recreate the app service with the base and storage Compose files, leaving its project and volumes in place. Some email clients block SVG. Use a PNG URL for production mail branding where needed. Keep the Hi.Events attribution.
