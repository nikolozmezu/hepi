// Cards, detail pages and contact options use the same titles and identifiers.
export const programs = [
  {
    slug: "leadership",
    groups: "owners managers",
    subject: "leadership",
    format: "training",
    label: "{{ტრენინგი|Training}}",
    title: "{{გუნდის მართვა და დელეგირება|Team leadership and delegation}}",
    intro: "{{როცა საქმეს სხვას აბარებთ, რისი გადაწყვეტა შეუძლია მას დამოუკიდებლად? ტრენინგზე შეადგენთ დავალებას, რომელშიც ორივე მხარის პასუხისმგებლობა ნათლად ჩანს.|When you hand over a task, which decisions can your colleague make on their own? Write a brief that sets out what each of you is responsible for.}}",
    summary: "{{როგორ სთხოვთ კოლეგას ორ ესკიზს ისე, რომ შეხვედრამდე მათი გადახედვა მოასწროთ?|How would you brief a colleague so you have time to review both sketches before the meeting?}}",
    action: "{{სცადეთ დელეგირება|Practise delegating}}",
    steps: [
      "{{რომელი ამოცანის გადაბარება ღირს და ვისთვის|Choosing what to delegate and to whom}}",
      "{{როგორ შევთანხმდეთ შედეგსა და ვადაზე|Agreeing on the outcome and deadline}}",
      "{{როგორ მივცეთ უკუკავშირი კონკრეტულ სამუშაოზე|Giving feedback on a specific piece of work}}"
    ],
    audience: "{{ბიზნესის მფლობელებისა და მენეჯერებისთვის|For business owners and managers}}"
  },
  {
    slug: "ai-work",
    groups: "managers individuals",
    subject: "ai",
    format: "workshop",
    label: "{{ვორქშოფი|Workshop}}",
    title: "{{AI ყოველდღიურ სამუშაოში|AI in everyday work}}",
    intro: "{{შეხვედრის ჩანაწერებს AI-ის დახმარებით შეაჯამებთ. გადაამოწმებთ, სწორად წერია თუ არა ანგარიშში, ვინ რა იკისრა, რა ვადაზე შეთანხმდნენ და რომელი საკითხი დარჩა ღია.|Use AI to draft a short report from meeting notes. Check whether the draft missed a condition, changed a deadline or mistook a suggestion for a decision.}}",
    summary: "{{AI-ის შეჯამება შეხვედრის ჩანაწერს შეადარეთ. რაზე შეთანხმდნენ მონაწილეები?|Check the AI summary against your notes. What did everyone agree to?}}",
    action: "{{შეამოწმეთ ანგარიში|Check a draft}}",
    steps: [
      "{{ინსტრუქციის შედგენა ამოცანისა და კონტექსტის მიხედვით|Writing clear instructions for the task at hand}}",
      "{{გამოგონილი სახელებით შედგენილი ჩანაწერების მიხედვით ანგარიშის მომზადება|Drafting a report from notes with fictional names}}",
      "{{ფაქტების გადამოწმება შეხვედრის ჩანაწერში|Checking statements against source material}}"
    ],
    audience: "{{მათთვის, ვინც შეხვედრებს აჯამებს|For anyone who writes up meetings}}"
  },
  {
    slug: "finance",
    groups: "owners managers",
    subject: "finance",
    format: "masterclass",
    label: "{{მასტერკლასი|Masterclass}}",
    title: "{{ფინანსები მენეჯერებისთვის|Finance for managers}}",
    intro: "{{პროექტის ხარჯმა ბიუჯეტს 600 ლარით გადააჭარბა. შეადარებთ ცალკეულ ხარჯებს და აუხსნით გუნდს, რაში გადაიხადეთ მეტი, რაზე დაზოგეთ და როგორ მიიღეთ ეს სხვაობა.|A project is ₾600 over budget. Compare each expense and explain to your team where you spent more, where you saved and how the figures add up.}}",
    summary: "{{შეადარეთ პროექტის ხარჯები ბიუჯეტს და გაარკვიეთ, რაში დაიხარჯა დაგეგმილზე მეტი.|Compare planned and actual costs. Which expense went furthest over budget?}}",
    action: "{{შეადარეთ ხარჯები|Compare costs}}",
    steps: [
      "{{შემოსავლებისა და ხარჯების შედარება პერიოდების მიხედვით|Comparing revenue and costs across periods}}",
      "{{გეგმასა და ფაქტობრივ შედეგს შორის განსხვავების ახსნა|Explaining differences between a plan and actual results}}",
      "{{გუნდისთვის გასაგები ფინანსური მიმოხილვის მომზადება|Preparing a financial summary for your team}}"
    ],
    audience: "{{მათთვის, ვინც გუნდის ბიუჯეტს გეგმავს|For people who manage team budgets}}"
  }
];

export function programTemplate(source, course, render) {
  const fields = {
    ...course,
    cover: render('cover-' + course.slug),
    steps: course.steps.map(step => '<li><span>' + step + '</span></li>').join('\n        ')
  };
  return source.replace(/%%course\.([a-z]+)%%/g, (_,key) => fields[key]);
}

export function detailPages(render) {
  return Object.fromEntries(programs.map(course => [course.slug, {
    path: 'programs/' + course.slug + '/',
    parent: 'programs',
    program: course.slug,
    meta: '  <title>' + course.title + ' — HEPI</title>\n  <meta name="description" content="' + course.intro + '">',
    main: programTemplate(render('program-page'), course, render),
    css: ['courses.css','course-page.css']
  }]));
}
