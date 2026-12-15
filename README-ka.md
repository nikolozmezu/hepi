# HEPI — მთავარი გვერდი

ბრაუზერში გახსენით [index.html](index.html). ინტერნეტი და ლოკალური სერვერი საჭირო არ არის. [ქართული](ka/index.html) და [ინგლისური](en/index.html) ვერსიები ერთი და იმავე სტრუქტურას იყენებს.

## რა შედის ამ ვერსიაში

მენიუში V1 და V2 ღილაკებით შეგიძლიათ დიზაინების შედარება. V1-ში სამი ფოტოსლაიდია. V2-ში ოთხი სლაიდი განმარტავს HEPI-ის ასოებს და აჩვენებს ადამიანებს სამუშაო შეხვედრებზე. სლაიდებს ასოზე დაჭერით, ისრებით ან თითის გასმით გადართავთ.

გახსენით V2 [ქართულად](v2/index.html) ან [ინგლისურად](v2/en/index.html). სერვისის არჩევისას იცვლება ფოტოც. სამუშაო პროცესს კლიენტის წერილის მაგალითი აჩვენებს. „ჩვენ შესახებ“ სექციაში ასოზე დაჭერით შესაბამის სლაიდს დაუბრუნდებით. ორივე დიზაინში შენარჩუნებულია აუდიტორიების არჩევა, პროგრამების ფილტრი, სტატია, HEPI Community და კონტაქტი.

სლაიდის შეცვლისას სათაური და ბრენდის ოთხი ზოლი თანმიმდევრულად ჩნდება. სექციები ეკრანზე პირველად გამოჩენისას მოძრაობს, ხოლო მენიუს ქვემოთ წვრილი ხაზი აჩვენებს, გვერდის რა ნაწილი გაიარეთ. ბმულები, ღილაკები და ფოტოები მაუსის მიტანაზე რეაგირებს. შეხებით ეკრანებზე ღილაკები დაჭერას ეხმიანება. სისტემაში მოძრაობის შემცირების არჩევის შემთხვევაშიც ანიმაციები აქტიურია.

შიდა გვერდების აწყობამდე ბმულები შესაბამის სექციას ან დეტალების ფანჯარას ხსნის. ენის გადართვისას შერჩეული პროგრამა და ფილტრი შენარჩუნდება. ფორმაში შეყვანილი პერსონალური მონაცემები მისამართში არ გადადის.

პროგრამების სახელები, თემები, სტატია და მთავარი სათაური სამუშაო ტექსტებია. გამოქვეყნებამდე გადასამოწმებელია შეთავაზებები, შეხვედრები, ჯგუფების თარიღები და მონაწილეობის პირობები. პლატფორმა მხოლოდ მოკლედაა აღწერილი.

## განაცხადები და კონტაქტი

ღილაკი „წერილის მომზადება“ ბრაუზერში ამზადებს წერილს მისამართზე **contact@hepi.ge**. მომხმარებელს შეუძლია გახსნას ელფოსტის პროგრამა ან დააკოპიროს ტექსტი. წერილს თავად აგზავნის. საიტზე განაცხადები არ ინახება და ადგილები არ იჯავშნება. თარიღების გამოცხადებამდე პროგრამის გვერდზე შესაძლებელია მომდევნო ჯგუფზე ინფორმაციის მოთხოვნა.

## ფაილები

- `index.html`, `ka/index.html`, `en/index.html` — პირველი დიზაინი.
- `v2/index.html` და `v2/en/index.html` — მეორე დიზაინი. მისი დამატებითი სტილებია `illustrated.css`, `services-v2.css` და `sections-v2.css`. ასოების ნახატები ინახება `src/letter-art.html` ფაილში.
- `styles.css` — ფერები, ტიპოგრაფია და განლაგება ეკრანის ზომის მიხედვით.
- `script.js` — მენიუები, ენის შეცვლა, სლაიდები, ფილტრები, დეტალების ფანჯრები და ფორმები.
- `assets/` — ბრენდბუქის HEPI ლოგო, ფავიკონები, Noto Sans Georgian, Manrope, მათი ლიცენზიები და ფოტოები.
- `src/` — ორივე ენის საერთო HTML შაბლონები. ტექსტის სინქრონულად შესაცვლელად გამოიყენეთ ჩანაწერი `{{ქართული|English}}`. შემდეგ პროექტის საქაღალდეში გაუშვით `node src/build.mjs`. ბრძანება ხუთივე HTML ფაილს თავიდან შექმნის. CSS-ისა და JavaScript-ის შეცვლას ეს ნაბიჯი არ სჭირდება.

## ლიცენზია

[HEPI-ის ლიცენზიის](LICENSE) თანახმად, საიტის კოდის, დიზაინისა და ტექსტების გამოსაყენებლად საჭიროა HEPI-ის წინასწარი წერილობითი ნებართვა. სახელის, ლოგოს, ფავიკონებისა და ბრენდის სხვა ელემენტების გამოყენებაზე ცალკე ნებართვაა საჭირო. მოგვწერეთ [contact@hepi.ge](mailto:contact@hepi.ge).

საჯარო რეპოზიტორიის ნახვა და GitHub-ზე მისი ასლის შექმნა (fork) შესაძლებელია [GitHub-ის პირობების შესაბამისად](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository#choosing-the-right-license).

შრიფტებზე [Manrope](assets/fonts/Manrope-OFL.txt) და [Noto Sans Georgian](assets/fonts/NotoSansGeorgian-OFL.txt) ვრცელდება SIL Open Font License 1.1, ფოტოებზე კი [Pexels-ის ლიცენზია](https://www.pexels.com/license/).

## ფოტოები

ილუსტრაციად გამოყენებული ფოტოები Pexels-იდანაა. მათზე გამოსახული ადამიანები HEPI-ის თანამშრომლებად ან კლიენტებად არ არიან წარმოდგენილი.

- [window.jpg · Pexels 7680975](https://www.pexels.com/photo/man-in-black-shirt-standing-near-glass-window-7680975/)
- [boardroom.jpg · Pexels 7433821](https://www.pexels.com/photo/businesspeople-having-a-meeting-7433821/)
- [workshop.jpg · Pexels 5945809](https://www.pexels.com/photo/a-group-of-people-having-a-meeting-in-the-office-5945809/)
- [business.jpg · Pexels 3760374](https://www.pexels.com/photo/a-pensive-man-3760374/)
- [professionals.jpg · Pexels 7710139](https://www.pexels.com/photo/a-group-of-people-having-a-meeting-in-the-office-7710139/)
- [personal.jpg · Pexels 6953964](https://www.pexels.com/photo/positive-woman-writing-in-notebook-and-watching-laptop-6953964/)
- [studio.jpg · Pexels 9479834](https://www.pexels.com/photo/colleagues-having-a-meeting-9479834/)
- [network.jpg · Pexels 8354763](https://www.pexels.com/photo/a-group-of-men-having-conversation-near-the-glass-windows-8354763/)
- [analysis.jpg · Pexels 5325018](https://www.pexels.com/photo/pensive-colleagues-working-in-modern-office-5325018/)
- [course.jpg · Pexels 5439486](https://www.pexels.com/photo/coworkers-in-a-conference-room-having-a-meeting-5439486/)
- [team.jpg · Pexels 4344115](https://www.pexels.com/photo/people-on-a-business-meeting-4344115/)
- [office.jpg · Pexels 7652187](https://www.pexels.com/photo/business-people-talking-at-each-other-inside-a-room-7652187/)
