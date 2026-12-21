# HEPI

[ქართული ინსტრუქცია და ფოტოების წყაროები](README-ka.md)

HEPI’s bilingual site introduces its training, consulting and technology services. Open [index.html](index.html) locally for Georgian or [en/index.html](en/index.html) for English. All images and fonts are included.

The WordPress design prototype uses three illustrated audience links and a worked example of how a team could handle customer enquiries. The program filter uses buttons on desktop and a dropdown on mobile. Opening the full catalogue keeps the selected audience. Homepage styles are in [homepage.css](homepage.css).

Each homepage slide has its own progress bar. It fills in three seconds, or six seconds if the pointer stays over the slideshow. When the bar fills, it retracts as the next slide appears and its bar starts filling. The third slide loops back to the first. The arrows, keyboard and swipes restart the timer for the selected slide.

## Audience pages

- For Business Owners ([Georgian](ka/business/index.html) · [English](en/business/index.html)) connects three business needs to services and prefills the enquiry subject. The illustrated courier example uses fictional times. Switching languages keeps the selected need and the before or after view.
- For Professionals & Managers ([Georgian](ka/professionals/index.html) · [English](en/professionals/index.html)) pairs each program with a short exercise on delegation, checking an AI report or comparing sample costs with a budget. Switching languages preserves the exercise, answers and any open program. Reset clears only the current answer. Older links with `?view=managers` on the homepage open this page.
- Personal Development ([Georgian](ka/personal-development/index.html) · [English](en/personal-development/index.html)) offers five illustrated weekly plans, an AI workshop and free HEPI Community workshops. Visitors can tick off three tasks per plan and copy or print the sheet with their marks. Where available, browser storage keeps progress separately for each topic across both languages. Shared links such as `/en/personal-development/?goal=career#plan` open the chosen topic without sharing completion details. Older homepage links with `?view=individuals` open this page.

## Training programs

The [Georgian](ka/programs/index.html) and [English](en/programs/index.html) catalogues support combined audience, subject and format filters. Links from audience pages start with the relevant audience selected. The Services menu opens the complete list. On the published site, the URL preserves the filters and the open program, for example `/ka/programs/?for=managers&subject=ai&format=workshop#programs`. When nothing matches, the catalogue shows how many programs match each selection individually. Keep one with a single click. Mobile visitors can also remove an active filter while the controls are collapsed.

Each listing links to the corresponding exercise on the Professionals page. On the hosted site, “Copy link” in a program dialog copies a direct link to that program without filters or enquiry details.

The team training link inside a program selects that program in the contact form. Visitors can change it before preparing the email. No group dates have been published yet.

## Consulting and implementation

The [Georgian](ka/consulting/index.html) and [English](en/consulting/index.html) pages illustrate six projects before and after a change, with a way to assess each result. In the fictional approval example, try 5%, 8% or 12% or use the slider to select any whole percentage from 1 to 15. The hosted page keeps the area and rate in a shareable link. Only the area carries over to the enquiry form.

## Diagnostics and improvement

The [Georgian](ka/diagnostics/index.html) and [English](en/diagnostics/index.html) pages use fictional sales data. Select Website, Phone or Compare to see monthly figures and a printable action plan. Both charts share a scale. Each order rate uses all enquiries or all incoming calls as its denominator. The hosted page preserves the selection in the URL and across languages. Only the diagnostics topic carries over to Contact.

## HEPI Community

The [Georgian](ka/community/index.html) and [English](en/community/index.html) pages cover free workshops, networking events and expert conversations. Four sample exercises give feedback on each answer and let visitors try again. The hosted page keeps workshop and answer choices in its URL. Choices follow a language switch. Only the event or workshop topic goes to the Contact page. No event date is confirmed and registration is closed.

## Blog

The [Georgian](ka/blog/index.html) and [English](en/blog/index.html) editions search the full text, titles and topics of all seven articles in both languages. On the hosted site, returning from a story or switching languages keeps the filters. You can share a topic link such as `/en/blog/?category=finance#articles`. Search words stay in the current browser tab. Bookmarks use local browser storage and carry over between languages when storage is available.

Each article has its own address, contents, related resources and a link to another article. The old homepage link `?view=article` now opens the article about automation.

## About us

The [Georgian](ka/about/index.html) and [English](en/about/index.html) pages use one order and its delivery to illustrate each letter of HEPI. Select an illustration, use the previous or next button, or swipe sideways. The tab list supports the arrow keys, Home and End. Switching languages keeps the selected letter. On the published site, share a specific example with a link such as `/en/about/?letter=p#meaning`. Each of the three illustrations of the team at work links to its service.

## Contact

The [Georgian](ka/contact/index.html) and [English](en/contact/index.html) pages offer a direct email link, a copy button and a short form. Each of the six topics includes an optional starter question. Changing the topic keeps manually edited text intact. Review the draft, return to edit the fields, copy it or open it in an email app. Sending happens in the visitor’s email app.

Only the homepage and Contact page include an enquiry form above the footer. Service links open the Contact page with the relevant topic. The selected program, consulting area or Community event carries over when switching languages. Contact page URLs carry only the selected options. Personal fields stay on the current page and need to be filled in again after a language change. For example, `/en/contact/?topic=team&program=leadership` selects team training and the leadership program.

## Editing the site

- Edit shared HTML in [src/](src/). Each bilingual entry uses `{{ქართული|English}}`.
- Edit the four examples and the team section in [src/about.html](src/about.html) and their layout in [about.css](about.css). The homepage and About page share the [letter illustrations](src/architecture.html). The three [team illustrations](src/about-art.html) belong to the About page.
- Edit [src/contact-page.html](src/contact-page.html) and [contact.css](contact.css) for the Contact page. The homepage and Contact page share [enquiry topics](src/contact-options.html). The Contact page also offers [event options](src/event-options.html). Program names come from the program dialogs and consulting areas from the consulting page. Edit the sample questions in `setupContactEditor` in [script.js](script.js).
- [src/programs.html](src/programs.html) and the [personal development page](src/personal-development.html) share the [AI workshop](src/ai-work.html) and [next group form](src/training-request.html).
- Edit the formats and date notice in [src/community-info.html](src/community-info.html), [format illustrations](src/community-art.html), exercises, feedback and enquiry links in [src/community.html](src/community.html), and the layout in [community.css](community.css).
- Edit the catalogue in [src/programs-page.html](src/programs-page.html) and [programs.css](programs.css). The homepage and catalogue both use [src/program-items.html](src/program-items.html) for program names, summaries and filter values. The catalogue and the Professionals page use the same [program artwork](src/professional-art.html).
- Edit the consulting examples and approval limits in [src/consulting.html](src/consulting.html), the paired illustrations in [src/consulting-art.html](src/consulting-art.html) and their layout in [consulting.css](consulting.css).
- Edit the first two sales tables in [src/diagnostics.html](src/diagnostics.html) along with the explanations and action plans. The charts, rates and comparison draw from those tables. Edit the [diagnostic illustrations](src/diagnostics-art.html) and [styles](diagnostics.css) separately.
- Add a bilingual article in [src/articles/](src/articles/) and its metadata in [src/blog.mjs](src/blog.mjs). The first entry leads the page and the second opens the list. The build indexes both translations for search. Use one line per `<h2>` heading to generate the contents. Edit the [index](src/blog.html), [article](src/article.html) and [styles](blog.css) together as needed.
- Run `node src/build.mjs` from the project root to regenerate the site, including the Georgian root copy and the article pages. The build uses only Node.js built-in modules.
- Edit [styles.css](styles.css), [about-letters.css](about-letters.css), [business.css](business.css), [professionals.css](professionals.css), [personal-development.css](personal-development.css) and [script.js](script.js) directly. These files need no build step.

## Before launch

Review the draft program descriptions, schedules and editorial copy. The contact and program forms prepare an email to **contact@hepi.ge** for the visitor to send. The site does not store submissions or reserve places.

## Permissions and credits

Use of the original code, design and copy requires prior written permission from HEPI under the [HEPI Website License](LICENSE). The HEPI name, logo and favicons require separate permission. For requests, email [contact@hepi.ge](mailto:contact@hepi.ge).

The license preserves [GitHub's public repository viewing and forking rights](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository#choosing-the-right-license).

- [Manrope](assets/fonts/Manrope-OFL.txt) and [Noto Sans Georgian](assets/fonts/NotoSansGeorgian-OFL.txt) are bundled under the SIL Open Font License 1.1.
- The homepage slides, order packing scene on the Business Owners page, studio meeting on the Professionals page, study scene on the Personal Development page, group exercise on the Training Programs page, roastery scene on the Consulting page, showroom scene on the Diagnostics page, HEPI Community roundtable, print studio handover on the Blog page, working session on the About page and handwriting scene on the Contact page use AI-generated images for the demo. They do not depict HEPI staff or clients.
- The [photos credited to Pexels](README-ka.md#ფოტოები) are covered by the [Pexels License](https://www.pexels.com/license/).
