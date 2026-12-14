# HEPI

[ქართული ინსტრუქცია და ფოტოების წყაროები](README-ka.md)

HEPI's bilingual homepage introduces its training, consulting and technology services. Open [index.html](index.html) locally for Georgian or [en/index.html](en/index.html) for English. All images and fonts are included.

## Editing the site

- Edit shared HTML in [src/](src/). Each bilingual entry uses `{{ქართული|English}}`.
- Run `node src/build.mjs` from the project root to regenerate `index.html`, `ka/index.html` and `en/index.html`. The build uses only Node.js built-in modules.
- Edit [styles.css](styles.css) and [script.js](script.js) directly. These files need no build step.

## Before launch

Review the draft program descriptions, schedules and editorial copy. The contact and program forms prepare an email to **contact@hepi.ge** for the visitor to send. The site does not store submissions or reserve places.

## Permissions and credits

Use of the original code, design and copy requires prior written permission from HEPI under the [HEPI Website License](LICENSE). The HEPI name, logo and favicons require separate permission. For requests, email [contact@hepi.ge](mailto:contact@hepi.ge).

The license preserves [GitHub's public repository viewing and forking rights](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository#choosing-the-right-license).

- [Manrope](assets/fonts/Manrope-OFL.txt) and [Noto Sans Georgian](assets/fonts/NotoSansGeorgian-OFL.txt) are bundled under the SIL Open Font License 1.1.
- The [photographs](README-ka.md#ფოტოები) are covered by the [Pexels License](https://www.pexels.com/license/).
