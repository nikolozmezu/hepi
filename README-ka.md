# HEPI — მთავარი გვერდი

ბრაუზერში გახსენით [index.html](index.html). ინტერნეტი და ლოკალური სერვერი საჭირო არ არის. [ქართული](ka/index.html) და [ინგლისური](en/index.html) ვერსიები ერთი და იმავე სტრუქტურას იყენებს.

## დიზაინის გადართვა

თავდაპირველად გაიხსნება **V2**. ზედა მენიუში, ენის არჩევის გვერდით, **V1** დაგაბრუნებთ პირველ, ფოტოგრაფიულ დიზაინზე. **V2**-ში ოთხივე მიმართულება მთავარი სლაიდის ქვეშ ჩანს. სექციაში „როგორ ვმუშაობთ“ შეგიძლიათ შეადაროთ, რა ხდება კლიენტის წერილის მიღებისას პროცესის შეცვლამდე და შემდეგ.

V1-სა და V2-ს შორის გადართვისას გვერდი თავიდან არ იტვირთება. არჩეული სლაიდი, პროგრამების ფილტრი, გახსნილი სერვისები და კონტაქტის ფორმაში შეყვანილი ტექსტი შენარჩუნდება. ამ ორი დიზაინის პირდაპირ გასახსნელად საწყისი გვერდის მისამართს დაუმატეთ `?design=1` ან `?design=2`.

**V3** ცალკე გვერდია. გახსენით [ქართული](v3/index.html) ან [ინგლისური](v3/en/index.html) ვერსია. სამუშაო პროცესის რუკაზე „მანამდე“ და „შემდეგ“ JavaScript-ის გარეშეც მუშაობს. V3-ზე გადასვლისას არჩეული ენა შენარჩუნდება. ენის შეცვლისას იგივე დიზაინი გაიხსნება. ფორმის პერსონალური მონაცემები ახალ გვერდზე არ გადავა.

გასაზიარებელი ბმულები — [V3 ქართულად](https://nikolozmezu.github.io/hepi/v3/) და [V3 ინგლისურად](https://nikolozmezu.github.io/hepi/v3/en/).

## რა შედის ამ ვერსიაში

მთავარი გვერდის ცხრა სექცია, ჩამოსაშლელი მენიუ, სამი ხელით გადასართავი სლაიდი, აუდიტორიების არჩევა, სერვისების აღწერები, პროგრამების ფილტრი, სტატია, HEPI Community, ინფორმაცია კომპანიის შესახებ და კონტაქტი. მობილურზე სლაიდებს თითის გასმითაც გადართავთ.

V1-ში სლაიდის შეცვლისას სათაური და ბრენდის ოთხი ზოლი თანმიმდევრულად ჩნდება. მენიუს ქვემოთ წვრილი ხაზი აჩვენებს, გვერდის რა ნაწილი გაიარეთ. V2-ში მოძრაობა სლაიდებზე, სერვისების ნიშნებსა და ინტერაქტიულ მაგალითზეა კონცენტრირებული. სისტემაში მოძრაობის შემცირების არჩევის შემთხვევაშიც ანიმაციები აქტიურია.

შიდა გვერდების აწყობამდე ბმულები შესაბამის სექციას ან დეტალების ფანჯარას ხსნის. ენის გადართვისას შერჩეული პროგრამა და ფილტრი შენარჩუნდება. ფორმაში შეყვანილი პერსონალური მონაცემები მისამართში არ გადადის.

პროგრამების სახელები, თემები, სტატია და მთავარი სათაური სამუშაო ტექსტებია. გამოქვეყნებამდე გადასამოწმებელია შეთავაზებები, შეხვედრები, ჯგუფების თარიღები და მონაწილეობის პირობები. პლატფორმა მხოლოდ მოკლედაა აღწერილი.

## განაცხადები და კონტაქტი

ღილაკი „წერილის მომზადება“ ბრაუზერში ამზადებს წერილს მისამართზე **contact@hepi.ge**. მომხმარებელს შეუძლია გახსნას ელფოსტის პროგრამა ან დააკოპიროს ტექსტი. წერილს თავად აგზავნის. საიტზე განაცხადები არ ინახება და ადგილები არ იჯავშნება. თარიღების გამოცხადებამდე პროგრამის გვერდზე შესაძლებელია მომდევნო ჯგუფზე ინფორმაციის მოთხოვნა.

## ფაილები

- `index.html`, `ka/index.html`, `en/index.html` — მზა სტატიკური HTML.
- `styles.css` — საერთო სტილები და პირველი დიზაინი.
- `edition.css` — დიზაინის გადამრთველი და მეორე დიზაინი.
- `script.js` — მენიუები, ენის შეცვლა, სლაიდები, ფილტრები, დეტალების ფანჯრები და ფორმები.
- `assets/` — ბრენდბუქის HEPI ლოგო, ფავიკონები, Noto Sans Georgian, Manrope, მათი ლიცენზიები და ფოტოები.
- `src/workbook.html`, `src/map.html` და `v3/workbook.css` — მესამე დიზაინის სტრუქტურა, პროცესის რუკა და სტილები.
- `src/` — ორივე ენის საერთო HTML შაბლონები. ტექსტის სინქრონულად შესაცვლელად გამოიყენეთ ჩანაწერი `{{ქართული|English}}`. შემდეგ პროექტის საქაღალდეში გაუშვით `node src/build.mjs`. ბრძანება ხუთივე HTML ფაილს თავიდან შექმნის. CSS-ისა და JavaScript-ის შეცვლას ეს ნაბიჯი არ სჭირდება.

## ლიცენზია

[HEPI-ის ლიცენზიის](LICENSE) თანახმად, საიტის კოდის, დიზაინისა და ტექსტების გამოსაყენებლად საჭიროა HEPI-ის წინასწარი წერილობითი ნებართვა. სახელის, ლოგოს, ფავიკონებისა და ბრენდის სხვა ელემენტების გამოყენებაზე ცალკე ნებართვაა საჭირო. მოგვწერეთ [contact@hepi.ge](mailto:contact@hepi.ge).

საჯარო რეპოზიტორიის ნახვა და GitHub-ზე მისი ასლის შექმნა (fork) შესაძლებელია [GitHub-ის პირობების შესაბამისად](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository#choosing-the-right-license).

შრიფტებზე [Manrope](assets/fonts/Manrope-OFL.txt) და [Noto Sans Georgian](assets/fonts/NotoSansGeorgian-OFL.txt) ვრცელდება SIL Open Font License 1.1, ფოტოებზე კი [Pexels-ის ლიცენზია](https://www.pexels.com/license/).

## ილუსტრაციები

V2-ის სამი არქიტექტურული ილუსტრაცია, [პავილიონი](assets/images/pavilion.webp), [კიბე](assets/images/staircase.webp) და [ამფითეატრი](assets/images/forum.webp), ამ დიზაინისთვის ImageGen-ით შეიქმნა. სამივე გამოგონილ სივრცეს ასახავს.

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
