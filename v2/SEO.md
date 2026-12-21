# HEPI-ის გამოქვეყნება და შემოწმება

## საიტის მისამართი

საიტის აწყობისას `src/build.mjs` იყენებს `HEPI_SITE_URL`-ს. თუ ცვლადი მითითებული არ არის, მისამართია `https://nikolozmezu.github.io/hepi/v2/`. სხვა მისამართზე გამოქვეყნებისას მიუთითეთ სრული URL საქაღალდის ჩათვლით და თავიდან ააწყვეთ საიტი. ქვემოთ მოცემულ PowerShell-ის მაგალითში შეცვალეთ საცდელი მისამართი და ბრძანებები `v2` საქაღალდიდან გაუშვით.

```powershell
$env:HEPI_SITE_URL = 'https://example.org/hepi/'
node src/build.mjs
node src/seo.test.mjs
```

ქართული მთავარი გვერდის ძირითად მისამართად არჩეულია საიტის საწყისი URL. `ka/index.html` იმავე გვერდის ასლია. ინგლისური მთავარი გვერდია `en/`. დანარჩენ გვერდებს თითოეულ ენაზე საკუთარი ძირითადი მისამართი აქვთ. [ენების შესაბამისი ბმულები](https://developers.google.com/search/docs/specialty/international/localized-versions) ყველა გვერდის `<head>`-შია. სხვა ენებისთვის `x-default` შესაბამის ქართულ გვერდზე მიუთითებს.

გაზიარებისას სტატიებს საკუთარი ფოტო აქვთ, დანარჩენ გვერდებს კი საერთო სურათი `assets/share.jpg` (1200 × 630). ახალი სტატიისთვის ფოტოს მოკლე აღწერა ორივე ენაზე დაუმატეთ სურათის `alt` ატრიბუტს ან `src/seo.mjs`-ში `coverText` ჩანაწერს. გამოქვეყნების თარიღი და სათაური სტატიიდან იკითხება.

## გამოქვეყნების შემდეგ

1. გახსენით მთავარი გვერდი და თითო სტატია ორივე ენაზე. გადაამოწმეთ, რომ მისამართები ბოლო დახრილი ხაზით იხსნება, გაზიარების სურათები იტვირთება და ენების გადამრთველი იმავე გვერდზე გადადის.
2. [Google Search Console](https://search.google.com/search-console)-ში დადასტურებული საიტისთვის გაგზავნეთ `sitemap.xml`-ის სრული მისამართი. რუკაში მხოლოდ [ძირითადი მისამართებია](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).
3. [Google მხოლოდ დომენის საწყის მისამართზე განთავსებულ robots.txt-ს კითხულობს](https://developers.google.com/search/docs/crawling-indexing/robots/create-robots-txt). თუ საიტი ქვესაქაღალდეშია, შეამოწმეთ დომენის `/robots.txt`. საჭიროების შემთხვევაში არსებულ წესებს დაუმატეთ მხოლოდ `Sitemap:` სტრიქონი შექმნილი ფაილიდან.
4. სტატიის მონაცემები შეამოწმეთ [Rich Results Test](https://search.google.com/test/rich-results)-ით, ინდექსაციის სტატუსი კი Search Console-ის URL Inspection-ში. [Google ქვესაქაღალდეს ცალკე საიტის სახელს არ ანიჭებს](https://developers.google.com/search/docs/appearance/site-names).
