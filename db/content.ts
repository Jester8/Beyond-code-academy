/**
 * First drafts of the course outlines and week 1 lessons, for tutors to check and improve.
 * A lesson given only as a title is still to be written, so its week stays closed to students.
 */
export type Quiz = [prompt: string, options: string[], answer: number, why: string];
/** A YouTube video (checked in db/videos.json), with our own plain-English lesson title. */
export type VideoLesson = { video: string; title: string };
export type DraftLesson = string | VideoLesson | { title: string; minutes: number; body: string; quiz: Quiz[] };
export type DraftCourse = {
  code: string;
  kind: 'tech' | 'business' | 'ai';
  category: string;
  title: string;
  summary: string;
  outcomes: string[];
  free: boolean;
  open: boolean;
  companions?: string[];
  modules: { title: string; lessons: DraftLesson[] }[];
};

export const COHORT = { name: 'Cohort 1', opens: 'the week after 3 April 2027' };

export const WRITTEN: DraftCourse[] = [
  {
    code: 'DA101', kind: 'tech', category: 'Data', title: 'Data Analytics', free: false, open: true, companions: ['MK101', 'SL101'],
    summary: 'Turn messy records into clear answers a business can act on. Start in a spreadsheet, then move to SQL and Python.',
    outcomes: ['Clean and summarise real business data', 'Answer questions with SQL', 'Analyse data with Python', 'Present findings to a paying client'],
    modules: [
      {
        title: 'What analysts do; cleaning data',
        lessons: [
          {
            title: 'What a data analyst really does', minutes: 8,
            body: `A shop owner in Bodija has two years of sales written in an exercise book. She asks one question: "Which products should I stop buying?" Answering that question is data analysis.

## The job in four steps

1. **Ask.** Turn a vague worry into a question that data can answer.
2. **Collect and clean.** Get the records, then fix what is missing, repeated or wrong.
3. **Analyse.** Count, compare and look for patterns.
4. **Explain.** Say what you found and what to do next, in plain words.

Beginners think the job is step 3. In practice, a lot of the time goes into step 2, and clients mostly remember step 4.

## A good question is specific

- Weak: "How is the business doing?"
- Better: "Which five products brought in the least profit in the last six months?"

The better question names what to measure, how many, and over what period. You know exactly when you have answered it.

> Before you open any data, write the question in one sentence and show it to the person who asked. Changing the question now is free. Changing it after a week of work is not.`,
            quiz: [
              ['A client asks, "How are my customers?" What should you do first?', ['Ask for all the data they have', 'Agree a more specific question with them', 'Draw a chart of customers by month'], 1, 'A vague question cannot be finished. Agree exactly what to measure, and over what period, before you touch the data.'],
              ['Which of these is the most useful question to analyse?', ['Is Lagos a good market?', 'Are people happy with us?', 'Which delivery area had the most late orders in October?'], 2, 'It names the measure (late orders), the groups (delivery areas) and the period (October).'],
            ],
          },
          {
            title: 'Rows, columns and tidy tables', minutes: 10,
            body: `Most data problems begin with a badly laid out table. Learn one layout and your later work gets much easier.

## The tidy layout

- **One row** for each thing that happened, such as one sale.
- **One column** for each fact about it, such as the date or the amount.
- **One value** in each cell.

\`\`\`
date        customer   product   quantity   amount
2026-11-02  Ada        Rice      2          3000
2026-11-02  Tunde      Beans     1          1800
\`\`\`

## What breaks it

- Two facts in one cell, such as "2 Rice, 1 Beans". You cannot add that up.
- Units typed into number cells, such as "₦3,000 only". The spreadsheet may treat it as text and leave it out of your total.
- Blank rows used for decoration, or a total typed in the middle of the data.
- Colour used as information. A formula cannot easily read "the red ones have not paid". Make a column called paid, with yes or no.

> Keep a copy of the original file and never edit it. If you make a mistake while cleaning, you can always start again.`,
            quiz: [
              ['A cell says "3 Shirts, 2 Caps". What is the best fix?', ['Split it into two rows, one for each product', 'Make the cell wider', 'Change it to "5 items"'], 0, 'One row for each product sold lets you total shirts and caps separately. "5 items" would throw information away.'],
              ['A customer who owes money is marked in red. How should you record this?', ['Keep the red, everyone understands it', 'Write it in a note at the bottom', 'Add a column called paid, with yes or no'], 2, 'A column can be sorted, filtered and counted. Colour cannot easily be.'],
            ],
          },
          {
            title: 'Cleaning: missing, repeated and wrong', minutes: 12,
            body: `Cleaning means making the data trustworthy without inventing anything. Look for three problems, in this order.

## 1. Repeated rows

The same sale entered twice makes the business look richer than it is. Sort by date and customer, then look for identical rows. Two matching rows are not always a mistake: Ada may really have bought rice twice. A receipt number settles it.

## 2. Missing values

Never type 0 for a missing amount. Zero means "nothing was paid". Blank means "we do not know". Those are different facts, and a false zero pulls your average down.

## 3. Wrong or mixed values

"Ibadan", "ibadan" and "Ibadan " with a space at the end look the same to you. Depending on the tool, they can be counted as different places. In a spreadsheet, TRIM removes the extra spaces:

\`\`\`
=PROPER(TRIM(B2))
\`\`\`

Then check the extremes. Sort the amounts from highest to lowest. A bag of rice at ₦5,500,000 is probably a typing mistake, but ask before you change it.

> Write down every change you make and why. When a client asks "why is your total different from mine?", that list is your answer.`,
            quiz: [
              ['An amount is missing for one sale. What should you put in the cell?', ['0', 'The average of the other sales', 'Leave it blank and note it'], 2, 'Zero or an average would be an invented fact. Leave it blank, write it down, and ask the owner.'],
              ['Why might "Lagos" and "Lagos " give two lines in your summary?', ['The second has a space at the end', 'The spreadsheet is broken', 'Lagos has two states'], 0, 'The extra space can make it a different piece of text. TRIM removes it.'],
              ['Two rows show the same customer, date and amount. What now?', ['Delete one', 'Check a receipt number or ask before deleting', 'Keep both and say nothing'], 1, 'It may be a double entry or two real purchases. Check before you change the total.'],
            ],
          },
        ],
      },
      { title: 'Spreadsheets, summaries and pivot tables', lessons: [{ video: 'Vl0H-qTclOg', title: 'Excel from the beginning' }] },
      { title: 'SQL: selecting, filtering and sorting', lessons: [{ video: 'HXV3zeQKqGY', title: 'SQL and databases for beginners' }] },
      { title: 'SQL: going further with PostgreSQL', lessons: [{ video: 'qw--VYLpxG4', title: 'PostgreSQL step by step' }] },
      { title: 'Python basics for data', lessons: [{ video: 'rfscVS0vtbw', title: 'Python for complete beginners' }] },
      { title: 'Analysing real data with Python', lessons: [{ video: 'r-uOLxNrNk8', title: 'NumPy, pandas and charts' }] },
      { title: 'Dashboards and telling the story', lessons: [{ video: 'AGrl-H87pRU', title: 'A Power BI dashboard in an hour' }, { video: 'TPMlZxRRaBQ', title: 'Telling the story with Tableau' }] },
    ],
  },
  {
    code: 'FE101', kind: 'tech', category: 'Web and software', title: 'Frontend Development', free: false, open: true, companions: ['MK101', 'SL101'],
    summary: 'Build fast, clear web pages that work well on a phone, from plain HTML to a small interactive site.',
    outcomes: ['Build pages with HTML and CSS', 'Make any page work on a small phone', 'Add behaviour with JavaScript', 'Deliver a site to a real client'],
    modules: [
      {
        title: 'How the web works; your first page',
        lessons: [
          {
            title: 'What happens when you open a website', minutes: 8,
            body: `You type an address and a page appears. Four things happen in between.

1. **Look up.** Your browser asks where that address lives. A system called DNS answers with a number, a bit like finding a name in your phone contacts.
2. **Ask.** The browser sends a request to that computer, called a server.
3. **Receive.** The server replies with files.
4. **Draw.** The browser reads the files and paints the page.

## Three files, three jobs

- **HTML** says what is on the page: a heading, a paragraph, a button.
- **CSS** says how it looks: colour, size, spacing.
- **JavaScript** says what it does: open a menu, check a form.

"Frontend" means the part that runs in the visitor's browser. That matters in Nigeria, because each visitor downloads your files with their own data. A heavy page costs them money.

> On a laptop, open any website, right-click on a heading and choose Inspect. You are looking at the real HTML. You can read the HTML of any page this way.`,
            quiz: [
              ['Which file decides that a button is green?', ['HTML', 'CSS', 'JavaScript'], 1, 'CSS controls how things look. HTML says the button exists, and JavaScript says what it does.'],
              ['Why should a page be small in size?', ['Browsers refuse large pages', 'Small pages are easier to code', 'Visitors pay for the data and wait for the download'], 2, 'The page runs on the visitor\'s phone, with their data. Lighter pages open faster and cost them less.'],
            ],
          },
          {
            title: 'Your first HTML page', minutes: 12,
            body: `HTML is text with labels around it. Each label is called a tag. Most tags come in pairs: one opens, one closes.

\`\`\`
<h1>Mama Tope's Kitchen</h1>
<p>Fresh lunch in Dugbe, Monday to Saturday.</p>
\`\`\`

The browser shows a large heading, then a paragraph.

## A complete page

\`\`\`
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Mama Tope's Kitchen</title>
  </head>
  <body>
    <h1>Mama Tope's Kitchen</h1>
    <p>Fresh lunch in Dugbe, Monday to Saturday.</p>
  </body>
</html>
\`\`\`

- **head** holds information about the page. The title appears on the browser tab.
- **body** holds everything visitors see.
- The **viewport** line tells phones to use their real width. Leave it out and your page usually looks tiny on a phone.

## Try it

Type the page above into a file called index.html, save it, and open it in your browser. Type it, do not paste it. Your fingers learn the pattern.`,
            quiz: [
              ['Where do you put the text that visitors read on the page?', ['In the body', 'In the head', 'In the title'], 0, 'The body holds what people see. The title only names the browser tab.'],
              ['Your page looks tiny on a phone. What is most likely missing?', ['The h1 tag', 'The viewport line in the head', 'A larger font in the title'], 1, 'Without the viewport line, phones often pretend to be a wide computer screen and shrink everything.'],
            ],
          },
          {
            title: 'Headings, links, lists and pictures', minutes: 12,
            body: `A few more tags cover most small business pages.

## Headings show the order of ideas

Use one h1 for the page, h2 for each section, and h3 inside a section. Choose them by meaning, not by size. People who use a screen reader jump between headings to find their way.

## Links and lists

\`\`\`
<h2>Today's menu</h2>
<ul>
  <li>Jollof rice</li>
  <li>Ofada and ayamase</li>
</ul>
<a href="tel:+2340000000000">Call to order</a>
\`\`\`

A link that starts with tel: opens the phone app. For a food business, that may be the most useful line on the page. Write links that say what happens: "Call to order", not "Click here".

## Pictures need words

\`\`\`
<img src="jollof.jpg" alt="Plate of jollof rice with fried plantain" width="800" height="600">
\`\`\`

The **alt** text is read aloud to blind visitors, and it shows if the picture fails to load on a weak network. The width and height stop the page from jumping while the picture loads.`,
            quiz: [
              ['Which link text is best?', ['Click here', 'See our price list', 'Link'], 1, 'It tells everyone where the link goes, including people who hear links read out one after another.'],
              ['What is alt text for?', ['Making the picture load faster', 'Adding a caption under every picture', 'Describing the picture when it cannot be seen'], 2, 'It is for blind visitors and for pictures that fail to load.'],
              ['You want smaller text for a section heading. What should you do?', ['Use h2 and change its size with CSS', 'Use h5 because it is smaller', 'Use a bold paragraph'], 0, 'Pick the heading by meaning, then style it with CSS.'],
            ],
          },
        ],
      },
      { title: 'CSS: colour, space and layout', lessons: [{ video: 'OXGznpKZ_sA', title: 'CSS from zero' }] },
      { title: 'JavaScript: the basics', lessons: [{ video: 'PkZNo7MFNFg', title: 'JavaScript for beginners' }] },
      { title: 'JavaScript: changing the page', lessons: [{ video: 'jS4aFq5-91M', title: 'JavaScript with real projects' }] },
      { title: 'Getting data from elsewhere', lessons: [{ video: '2JYT5f2isg4', title: 'Fetching data and REST APIs' }] },
      { title: 'Saving your work with Git', lessons: [{ video: 'RGOj5yH7evk', title: 'Git and GitHub for beginners' }] },
      { title: 'Build a full front end', lessons: [{ video: 'zJSY8tbf_ys', title: 'Frontend bootcamp: HTML, CSS and JavaScript together' }] },
    ],
  },
  {
    code: 'MK101', kind: 'business', category: 'Marketing', title: 'Marketing Yourself and Your Work', free: true, open: true,
    summary: 'Choose who you help, build a profile people trust, and show your work where clients are already looking.',
    outcomes: ['Say who you help in one sentence', 'Build a profile people trust', 'Publish your first portfolio piece'],
    modules: [
      {
        title: 'Choose who you want to help',
        lessons: [
          {
            title: 'Why good work is not enough', minutes: 7,
            body: `Two people finish the same course with the same skill. One gets paid work within weeks. The other posts "I am open to opportunities" and hears nothing. The difference is usually not talent. It is whether the right person knows exactly what they can do.

## Marketing is being understood

Marketing is not shouting, and it is not pretending. It is helping a person with a problem see that you can solve it.

People who might hire you are asking three silent questions:

1. **Do you understand my problem?**
2. **Can you solve it?**
3. **Can I trust you with my money?**

Everything in this course answers one of those three.

## Skills do not sell. Results do.

- Skill: "I know Excel and SQL."
- Result: "I show shop owners which products are losing them money."

The second one lets the listener think of somebody who needs it. That is how referrals start.

> This week, ask three people who know you: "If a friend asked what I do, what would you say?" If their answers are different, your message is not clear yet.`,
            quiz: [
              ['Which sentence is more likely to bring you work?', ['I am proficient in HTML, CSS and JavaScript', 'I build order pages that let food sellers take orders on WhatsApp', 'I am passionate about technology'], 1, 'It names a person and a result, so a listener can picture who needs it.'],
              ['What is a possible client really asking when they look at your profile?', ['Do you understand my problem, and can I trust you?', 'How many courses have you taken?', 'What software do you own?'], 0, 'Courses and tools only matter if they help answer that question.'],
            ],
          },
          {
            title: 'Pick one kind of person to help first', minutes: 9,
            body: `"I can help anyone" sounds generous. To a client it sounds like "I have not done this before". Choose one group to start with. You can widen later.

## Score your options

Write down three groups you could help, such as food sellers, private schools or churches. Give each one 0 to 2 points for each question:

- **Reach:** Can I speak to five of them this week?
- **Pain:** Do they have a problem that costs them money or time?
- **Money:** Do they already pay for things like this?
- **Interest:** Would I enjoy learning about their work?

Start with the highest score. Reach matters more than people expect. A perfect client you cannot contact is not a client.

## Example

Bisi is learning data analytics. Her aunt runs a pharmacy and knows four other pharmacy owners. They lose money when drugs expire on the shelf.

- Reach 2, pain 2, money 1, interest 1. **Total: 6 out of 8.**

Bisi does not need to know everything about pharmacies. She needs five conversations.

> Choosing a group is not a promise for life. Give it a few weeks of real conversations, then decide again with what you have learned.`,
            quiz: [
              ['You score two groups equally. Which should you try first?', ['The one that sounds more impressive', 'The larger one', 'The one you can speak to this week'], 2, 'Real conversations teach you quickly. A group you cannot reach teaches you nothing.'],
              ['Why does "I can help anyone" put clients off?', ['It gives them no sign that you understand their problem', 'It sounds too expensive', 'It is too short'], 0, 'People look for someone who knows their situation.'],
            ],
          },
          {
            title: 'Write your one-sentence offer', minutes: 9,
            body: `You now need one sentence that you can say at a wedding, in a WhatsApp bio and at Beyond Code.

## The pattern

**I help [who] to [result they want] by [what you do].**

- "I help pharmacy owners stop losing money on expired drugs by tracking their stock in a simple weekly report."
- "I help food sellers take orders without missed messages by building them a one-page order site."

## Test it three ways

1. **The repeat test.** Say it once to a friend. Ask them to say it back an hour later. Whatever they forget is not clear.
2. **The "so what?" test.** After the result, ask "so what?" If there is a better answer behind it, use that one.
3. **The honest test.** Can you do this today, even in a small way? If not, shrink the promise until you can.

## Words to remove

Cut "passionate", "innovative", "solutions" and "leverage". They could describe anybody, so they describe nobody.

## Your real-life task

Send your sentence to one person in the group you chose. Ask: "Is this a problem you actually have?" Write down their exact words. You will use them in week 2.`,
            quiz: [
              ['Which offer follows the pattern best?', ['I offer innovative digital solutions', 'I am a frontend developer with 2 certificates', 'I help tutors fill their classes by building a page where parents can book'], 2, 'It says who, what result, and how.'],
              ['A friend repeats your offer but forgets one part. What does that tell you?', ['Your friend was not listening', 'That part is not clear enough yet', 'The sentence is too honest'], 1, 'If people cannot repeat it, they cannot refer you. Make that part simpler.'],
            ],
          },
        ],
      },
      { title: 'Build a profile people trust', lessons: [{ video: 'HxDqyK3fNUs', title: 'Personal branding for engineers and designers' }] },
      { title: 'Show your work online', lessons: [{ video: '2LakfKwMdHA', title: 'Being findable: personal branding for developers' }] },
      { title: 'Tell the story behind your work', lessons: [{ video: 'u4ZoJKF_VuA', title: 'Start with why' }, { video: 'xBIVlM435Zg', title: 'How ideas spread' }] },
    ],
  },
  {
    code: 'SL101', kind: 'business', category: 'Sales', title: 'Sales: Finding and Winning Clients', free: true, open: true,
    summary: 'Find your first client, start the conversation and follow up, without pressure or pretending.',
    outcomes: ['Make a list of real possible clients', 'Write a first message that gets replies', 'Run a first call and follow up'],
    modules: [
      {
        title: 'Where to find your first client',
        lessons: [
          {
            title: 'Start with people who already trust you', minutes: 8,
            body: `Your first client is rarely a stranger. Trust takes time to build, and some people have already done that building with you.

## Three circles

1. **People who know you.** Family, old classmates, your church or mosque, former colleagues.
2. **People they know.** This is often where the paid work is.
3. **Strangers who have the problem.** Reach these later, when you have one or two examples to show.

## Ask for an introduction, not a job

"Do you have any work for me?" puts a friend in a difficult position. This is easier to answer:

> "I now help small shops find out which products lose money. Do you know one shop owner I could ask a few questions? I am not selling anything yet."

It is specific, it is small, and it is honest. Most people can think of one name.

## Make a list of 20

Write 20 names from circles 1 and 2. Beside each, write who they might know. Do not judge the list while you write it. The useful name is often number 17.`,
            quiz: [
              ['What is the best first request to a friend?', ['Please hire me', 'Share my flyer with everyone', 'Do you know one shop owner I could ask a few questions?'], 2, 'It is small, clear and easy to say yes to.'],
              ['Why contact strangers last?', ['They have no money', 'It is easier once you have an example to show them', 'It is rude to contact strangers'], 1, 'With strangers you start with no trust. One finished example helps to fill that gap.'],
            ],
          },
          {
            title: 'Spot a real problem', minutes: 9,
            body: `People do not pay for a service. They pay to stop a problem. Learn to notice problems before you offer anything.

## Signs of a paying problem

- They **already spend money or time** on it. "My nephew sits every Sunday to copy orders from WhatsApp."
- It **happens often**. Every week is better than once a year.
- They can tell you **what it costs**. "I lost two big orders last month."

"It would be nice to have a website" is a wish. Wishes are pleasant to talk about and hard to sell.

## Ask about the past, not the future

- Weak: "Would you use an app for this?" People say yes to be kind.
- Strong: "Tell me about the last time an order was missed. What happened next?"

The past is fact. The future is politeness.

## Listen more than you talk

In a first conversation, aim to speak for less than half the time. Write down their exact words. When you make your offer later, use those words and not technical ones.`,
            quiz: [
              ['Which statement shows a problem somebody may pay to fix?', ['I would love an app one day', 'Technology is the future', 'I paid someone twice this month to sort out my stock records'], 2, 'They are already spending money on it, and it happens often.'],
              ['Which question gives you the most honest answer?', ['What did you do the last time this happened?', 'Would you buy this?', 'Do you like my idea?'], 0, 'Past behaviour is fact. Questions about the future invite polite answers.'],
            ],
          },
          {
            title: 'Offer a small first job', minutes: 8,
            body: `A new client takes a risk on you. Make the first job small, so the risk is small for both of you.

## What a good first job looks like

- It finishes in **one to two weeks**.
- It solves **one problem**, not everything.
- Both of you can **see when it is done**.
- It has a **price**, even a modest one.

Example: "I will take your last three months of sales and give you a one-page report showing your ten weakest products. It takes one week."

## Should you work for free?

Sometimes, with limits. If you do:

1. Say what it would normally cost.
2. Agree in writing what is included and when it ends.
3. Ask for something in return: an honest review, permission to show the work, or two introductions.

Free work with no limit teaches people that your time has no price.

## Your real-life task

Choose one person from your list of 20. Have one conversation about a problem they had this month. Do not offer anything. Write down what it cost them, in naira or in hours.`,
            quiz: [
              ['Which is the best first job to offer?', ['A complete website, app and social media plan', 'A one-week report on their ten weakest products', 'Unlimited support for a month'], 1, 'It is small, solves one problem, and has a clear end.'],
              ['You agree to do a first job for free. What must you still do?', ['Agree what is included and when it ends', 'Keep working until they are happy', 'Avoid mentioning the price'], 0, 'Limits protect you, and stating the normal price shows the value.'],
            ],
          },
        ],
      },
      { title: 'The first message and the first call', lessons: [{ video: 'z1iF1c8w5Lg', title: 'How to talk to the people you serve' }, { video: '7Kh_fpxP1yY', title: 'Cold emails that get replies' }] },
      { title: 'Price and follow-up', lessons: [{ video: 'jwXlo9gy_k4', title: 'Pricing 101' }, { video: 'LIMvu9e4iDk', title: 'Charging for value, not hours' }] },
    ],
  },
  {
    code: 'AI101', kind: 'ai', category: 'AI and machine learning', title: 'Prompt Engineering', free: true, open: true,
    summary: 'Ask AI tools clearly, give them what they need, and check what they give back.',
    outcomes: ['Write a clear request', 'Give useful examples and context', 'Find and fix mistakes in an AI answer'],
    modules: [
      {
        title: 'Asking clearly',
        lessons: [
          {
            title: 'What an AI assistant is, and is not', minutes: 8,
            body: `Tools like Claude and ChatGPT are built on language models. A model has learned patterns from a very large amount of text. When you ask something, it builds an answer piece by piece, based on those patterns and on what you typed.

## What that means for you

- It is **very good with language**: drafting, explaining, summarising, changing the tone, turning notes into a plan.
- It can be **wrong and still sound sure**. Fluent is not the same as correct.
- It **does not know your situation** unless you tell it. It has never met your customers.
- It **may not know recent news** unless the tool can search the web.

## Think of a capable new colleague

Imagine someone bright who started this morning. They write well and have read widely, but they know nothing about your business. You would not say "do the report". You would explain who it is for, what matters, and show a past example. Do the same here.

> Do not paste in passwords, customer phone numbers, medical details or anything you were trusted to keep private. Check your workplace rules before using real client data.`,
            quiz: [
              ['An AI answer is well written and confident. What does that prove?', ['It is correct', 'Nothing about whether it is correct', 'It was copied from a website'], 1, 'Models can be wrong in perfect English. Check the facts that matter.'],
              ['What should you leave out of a prompt?', ['Who the message is for', 'An example you like', 'A customer\'s phone number and medical details'], 2, 'Audience and examples help. Private details about other people should stay out.'],
            ],
          },
          {
            title: 'The four parts of a good prompt', minutes: 10,
            body: `A prompt is simply what you type. Most weak answers come from a prompt that left something out. Check for four parts.

1. **Task:** what you want done.
2. **Context:** who it is for, and the facts it needs.
3. **Format:** how long, and in what shape.
4. **Limits:** what to avoid, or what to do if unsure.

## Before

\`\`\`
Write a message to my customers about new prices.
\`\`\`

## After

\`\`\`
Write a WhatsApp message to regular customers of my food
business in Ibadan. From Monday, a plate of jollof goes from
2,000 to 2,300 naira because ingredients cost more.
Portions stay the same. Keep it under 60 words, warm and
direct. Do not apologise more than once, and do not add any
offer that I have not mentioned.
\`\`\`

The second one takes a minute longer to write. It will usually save several rounds of "no, not like that".

You do not need magic words. Clear instructions do the work.`,
            quiz: [
              ['"Keep it under 60 words, as a WhatsApp message." Which part is this?', ['Format', 'Context', 'Limits on facts'], 0, 'It sets the length and shape of the answer.'],
              ['The AI added a discount you never offered. What was missing from the prompt?', ['A greeting', 'More capital letters', 'A limit, such as "do not add any offer that I have not mentioned"'], 2, 'Say what it must not invent, and still read the answer before you send it.'],
            ],
          },
          {
            title: 'Improve the answer, then check it', minutes: 10,
            body: `Your first answer is a draft. Good users do two more things: they steer it, and they check it.

## Steer with specific feedback

- Weak: "Make it better."
- Strong: "The second paragraph is too formal. Rewrite it as I would say it to a customer I know. Keep the price line exactly as it is."

Say what to change, how, and what to leave alone.

## Check before you use it

1. **Facts and numbers.** Check names, prices, dates and laws against a source you trust. If it gives a source, open it. Models sometimes invent them.
2. **Arithmetic.** Do important sums again with a calculator.
3. **Promises.** Does it commit you to something you did not say?
4. **Voice.** Would you say this? If not, change it.

## Who is responsible?

You are. If a wrong price goes to 200 customers, "the AI wrote it" will not help.

## Your task

Take a message you need to send this week. Write a prompt with all four parts, give one piece of specific feedback, and run the four checks before you send it.`,
            quiz: [
              ['Which feedback will help most?', ['Make it better', 'Shorten the first paragraph to one sentence and keep the price line', 'I do not like it'], 1, 'It says what to change and what to keep.'],
              ['The AI gives you a law and a link to support it. What should you do?', ['Open the link and confirm it says that', 'Trust it, because there is a link', 'Ask the AI if it is sure'], 0, 'Links can be wrong or invented. Asking the same tool again is not a check.'],
            ],
          },
        ],
      },
      { title: 'Prompting in depth', lessons: [{ video: '_ZvnD73m40o', title: 'Prompt engineering in depth' }] },
      { title: 'How language models work', lessons: [{ video: 'zjkBMFhNj_g', title: 'An introduction to large language models' }] },
    ],
  },
];
