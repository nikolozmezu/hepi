// The first post leads the blog. Dates are the first publication on this site.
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
    slug: 'delegation', topic: 'leadership', date: '2026-12-18', image: 'blog-handover', next: 'weekly-meeting',
    teaser: '{{რა უნდა იცოდეს კოლეგამ, რომ კლიენტს თქვენი ჩარევის გარეშე უპასუხოს?|What does a colleague need to know to answer a customer on their own?}}',
    title: '{{როგორ მივანდოთ საქმე კოლეგას?|How do you hand over a task?}}',
    intro: '{{კლიენტი პასუხს დღესვე ელის. რა უნდა იცოდეს კოლეგამ, რომ საქმე თქვენი ჩარევის გარეშე ბოლომდე მიიყვანოს?|A customer needs an answer today. What does your colleague need to know to handle the request without waiting for you?}}'
  },
  {
    slug: 'weekly-meeting', topic: 'management', date: '2026-12-18', image: 'boardroom', next: 'delegation',
    title: '{{რომელი საკითხი იმსახურებს შეხვედრას?|Which decisions need a meeting?}}',
    intro: '{{მომდევნო შეხვედრისთვის დღის წესრიგი ერთი გადაწყვეტილების გარშემო ააწყვეთ. დანარჩენი ამბები გუნდს წინასწარ გაუზიარეთ.|Build the next team meeting around one decision. Send the updates in advance.}}'
  },
  {
    slug: 'ai-meeting-notes', topic: 'ai', date: '2026-12-18', image: 'blog-notes', next: 'before-automation',
    title: '{{როდის იქცევა ვარაუდი AI-ის ტექსტში დაპირებად?|When does an AI summary turn a guess into a promise?}}',
    intro: '{{შეხვედრაზე მხოლოდ შესაძლო ვადა ახსენეთ, შეჯამებაში კი უკვე თარიღი წერია. როგორ გადაამოწმოთ მონახაზი გაგზავნამდე?|A tentative date in the meeting becomes a deadline in the summary. Check the draft before you send it.}}'
  },
  {
    slug: 'delivery-costs', topic: 'finance', date: '2026-12-18', image: 'blog-parcel', next: 'sales-enquiries',
    title: '{{რატომ გაიზარდა მიწოდების ხარჯი?|Why did delivery costs rise?}}',
    intro: '{{გაიზარდა შეკვეთების რაოდენობაც და კურიერის ტარიფიც. ერთი მაგალითით გავარჩიოთ, რამდენით შეცვალა ხარჯი თითოეულმა.|Order volume and courier rates both went up. A worked example separates their effects on total cost.}}'
  },
  {
    slug: 'sales-enquiries', topic: 'sales', date: '2026-12-18', image: 'studio', next: 'delivery-costs',
    title: '{{რამდენი შეკვეთა მოიტანა რეკლამამ?|How many orders came from the campaign?}}',
    intro: '{{კლიენტმა რეკლამა ნახა, შემდეგ კი დარეკა. როგორ დავაკავშიროთ ეს ზარი საბოლოო შეკვეთასთან?|A customer sees an ad and calls. How can the team connect that conversation to a confirmed order?}}'
  },
  {
    slug: 'focus-time', topic: 'personal', date: '2026-12-18', image: 'personal', next: 'weekly-meeting',
    title: '{{როგორ გამოვყოთ დრო ერთი საქმისთვის?|How do you make time for one task?}}',
    intro: '{{ყოველ დილით ერთი და იგივე საქმე ხვალისთვის გადაგაქვთ? სცადეთ ერთი კვირით შეცვალოთ, როგორ იწყებთ სამუშაო დღეს.|If the same task keeps moving to tomorrow, try a different start to your workday for a week.}}'
  },
  {
    slug: 'before-automation', topic: 'processes', date: '2026-12-14', image: 'blog-process', next: 'ai-meeting-notes',
    title: '{{რა უნდა გავარკვიოთ პროცესის ავტომატიზაციამდე?|What to ask before automating a process}}',
    intro: '{{ვინ იყენებს ანგარიშს, რა მეორდება ყოველ კვირას და როგორ გაზომავთ ცვლილების შედეგს? სამი კითხვა გუნდისთვის.|Who reads the report, what repeats each week and how will you measure the change? Three questions for your team.}}'
  }
];

const dimensions = {
  'blog-handover': [1536,1024], boardroom: [1920,1280], studio: [1300,867], personal: [850,567]
};

function photo(post, lead = false) {
  const illustration = !dimensions[post.image];
  const [w,h] = dimensions[post.image] || [360,280];
  return `<img class="photo-${post.image}${illustration ? ' illustrated' : ''}${lead ? ' scenery' : ''}" src="%%root%%assets/images/${post.image}.${illustration ? 'svg' : 'jpg'}" width="${w}" height="${h}" alt="" ${lead ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
}

function time(post) {
  const format = locale => new Intl.DateTimeFormat(locale, {
    year:'numeric', month:'long', day:'numeric', timeZone:'UTC'
  }).format(new Date(post.date));
  return `<time datetime="${post.date}">{{${format('ka-GE')}|${format('en-GB')}}}</time>`;
}

function saveButton(post) {
  return `<button type="button" class="save-post" data-save="${post.slug}" aria-pressed="false" aria-label="{{სტატიის შენახვა|Save article}} — ${post.title}" title="{{შენახვა|Save article}}" hidden>[icon:bookmark]</button>`;
}

function card(post, render) {
  // Index both translations so changing language retains the same matches.
  const body = render('articles/' + post.slug).split('<div class="post-links">')[0];
  const index = [topics[post.topic], post.title, post.intro, body].join(' ')
    .replace(/\{\{([^|{}]+)\|([^{}]+)\}\}/g, '$1 $2').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const layout = post === posts[0] ? ' data-featured hidden' : post === posts[1] ? ' data-wide' : '';
  return `<article class="post-card" data-category="${post.topic}"${layout}>
      <a [nav:post-${post.slug}] aria-labelledby="title-${post.slug}">
        <div class="post-photo">${photo(post)}</div>
        <span class="post-topic">${topics[post.topic]}</span>
        <h3 id="title-${post.slug}">${post.title} [icon:diagonal]</h3>
        <p>${post.intro}</p>
        ${time(post)}
      </a>
      ${saveButton(post)}
      <span class="post-index" hidden>${index}</span>
    </article>`;
}

export function blogPages(render) {
  const featured = posts[0];
  const result = {
    blog: {
      path: 'blog/', css: 'blog.css?rev=journal', scriptRev: 'journal',
      meta: `  <title>{{ბლოგი|Blog}} — HEPI</title>
  <meta name="description" content="{{წაიკითხეთ HEPI-ის სტატიები ბიზნესის მართვაზე, ლიდერობაზე, ფინანსებზე, გაყიდვებზე, პროდუქტიულობაზე, AI-სა და პიროვნულ განვითარებაზე.|Read practical HEPI articles on business, leadership, finance, sales, productivity, AI and personal development.}}">`,
      main: render('blog')
        .replace('%%cover%%', photo(featured,true))
        .replace('%%featureLink%%', '[nav:post-' + featured.slug + ']')
        .replace('%%featureTopic%%', topics[featured.topic])
        .replace('%%featureTitle%%', featured.title.replaceAll('?', '<span>?</span>'))
        .replace('%%featureIntro%%', featured.teaser || featured.intro)
        .replace('%%featureSave%%', saveButton(featured))
        .replace('%%featureDate%%', time(featured))
        .replace('%%categories%%', Object.entries(topics).map(([key,label]) =>
          `<option value="${key}">${label}</option>`).join('\n'))
        .replace('%%cards%%', posts.map(post => card(post,render)).join('\n'))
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
      path: 'blog/' + post.slug + '/', parent: 'blog', css: 'blog.css?rev=journal', scriptRev: 'journal',
      meta: `  <title>${post.title} — HEPI</title>
  <meta name="description" content="${post.intro}">
  <meta name="author" content="HEPI">`,
      main: render('article')
        .replace('%%slug%%', post.slug)
        .replace('%%postTopic%%', topics[post.topic])
        .replace('%%postTitle%%', post.title)
        .replace('%%postIntro%%', post.intro)
        .replace('%%postDate%%', time(post))
        .replace('%%postSave%%', saveButton(post))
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
