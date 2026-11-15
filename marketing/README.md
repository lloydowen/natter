# Natter marketing

The marketing site for **Natter** at **natter.talk**. Self-hosted team chat,
video calls, 4K 60 fps screen sharing, and performance-first native apps without Electron.

## Structure

An [Astro](https://astro.build) site, prerendered to static HTML. There is no
framework JavaScript and no CSS framework.

- `src/pages/`: the home page and the 404 page.
- `src/layouts/Base.astro`: document head and metadata.
- `src/components/particles/`: small visual pieces, brand marks, icons, and illustration artwork.
- `src/components/molecules/`: composed pieces such as Brand, BenefitCard, and the interactive hero.
- `src/components/sections/`: page sections and header.
- `src/styles/global.css`: the reset and Natter's periwinkle and lime colour tokens.
- `src/styles/marketing.css`: styles scoped to `.marketing-site`, including responsive layouts and illustration effects.
- `src/lib/site.ts`: shared URLs, platforms, managed-hosting price, and metadata copy.
- `src/lib/icons.ts`: the outline icons, rendered inline by `Icon.astro`.

The only script is a few lines of inline JavaScript that tilt the hero
illustration towards the pointer. Motion respects reduced-motion preferences.

## No tooling fingerprints

The shipped HTML and CSS should not reveal how the site is built, so tools such
as Wappalyzer have nothing to report beyond Cloudflare itself. To keep it that way:

- Style with the plain CSS files in `src/styles/`. A `<style>` block in a
  component makes Astro add `data-astro-cid-*` attributes.
- Write scripts as `<script is:inline>`. Processed scripts are emitted as
  bundles with `astro` in the file name.
- Don't add UI framework components or `client:*` directives, which render
  `<astro-island>` elements.
- Don't add a `generator` meta tag, and keep `build.assets` set so nothing is
  served from `/_astro/`.

After a build, `grep -ri astro dist` should print nothing.

## Development

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:4321.

## Production / Cloudflare Workers

`pnpm build` writes the static site to `dist/`, and `wrangler.jsonc` serves that
directory from Cloudflare Workers on **natter.talk**. There is no Worker script
and nothing to configure at runtime.

Forgejo deploys on every push to `main` that touches `marketing/`
(`.forgejo/workflows/deploy-marketing.yml`), using the
`CLOUDFLARE_LLOYDOWEN_API_TOKEN` secret. To deploy by hand:

```sh
pnpm build
pnpm exec wrangler deploy
```

## Checks

```sh
pnpm lint
pnpm format:check
pnpm build
```

Run `pnpm format` to format source and documentation.
