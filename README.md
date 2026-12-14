# HEPI

[ქართული ინსტრუქცია და ფოტოების წყაროები](README-ka.md)

HEPI's bilingual homepage introduces its training, consulting and technology services. Open [index.html](index.html) locally for Georgian or [en/index.html](en/index.html) for English. All images and fonts are included.

## Comparing the designs

Use **V1** and **V2** in the header. V1 keeps the original photographic design. V2 opens by default and includes an architectural illustration series, four direct service links and a before-and-after example of handling an enquiry.

Both designs use the same page. Switching preserves the selected slide, filters, expanded services and text entered in the contact form. You can also append `?design=1` or `?design=2` to any of the three page URLs. Changing languages loads a new page and does not carry over personal details.

## Editing the site

- Edit shared HTML in [src/](src/). Each bilingual entry uses `{{ქართული|English}}`.
- Run `node src/build.mjs` from the project root to regenerate `index.html`, `ka/index.html` and `en/index.html`. The build uses only Node.js built-in modules.
- [styles.css](styles.css) provides the shared styles and V1. [edition.css](edition.css) contains the comparison controls and V2. The two designs share [script.js](script.js). Changes to these files need no build step.

## Before launch

Review the draft program descriptions, schedules and editorial copy. The contact and program forms prepare an email to **contact@hepi.ge** for the visitor to send. The site does not store submissions or reserve places.

## Permissions and credits

Use of the original code, design and copy requires prior written permission from HEPI under the [HEPI Website License](LICENSE). The HEPI name, logo and favicons require separate permission. For requests, email [contact@hepi.ge](mailto:contact@hepi.ge).

The license preserves [GitHub's public repository viewing and forking rights](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository#choosing-the-right-license).

- [Manrope](assets/fonts/Manrope-OFL.txt) and [Noto Sans Georgian](assets/fonts/NotoSansGeorgian-OFL.txt) are bundled under the SIL Open Font License 1.1.
- The [photographs](README-ka.md#ფოტოები) in JPG format are covered by the [Pexels License](https://www.pexels.com/license/).
- The three WebP illustrations in V2 were generated for this design with ImageGen. The pavilion, staircase and forum are imaginary settings.
