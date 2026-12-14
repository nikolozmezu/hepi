# HEPI

[ქართული ინსტრუქცია და ფოტოების წყაროები](README-ka.md)

HEPI's bilingual homepage introduces its training, consulting and technology services. Open [index.html](index.html) locally for Georgian or [en/index.html](en/index.html) for English. All images and fonts are included.

## Comparing the designs

Use **V1**, **V2** and **V3** in the header. V1 keeps the original photographic design. V2 opens by default and includes an architectural illustration series, four direct service links and a before-and-after example of handling an enquiry.

V1 and V2 use the same page. Switching between them preserves the selected slide, filters, expanded services and text entered in the contact form. Append `?design=1` or `?design=2` to the root, Georgian or English page URL to open either design directly.

V3 has separate pages in [Georgian](v3/index.html) and [English](v3/en/index.html). Its workflow diagram uses inline SVG and native radio buttons. The comparison works without JavaScript. Switching to or from V3 preserves the language. Changing languages preserves the design. Loading a different page does not carry over personal details.

The shareable V3 URLs are [Georgian](https://nikolozmezu.github.io/hepi/v3/) and [English](https://nikolozmezu.github.io/hepi/v3/en/).

## Editing the site

- Edit shared HTML in [src/](src/). Each bilingual entry uses `{{ქართული|English}}`.
- Run `node src/build.mjs` from the project root to regenerate the five HTML pages. The build uses only Node.js built-in modules. Commit the generated files with the templates for the Pages deployment.
- [styles.css](styles.css) and [edition.css](edition.css) style V1 and V2. [workbook.html](src/workbook.html), [map.html](src/map.html) and [workbook.css](v3/workbook.css) define V3. All designs share [script.js](script.js). Changes to CSS or JavaScript need no build step.

## Before launch

Review the draft program descriptions, schedules and editorial copy. The contact and program forms prepare an email to **contact@hepi.ge** for the visitor to send. The site does not store submissions or reserve places.

## Permissions and credits

Use of the original code, design and copy requires prior written permission from HEPI under the [HEPI Website License](LICENSE). The HEPI name, logo and favicons require separate permission. For requests, email [contact@hepi.ge](mailto:contact@hepi.ge).

The license preserves [GitHub's public repository viewing and forking rights](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository#choosing-the-right-license).

- [Manrope](assets/fonts/Manrope-OFL.txt) and [Noto Sans Georgian](assets/fonts/NotoSansGeorgian-OFL.txt) are bundled under the SIL Open Font License 1.1.
- The [photographs](README-ka.md#ფოტოები) in JPG format are covered by the [Pexels License](https://www.pexels.com/license/).
- The three WebP illustrations in V2 were generated for this design with ImageGen. The pavilion, staircase and forum are imaginary settings.
