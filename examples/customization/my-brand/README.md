# Example Events neutral branding

This optional example uses the existing application branding configuration. It ships neutral wordmark, browser favicon, multi-size ICO, Apple Touch Icon and manifest assets. Follow [Browser Favicon & Web App Icons Customization](../../../localization-kit/burmese/CUSTOMIZATION.md#browser-favicon--web-app-icons-customization) in the repository, or `CUSTOMIZATION.md` at the kit root.

Run `python3 examples/customization/my-brand/apply-browser-icons.py .` from a clean Hi.Events v2.2.0 or Burmese v2.2.0 checkout for the example source changes. Build both SSR bundles into the example image before using `compose.brand.yml`. Keep the base install's Compose project, application storage and database settings when applying or rolling back the overlay. Use a dedicated URL and project when testing the example. For a custom design, keep the source, run `make-browser-icons.py`, update the manifest identity and retain the Hi.Events attribution.
