// The first story is the editor's pick. Dates refer to original publication.
const topics = {
  management: '{{ბიზნესის მართვა|Business management}}',
  leadership: '{{გუნდი და ლიდერობა|Teams &amp; leadership}}',
  finance: '{{ფინანსები|Finance}}',
  sales: '{{გაყიდვები და მარკეტინგი|Sales &amp; marketing}}',
  processes: '{{პროცესები და პროდუქტიულობა|Processes &amp; productivity}}',
  ai: '{{AI და ციფრული უნარები|AI &amp; digital skills}}',
  personal: '{{პიროვნული განვითარება|Personal development}}'
};

const posts = [
  {
    slug: 'before-automation', topic: 'processes', date: '2026-12-14', next: 'ai-meeting-notes',
    title: '{{ვის სჭირდება პარასკევის ანგარიში?|Who needs the Friday report?}}',
    pageTitle: '{{რა გავარკვიოთ ანგარიშის ავტომატიზაციამდე?|What to check before automating a weekly report}}',
    intro: '{{რა წყდება ორშაბათის შეხვედრაზე ამ ცხრილის მიხედვით? ავტომატიზაციამდე გუნდს ეს ჰკითხეთ.|Before you automate the weekly report, find out what it changes at Monday’s meeting.}}'
  },
  {
    slug: 'delegation', topic: 'leadership', date: '2026-12-18', next: 'weekly-meeting',
    title: '{{„ამ კლიენტს მიხედე, გთხოვ“|“Could you take care of this customer?”}}',
    pageTitle: '{{რა უნდა იცოდეს კოლეგამ დავალების გადაბარებისას?|Delegating a customer request to a colleague}}',
    intro: '{{შეხვედრამდე კოლეგას მოკლე შეტყობინებით საქმე გადააბარეთ. ერთი საათის შემდეგ ტელეფონში სამი კითხვა დაგხვდათ. რა აკლდა თქვენს შეტყობინებას?|You handed a customer request to a colleague before a meeting. An hour later, three questions are waiting. What was missing from your message?}}'
  },
  {
    slug: 'weekly-meeting', topic: 'management', date: '2026-12-18', next: 'delivery-costs',
    title: '{{ორი შეკვეთა, ერთი მანქანა|Two deliveries, one van}}',
    pageTitle: '{{როდის სჭირდება გუნდს შეხვედრა?|When does your team need a meeting?}}',
    intro: '{{ორივე ამანათი პარასკევს უნდა მივიტანოთ. სანამ გუნდს შეხვედრაზე დავიბარებთ, ორი ზარი გვაქვს დასარეკი.|Both orders have to arrive on Friday. Before you call the team into a meeting, make two phone calls.}}'
  },
  {
    slug: 'ai-meeting-notes', topic: 'ai', date: '2026-12-18', next: 'delegation',
    title: '{{AI-ის შეჯამებაში ერთი „თუ“ დაიკარგა|The missing “if” in an AI summary}}',
    pageTitle: '{{როგორ შევამოწმოთ AI-ის მომზადებული შეხვედრის შეჯამება|How to check AI meeting notes before sharing them}}',
    intro: '{{პარასკევი ჯერ მხოლოდ სავარაუდო ვადა იყო. AI-ის მომზადებულ შეჯამებაში ის კლიენტისთვის მიცემულ დაპირებად იქცა.|Friday was a possibility. In the AI meeting notes it became a promise to the client.}}'
  },
  {
    slug: 'delivery-costs', topic: 'finance', date: '2026-12-18', next: 'sales-enquiries',
    title: '{{რატომ გაიზარდა მიწოდების ხარჯი 220 ლარით?|Where did the extra 220 GEL go?}}',
    pageTitle: '{{როგორ ცვლის მიწოდების ხარჯს შეკვეთების რაოდენობა და ტარიფი?|How volume and rates affect delivery costs}}',
    intro: '{{ივნისში მეტი შეკვეთა გაგზავნეთ და კურიერმაც ტარიფი გაზარდა. სხვაობის ასახსნელად მიწოდების ხარჯი ძველი ტარიფით დათვალეთ.|You sent more parcels in June and the courier raised the rate. Calculate delivery costs at May’s rate to see what changed.}}'
  },
  {
    slug: 'sales-enquiries', topic: 'sales', date: '2026-12-18', next: 'focus-time',
    title: '{{ორი ზარი ერთ შეკვეთაზე|Two calls about one order}}',
    pageTitle: '{{როგორ დავუკავშიროთ შეკვეთა სარეკლამო კამპანიას|How to trace a phone order back to an ad campaign}}',
    intro: '{{კლიენტმა კაფეს რეკლამა ნახა, დარეკა და მეორე დღეს თორმეტი ადამიანისთვის საუზმე შეუკვეთა. რა უნდა ჩაინიშნოს ბარისტამ პირველივე ზარზე?|A customer sees a café’s ad, calls and orders breakfast for twelve the next day. What should the barista record on that first call?}}'
  },
  {
    slug: 'focus-time', topic: 'personal', date: '2026-12-18', next: 'before-automation',
    title: '{{ნახევარი საათი პირველი სლაიდისთვის|Half an hour for the first slide}}',
    pageTitle: '{{როგორ მოვიცალოთ გადადებული საქმისთვის?|Making time for the task you keep putting off}}',
    intro: '{{პრეზენტაცია მთელი კვირაა გადაგაქვთ ხვალისთვის. ამ საღამოს ბლოკნოტში ერთი კითხვა ჩაიწერეთ, დილით კი პასუხს ნახევარი საათი დაუთმეთ.|You’ve put off preparing a presentation all week. Write one question in your notebook tonight and give yourself half an hour to answer it tomorrow.}}'
  }
];

// Keep home listing text in sync with the articles themselves.
export function readingList() {
  return ['before-automation','ai-meeting-notes','focus-time'].map((slug, index) => {
    const post = posts.find(row => row.slug === slug);
    return `<a [nav:post-${slug}]${index === 0 ? ' data-article-link' : ''}>
            <span>${topics[post.topic]}</span>
            <h3>${post.title}</h3>[icon:diagonal]
          </a>`;
  }).join('\n          ');
}

function photo(post, lead = false) {
  return `<img src="%%root%%assets/photos/${post.slug}.webp" width="1440" height="960" alt="" ${lead ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
}

function time(post) {
  const format = locale => new Intl.DateTimeFormat(locale, {
    year:'numeric', month:'long', day:'numeric', timeZone:'UTC'
  }).format(new Date(post.date));
  return `<time datetime="${post.date}">{{${format('ka-GE')}|${format('en-GB')}}}</time>`;
}

// Keep the lead story in the searchable index without displaying it twice.
function story(post) {
  return `<article class="post-card" data-category="${post.topic}"${post === posts[0] ? ' data-featured hidden' : ''}>
      <a [nav:post-${post.slug}] aria-labelledby="story-${post.slug}">
        <div class="post-meta"><span>${topics[post.topic]}</span>${time(post)}</div>
        <div class="post-excerpt">
          <h3 id="story-${post.slug}">${post.title}</h3>
          <p>${post.intro}</p>
        </div>
        <figure>${photo(post)}</figure>
      </a>
    </article>`;
}

export function blogPages(render) {
  const featured = posts[0];
  const result = {
    blog: {
      path: 'blog/', css: 'blog.css',
      meta: `  <title>{{ბლოგი მენეჯმენტზე, გუნდსა და AI-ზე|Blog on management, teamwork and AI}} — HEPI</title>
  <meta name="description" content="{{როგორ გავანაწილოთ საქმე, გადავამოწმოთ AI-ის ტექსტი ან ავხსნათ გაზრდილი ხარჯი? HEPI-ის ბლოგში ნახავთ მაგალითებს ყოველდღიური სამუშაოდან.|Practical examples from HEPI on delegating work, checking AI meeting notes, explaining delivery costs and connecting phone orders to advertising.}}">`,
      main: render('blog')
        .replace('%%cover%%', photo(featured,true))
        .replace('%%featureLink%%', '[nav:post-' + featured.slug + ']')
        .replace('%%featureTopic%%', topics[featured.topic])
        .replace('%%featureTitle%%', featured.title)
        .replace('%%featureIntro%%', featured.intro)
        .replace('%%featureDate%%', time(featured))
        .replace('%%categories%%', Object.entries(topics).map(([key,label]) =>
          `<option value="${key}">${label}</option>`).join('\n'))
        .replace('%%cards%%', posts.map(story).join('\n'))
    }
  };
  for (const post of posts) {
    const next = posts.find(p => p.slug === post.next);
    const key = 'post-' + post.slug;
    if (result[key] || !next || !topics[post.topic]) throw Error('Invalid article: ' + post.slug);
    const sections = [];
    const body = render('articles/' + post.slug).replace(/<h2>(.*?)<\/h2>/g, (_, heading) => {
      const id = 'part-' + (sections.length + 1);
      sections.push(`<li><a href="#${id}">${heading}</a></li>`);
      return `<h2 id="${id}">${heading}</h2>`;
    });
    result[key] = {
      path: 'blog/' + post.slug + '/', parent: 'blog', css:'blog.css',
      meta: `  <title>${post.pageTitle} — HEPI</title>
  <meta name="description" content="${post.intro}">
  <meta name="author" content="HEPI">`,
      main: render('article')
        .replace('%%slug%%', post.slug)
        .replace('%%postCategory%%', post.topic)
        .replace('%%postTopic%%', topics[post.topic])
        .replace('%%postTitle%%', post.title)
        .replace('%%postIntro%%', post.intro)
        .replace('%%postDate%%', time(post))
        .replace('%%postImage%%', photo(post,true))
        .replace('%%sectionLinks%%', sections.join('\n'))
        .replace('%%postBody%%', body)
        .replace('%%nextLink%%', '[nav:post-' + next.slug + ']')
        .replace('%%nextTitle%%', next.title)
        .replace('%%nextPhoto%%', photo(next))
    };
  }
  return result;
}
