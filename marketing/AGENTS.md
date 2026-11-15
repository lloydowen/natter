# Natter marketing

The marketing site for Natter at natter.talk. Astro, prerendered to static HTML and served from Cloudflare Workers. `README.md` has the detail.

## Commands

```sh
pnpm dev
pnpm lint
pnpm format:check
pnpm build    # astro check → astro build. Run before committing.
```

Every push to `main` that touches `marketing/` deploys to production through `.forgejo/workflows/deploy-marketing.yml`. There is no staging site.

## Rules

- Astro components only. No React or other framework JavaScript, and no Tailwind or other CSS framework.
- The built site must not reveal its tooling. Follow "No tooling fingerprints" in `README.md`: plain CSS files rather than component `<style>` blocks, `<script is:inline>` rather than processed scripts, no `client:*` islands. `grep -ri astro dist` should print nothing after a build.
- Copy and shared values (URLs, platforms, price) live in `src/lib/site.ts`.
