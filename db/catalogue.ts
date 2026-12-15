/**
 * The demo catalogue: every course is built from free YouTube videos, each checked to exist,
 * to allow playing on other sites, and with its real length (see db/videos.json).
 * Tutors replace or add their own lessons later; nothing here is final.
 */
import { type DraftCourse, type VideoLesson, WRITTEN } from './content.ts';

export const CATEGORIES = [
  'Web and software', 'Mobile apps', 'Data', 'AI and machine learning', 'Design', 'Cloud and DevOps',
  'Cybersecurity and IT', 'Product and quality', 'Games and 3D', 'Hardware and Web3', 'Marketing', 'Sales',
] as const;

const v = (video: string, title: string): VideoLesson => ({ video, title });
type Week = [title: string, ...lessons: VideoLesson[]];

/** Which marketing and sales courses suit each kind of tech product. */
const SELL: Record<string, string[]> = {
  'Web and software': ['MK101', 'SL101'],
  'Mobile apps': ['MK106', 'SL101'],
  Data: ['MK101', 'SL101'],
  'AI and machine learning': ['MK106', 'SL103'],
  Design: ['MK101', 'SL102'],
  'Cloud and DevOps': ['MK101', 'SL103'],
  'Cybersecurity and IT': ['MK101', 'SL103'],
  'Product and quality': ['MK101', 'SL101'],
  'Games and 3D': ['MK106', 'MK108'],
  'Hardware and Web3': ['MK106', 'SL103'],
};

function tech(code: string, category: (typeof CATEGORIES)[number], title: string, summary: string, outcomes: string[], weeks: Week[]): DraftCourse {
  return {
    code, kind: 'tech', category, title, summary, outcomes, free: true, open: true, companions: SELL[category],
    modules: weeks.map(([t, ...lessons]) => ({ title: t, lessons })),
  };
}
function business(code: string, category: 'Marketing' | 'Sales' | 'AI and machine learning', title: string, summary: string, outcomes: string[], weeks: Week[]): DraftCourse {
  return {
    code, kind: category === 'AI and machine learning' ? 'ai' : 'business', category, title, summary, outcomes, free: true, open: true,
    modules: weeks.map(([t, ...lessons]) => ({ title: t, lessons })),
  };
}

const CATALOGUE: DraftCourse[] = [
  /* Web and software */
  tech('JS101', 'Web and software', 'JavaScript and TypeScript', 'The language of the web, from your first variable to typed, larger programs.',
    ['Write JavaScript with confidence', 'Build small projects', 'Add TypeScript to catch mistakes early'],
    [['JavaScript basics', v('PkZNo7MFNFg', 'JavaScript for beginners')], ['Real JavaScript projects', v('jS4aFq5-91M', 'JavaScript programming in practice')], ['TypeScript', v('30LWjhZzg50', 'TypeScript from the start')]]),
  tech('RE101', 'Web and software', 'React and Next.js', 'Build fast, modern interfaces with React, then ship full apps with Next.js.',
    ['Think in components', 'Manage data on the page', 'Build and deploy a Next.js app'],
    [['React foundations', v('bMknfKXIFA8', 'React for beginners')], ['Practice projects', v('x4rFhThSX04', 'React with practice projects')], ['Next.js', v('KjY94sAKLlw', 'Build and deploy a full-stack Next.js app')]]),
  tech('BE101', 'Web and software', 'Backend Development with Node.js', 'Servers, APIs and databases: the part of an app users never see but always rely on.',
    ['Build an API with Node and Express', 'Store data in PostgreSQL', 'Connect to other services'],
    [['Node.js and Express', v('Oe421EPjeBE', 'Node.js and Express')], ['Working with APIs', v('GZvSYJDk-us', 'APIs for beginners')], ['Databases', v('qw--VYLpxG4', 'PostgreSQL step by step')]]),
  tech('FS101', 'Web and software', 'Full-Stack Web Development', 'Put the front and back end together and ship a complete product.',
    ['Build with MongoDB, Express, React and Node', 'Ship a full-stack app', 'Deploy it for real users'],
    [['The MERN stack', v('7CqJlxBYj-M', 'The MERN stack from start to finish')], ['A full Next.js product', v('wm5gMKuwSYk', 'Build and deploy a full-stack app')]]),
  tech('PY101', 'Web and software', 'Python Programming', 'A friendly first language that is used everywhere, from scripts to AI.',
    ['Write and run Python programs', 'Use lists, loops and functions', 'Solve real problems with code'],
    [['Python basics', v('rfscVS0vtbw', 'Python for complete beginners')], ['Python in practice', v('eWRfhZUzrAc', 'Python with exercises')]]),
  tech('PW101', 'Web and software', 'Python Web Apps with Django and Flask', 'Use Python to build websites and APIs that businesses can run on.',
    ['Build a site with Django', 'Build a small API with Flask', 'Know which to choose'],
    [['Django', v('F5mRW0jo-U4', 'Django web framework')], ['Flask', v('Z1RJmh_OqeA', 'Flask for Python')]]),
  tech('PH101', 'Web and software', 'PHP and Laravel', 'Still behind a large share of the web, and in steady demand from small businesses.',
    ['Write PHP', 'Build with Laravel', 'Maintain existing PHP sites'],
    [['PHP', v('OK_JCtrrv-c', 'PHP programming')], ['Laravel', v('ImtZ5yENzgE', 'Laravel framework')]]),
  tech('JV101', 'Web and software', 'Java Programming', 'A strong, widely used language for banks, large companies and Android.',
    ['Write object-oriented code', 'Understand types and classes', 'Read real Java projects'], [['Java from the start', v('grEKMHGYyns', 'Java for beginners')]]),
  tech('CN101', 'Web and software', 'C# and .NET', 'Microsoft\'s main language, used for business software, games and the web.',
    ['Write C# programs', 'Understand classes and methods', 'Get ready for .NET and Unity'], [['C# from the start', v('GhQdlIFylQ8', 'C# for beginners')]]),
  tech('CC101', 'Web and software', 'C and C++', 'Learn how computers really work, with the languages under most other software.',
    ['Understand memory and pointers', 'Write C and C++', 'Read low-level code'],
    [['C', v('KJgsSFOSQv0', 'C programming')], ['C++', v('vLnPwxZdW4Y', 'C++ for beginners')]]),
  tech('GO101', 'Web and software', 'Go Programming', 'A simple, fast language for servers and cloud tools.',
    ['Write Go programs', 'Build small services', 'Use Go\'s tools'], [['Go with projects', v('un6ZyFkqFKo', 'Go with bonus projects')]]),
  tech('RS101', 'Web and software', 'Rust Programming', 'Safe, very fast software, loved by developers who need both.',
    ['Understand ownership', 'Write safe Rust', 'Read Rust projects'], [['Rust from the start', v('BpPEoZW5IiY', 'The complete Rust course')]]),
  tech('AL101', 'Web and software', 'Algorithms and System Design', 'The thinking behind efficient code and large systems, and the interviews that test it.',
    ['Choose the right data structure', 'Reason about speed', 'Sketch a large system'],
    [['Algorithms and data structures', v('8hly31xKli0', 'Algorithms and data structures')], ['System design', v('F2FmTdLtb_4', 'System design concepts')]]),
  tech('NC101', 'Web and software', 'No-Code Websites: WordPress and Webflow', 'Build professional sites for clients without writing code.',
    ['Set up a WordPress site', 'Design in Webflow', 'Hand a site over to a client'],
    [['WordPress', v('8hfDTnBPMHc', 'WordPress step by step')], ['Webflow', v('dSykLAkmZ84', 'Webflow no-code web design')]]),

  /* Mobile apps */
  tech('FL101', 'Mobile apps', 'Flutter App Development', 'One codebase for Android and iPhone apps.',
    ['Build screens with Flutter', 'Handle data and state', 'Ship to both app stores'],
    [['Flutter basics', v('pTJJsmejUOQ', 'Flutter for beginners')], ['A complete app', v('VPvVD8t02U8', 'The long Flutter course')]]),
  tech('RN101', 'Mobile apps', 'React Native', 'Use your JavaScript skills to build real mobile apps.',
    ['Build mobile screens', 'Use phone features', 'Publish an app'], [['React Native', v('obH0Po_RdWk', 'React Native for Android and iOS')]]),
  tech('AN101', 'Mobile apps', 'Android Development with Kotlin', 'Build native apps for the phones most Nigerians use.',
    ['Write Kotlin', 'Build Android screens', 'Publish to Google Play'],
    [['Kotlin', v('EExSSotojVI', 'Kotlin programming')], ['Android apps', v('fis26HvvDII', 'Android development')]]),
  tech('IO101', 'Mobile apps', 'iOS Development with Swift', 'Build apps for iPhone and iPad.',
    ['Write Swift', 'Understand Apple\'s tools', 'Plan an iPhone app'], [['Swift', v('comQ1-x2a1Q', 'Swift for beginners')]]),

  /* Data */
  tech('SQ101', 'Data', 'SQL and Databases', 'Ask any database a question and get a reliable answer.',
    ['Write SELECT queries', 'Join tables', 'Design a simple database'],
    [['SQL basics', v('HXV3zeQKqGY', 'SQL and databases')], ['PostgreSQL', v('qw--VYLpxG4', 'PostgreSQL step by step')]]),
  tech('BI101', 'Data', 'Excel, Power BI and Tableau', 'The tools most offices already use, and the dashboards managers ask for.',
    ['Work fast in Excel', 'Build a Power BI report', 'Present data in Tableau'],
    [['Excel', v('Vl0H-qTclOg', 'Excel from the beginning')], ['Power BI', v('AGrl-H87pRU', 'A Power BI dashboard in an hour'), v('3u7MQz1EyPY', 'Power BI in depth')], ['Tableau', v('TPMlZxRRaBQ', 'Tableau crash course')]]),
  tech('DS101', 'Data', 'Data Science', 'Statistics, Python and the habits of a careful data scientist.',
    ['Understand the core statistics', 'Clean and explore data', 'Build simple models'],
    [['What data science is', v('ua-CiDNNj30', 'Data science for beginners')], ['Statistics', v('xxpc-HPKN28', 'Statistics: a university course')], ['Python for analysis', v('GPVsHOlRBBI', 'NumPy, pandas and data visualisation')]]),
  tech('RP101', 'Data', 'R for Statistics', 'The language many researchers and statisticians use every day.',
    ['Write R code', 'Summarise data', 'Make charts in R'], [['R basics', v('_V8eKsto3Ug', 'R programming')]]),
  tech('DE101', 'Data', 'Data Engineering', 'Build the pipelines that move and prepare data for everyone else.',
    ['Understand the data lifecycle', 'Use databases and Docker', 'Build a simple pipeline'],
    [['Foundations', v('5LhU9hc0Rpw', 'Data engineering foundations')], ['Hands-on', v('PHsC_t0j1dU', 'Data engineering for beginners')]]),

  /* AI and machine learning */
  tech('ML101', 'AI and machine learning', 'Machine Learning', 'Teach computers to find patterns and make predictions.',
    ['Understand how models learn', 'Train and test a model', 'Know the limits'],
    [['Machine learning for everybody', v('i_LwzRVP7bg', 'Machine learning for everybody')], ['Going deeper', v('NWONeJKn6kc', 'Machine learning course')]]),
  tech('DL101', 'AI and machine learning', 'Deep Learning and Neural Networks', 'The ideas behind modern AI, with TensorFlow and PyTorch.',
    ['Explain a neural network', 'Train one in code', 'Choose between TensorFlow and PyTorch'],
    [['What a neural network is', v('aircAruvnKk', 'But what is a neural network?')], ['TensorFlow', v('tPYj3fFJGjk', 'TensorFlow 2.0')], ['PyTorch', v('V_xro1bcAuA', 'PyTorch for deep learning')]]),
  tech('LL101', 'AI and machine learning', 'Building Apps with Large Language Models', 'Use models like Claude and GPT inside your own products.',
    ['Explain how LLMs work', 'Build retrieval (RAG)', 'Ship a small AI feature'],
    [['How LLMs work', v('zjkBMFhNj_g', 'An introduction to large language models')], ['Retrieval (RAG)', v('sVcwVQRHIc8', 'RAG from scratch')], ['LLM apps in JavaScript', v('HSZ_uaif57o', 'LangChain.js')], ['Generative AI in depth', v('mEsleV16qdo', 'Generative AI full course')]]),
  tech('AU101', 'AI and machine learning', 'AI Automation with n8n', 'Connect apps and AI to remove repetitive work for businesses.',
    ['Build automated workflows', 'Add AI steps safely', 'Sell automations to clients'],
    [['n8n basics', v('GIZzRGYpCbM', 'n8n for beginners')], ['Agents and automations', v('2GZ2SNXWK-c', 'Build and sell AI automations')]]),
  tech('CV101', 'AI and machine learning', 'Computer Vision with OpenCV', 'Teach software to see: images, faces and video.',
    ['Work with images in Python', 'Detect shapes and faces', 'Build a small vision project'], [['OpenCV', v('oXlwWbU8l2o', 'OpenCV with Python')]]),
  business('AI102', 'AI and machine learning', 'Working Well with Claude and Other AI Tools', 'Use AI assistants for real work: writing, research, files and projects.',
    ['Choose the right tool for a job', 'Work with your own files', 'Build a repeatable routine'],
    [['Getting started with Claude', v('9oJySubZRSA', 'A beginner\'s guide to Claude')], ['Becoming a confident user', v('eHS0WIWNtu0', 'Claude in one hour')], ['Every feature, explained', v('H6LchswC74Y', 'Claude 101 walkthrough')]]),

  /* Design */
  tech('UX101', 'Design', 'UI/UX Design', 'Design screens people understand the first time, from research to prototype.',
    ['Run simple user research', 'Wireframe and prototype', 'Design in Figma'],
    [['From wireframe to design', v('c9Wg6Cb_YlU', 'Wireframe, mockup and design in Figma')], ['Design fundamentals', v('cKZEgtQUxlU', 'Design 101 crash course')], ['User research', v('dFlACTzeq0w', 'UX research process and methods')]]),
  tech('PD101', 'Design', 'Product Design', 'Design whole products, not just screens, and explain your choices to a client.',
    ['Learn Figma deeply', 'Design a complete website', 'Learn from real users'],
    [['Figma in depth', v('jwCmIBJ8Jtc', 'Figma for UI design')], ['A complete website', v('HZuk6Wkx_Eg', 'A website from start to finish in Figma')], ['Talking to users', v('z1iF1c8w5Lg', 'How to talk to users')]]),
  tech('GD101', 'Design', 'Graphic and Brand Design', 'Logos, layouts and brand identities that businesses pay for.',
    ['Use Photoshop', 'Design a logo', 'Build a simple brand identity'],
    [['Design basics', v('4Lw8eB_9tCs', 'Graphic design fundamentals')], ['Photoshop', v('IyR_uYsRdPs', 'Photoshop for beginners')], ['Logo design', v('l9_BM1opTj8', 'Logo design in one hour')]]),
  tech('MO101', 'Design', 'Motion Design', 'Bring brands and products to life with animation.',
    ['Use After Effects', 'Animate type and shapes', 'Make a short brand animation'],
    [['After Effects', v('lHlyBUn9OAs', 'After Effects for beginners')], ['Motion design', v('f6Zt4UK21Vg', 'Motion design in two hours')]]),

  /* Cloud and DevOps */
  tech('AW101', 'Cloud and DevOps', 'AWS Cloud Practitioner', 'The basics of Amazon\'s cloud, and a respected first certificate.',
    ['Explain cloud computing', 'Know the main AWS services', 'Prepare for the CLF-C02 exam'], [['AWS', v('NhDYbskXRgc', 'AWS Cloud Practitioner (CLF-C02)')]]),
  tech('AZ101', 'Cloud and DevOps', 'Microsoft Azure Fundamentals', 'Microsoft\'s cloud, used by many banks and large companies.',
    ['Know the main Azure services', 'Understand pricing and support', 'Prepare for AZ-900'], [['Azure', v('NKEFWyqJ5XA', 'Azure Fundamentals (AZ-900)')]]),
  tech('GC101', 'Cloud and DevOps', 'Google Cloud', 'Build and run services on Google\'s cloud.',
    ['Set up Google Cloud projects', 'Run apps and databases', 'Prepare for Associate Cloud Engineer'], [['Google Cloud', v('jpno8FSqpc8', 'Associate Cloud Engineer')]]),
  tech('DV101', 'Cloud and DevOps', 'DevOps: Docker, Kubernetes and Terraform', 'Ship software reliably and automatically.',
    ['Package apps with Docker', 'Run them with Kubernetes', 'Describe servers as code'],
    [['What DevOps is', v('j5Zsa_eOXeY', 'DevOps engineering for beginners')], ['Docker', v('fqMOX6JJhGo', 'Docker for beginners')], ['Kubernetes', v('d6WC5n9G_sM', 'Kubernetes for beginners')], ['Terraform', v('SLB_c_ayRMo', 'Terraform on AWS')]]),
  tech('LX101', 'Cloud and DevOps', 'Linux and the Command Line', 'The system most servers run, and the skill every engineer leans on.',
    ['Move around Linux', 'Manage files and users', 'Write Bash scripts'],
    [['Linux', v('sWbUDq4S6Y8', 'Introduction to Linux')], ['Bash scripting', v('tK9Oc6AEnR4', 'Bash scripting')]]),

  /* Cybersecurity and IT */
  tech('CY101', 'Cybersecurity and IT', 'Cybersecurity Foundations', 'Protect people and businesses from the attacks that hit them most.',
    ['Spot phishing and common attacks', 'Understand defence basics', 'Plan a career in security'],
    [['Phishing', v('Y7zNlEMDmI4', 'What phishing is')], ['Security foundations', v('hXSFdwIOfnE', 'Cyber security full course')]]),
  tech('EH101', 'Cybersecurity and IT', 'Ethical Hacking', 'Find weaknesses before criminals do, with permission and care.',
    ['Run a network test', 'Test web apps', 'Write a clear report'],
    [['Network penetration testing', v('3Kq1MIfTWCE', 'Network penetration testing')], ['Web app testing', v('2_lswM1S264', 'Web app penetration testing')]]),
  tech('NT101', 'Cybersecurity and IT', 'Computer Networking', 'How data moves between devices, and how to fix it when it does not.',
    ['Explain the OSI model', 'Set up and troubleshoot networks', 'Prepare for Network+'],
    [['Networking basics', v('IPvYjXCsTg8', 'Networking with real-life examples')], ['Network engineering', v('qiQR5rTSshw', 'Network engineering (Network+)')]]),
  tech('IT101', 'Cybersecurity and IT', 'IT Support (CompTIA A+)', 'A common first job in tech: keeping people\'s computers working.',
    ['Fix common hardware problems', 'Support Windows users', 'Prepare for CompTIA A+'],
    [['Core 1', v('OMk0RZA5mE8', 'CompTIA A+ Core 1')], ['The full course', v('1CZXXNKAY5o', 'CompTIA A+ in full')]]),

  /* Product and quality */
  tech('PM101', 'Product and quality', 'Product Management', 'Decide what to build, for whom, and why.',
    ['Talk to users well', 'Plan a first version (MVP)', 'Prioritise and write requirements'],
    [['What a product manager does', v('5nAeyqNuZYU', 'Product management 101')], ['Building product', v('C27RVio2rOs', 'Building product')], ['Planning an MVP', v('1hHMwLxN6EM', 'How to plan an MVP')]]),
  tech('QA101', 'Product and quality', 'Software Testing and QA', 'Find problems before customers do, by hand and with automation.',
    ['Write test cases', 'Test manually with care', 'Automate tests with Selenium'],
    [['Testing basics', v('IPkjfT-mb1U', 'Software testing for beginners')], ['Manual testing', v('72nT2AjlS6s', 'Manual testing, beginner to advanced')], ['Automation', v('aIfP8rOx66E', 'Selenium with Java')]]),
  tech('AG101', 'Product and quality', 'Agile and Scrum', 'How most tech teams plan and deliver work.',
    ['Run a sprint', 'Write a good backlog', 'Prepare for Scrum certificates'], [['Scrum', v('Sn4rutB4YMU', 'The Scrum guide, complete')]]),
  tech('TW101', 'Product and quality', 'Technical Writing', 'Write the documentation that makes products usable.',
    ['Write clear API docs', 'Structure documentation', 'Publish docs online'], [['API documentation', v('0CSyIBHQy9g', 'API documentation best practices')]]),

  /* Games and 3D */
  tech('GM101', 'Games and 3D', 'Game Development with Unity', 'Make 2D and 3D games with the most widely used game engine.',
    ['Build a first game', 'Script with C#', 'Publish a playable build'],
    [['Your first Unity game', v('XtQMytORBmM', 'Unity for complete beginners')], ['Going further', v('gB1F9G0JXOo', 'Learn Unity')]]),
  tech('UE101', 'Games and 3D', 'Unreal Engine 5', 'High-quality 3D worlds for games, film and architecture.',
    ['Find your way around Unreal', 'Build a 3D scene', 'Use Blueprints'], [['Unreal Engine 5', v('6UlU_FsicK8', 'Unreal Engine 5 for beginners')]]),
  tech('GT101', 'Games and 3D', 'Game Development with Godot', 'A free, open-source engine, light enough for any laptop.',
    ['Build a 2D game', 'Script in GDScript', 'Export a game'], [['Godot', v('S8lMTwSRoRg', 'Godot crash course')]]),
  tech('BL101', 'Games and 3D', '3D Modelling with Blender', 'Free, professional 3D software for models, animation and product shots.',
    ['Move around Blender', 'Model and light an object', 'Render an image'], [['Blender', v('nIoXOplUvAw', 'Blender beginner tutorial')]]),

  /* Hardware and Web3 */
  tech('AR101', 'Hardware and Web3', 'Arduino and the Internet of Things', 'Program small devices that sense and control the real world.',
    ['Wire simple circuits', 'Program an Arduino', 'Build a small IoT project'], [['Arduino', v('zJ-LqeX_fLU', 'Arduino for beginners')]]),
  tech('BC101', 'Hardware and Web3', 'Blockchain and Smart Contracts', 'Understand blockchains and write smart contracts in Solidity.',
    ['Explain how blockchains work', 'Write Solidity', 'Know the risks'],
    [['Solidity', v('umepbfKp5rI', 'Solidity and smart contracts')], ['Full-stack Web3', v('gyMwXuJrbJQ', 'Blockchain and full-stack Web3')]]),

  /* Marketing */
  business('MK102', 'Marketing', 'Digital Marketing', 'The channels, tools and plans behind marketing online.',
    ['Know the main channels', 'Plan a simple campaign', 'Measure what works'],
    [['What digital marketing is', v('bixR-KIJKYM', 'Digital marketing in five minutes')], ['The full picture', v('nU-IIXBWlS4', 'Digital marketing course')]]),
  business('MK103', 'Marketing', 'Perception Marketing', 'People buy what they believe a product is. Learn how that belief is formed, and shaped.',
    ['Explain how people perceive products', 'Use framing honestly', 'Make an idea easy to remember'],
    [['How perception works', v('wZyAP7f9eC0', 'Understanding the perceptual process'), v('6zrmTOx9FLo', 'Perception in consumer behaviour')], ['Perspective and value', v('iueVZJVEmEs', 'Perspective is everything'), v('audakxABYUc', 'Life lessons from an ad man')], ['Ideas that spread', v('xBIVlM435Zg', 'How to get your ideas to spread'), v('u4ZoJKF_VuA', 'Start with why')]]),
  business('MK104', 'Marketing', 'SEO: Getting Found on Google', 'Help the right people find a website without paying for every visit.',
    ['Find the words people search', 'Improve a page', 'Earn links'], [['SEO', v('xsVTqzratPs', 'Complete SEO course')], ['Blogging that grows a business', v('chhuYT6jVPQ', 'Complete blogging course')]]),
  business('MK105', 'Marketing', 'Content Marketing and Copywriting', 'Words and content that make people trust you and act.',
    ['Plan useful content', 'Write clear sales copy', 'Promote what you publish'],
    [['Content marketing', v('0R_3iarc8IA', 'Content marketing for beginners')], ['Copywriting', v('Pum2gV7N_9A', 'Practical copywriting')]]),
  business('MK106', 'Marketing', 'Positioning and Launching Tech Products', 'Make it obvious why your product is the right choice, then launch it well.',
    ['Position a product against alternatives', 'Write a go-to-market plan', 'Launch, and launch again'],
    [['Positioning', v('3jRoYh8xL_U', 'How to position your product'), v('t9SAMgjcF4k', 'Product positioning: full talk')], ['Go-to-market plan', v('GVcavk0lgmI', 'A 7-step go-to-market plan')], ['Launching', v('3xU050kMbHM', 'How to launch (again and again)')]]),
  business('MK107', 'Marketing', 'Email Marketing', 'The channel you own: build a list and send emails people want.',
    ['Build an email list', 'Write emails people open', 'Automate simple sequences'],
    [['Email marketing basics', v('5htEg5ZVPRs', 'Email marketing for beginners')], ['Using a CRM', v('JKrlUNFrhhg', 'Email marketing with HubSpot')]]),
  business('MK108', 'Marketing', 'Social Media and Paid Ads', 'Reach people on Facebook and Instagram, and spend wisely.',
    ['Set up a Meta ads campaign', 'Target the right people', 'Read the results'],
    [['Meta ads basics', v('AUkSSyuoTio', 'How to run Meta ads')], ['A full campaign', v('d2gE3d-I27c', 'Facebook ads for beginners')]]),
  business('MK109', 'Marketing', 'Marketing SaaS and B2B Tech', 'How software companies find, win and keep business customers.',
    ['Choose a go-to-market model', 'Plan B2B channels', 'Plan a product launch'],
    [['Three go-to-market models', v('D_EC8tS0cZU', 'Go-to-market strategies for SaaS')], ['B2B strategy', v('VdjO0-Ah33o', 'A go-to-market strategy for B2B SaaS')], ['Launch plan', v('FmyI8jmLdEg', 'Go-to-market and product launch plan')]]),
  business('MK110', 'Marketing', 'Personal Branding for Tech People', 'Become known for something, so the right work finds you.',
    ['Decide what you want to be known for', 'Share your work consistently', 'Use your brand to get work'],
    [['Why it matters', v('HxDqyK3fNUs', 'Personal branding for engineers and designers')], ['A plan that works', v('V5dvo4pOgck', 'Personal branding for software engineers')], ['Being findable', v('2LakfKwMdHA', 'Personal branding for developers')]]),

  /* Sales */
  business('SL102', 'Sales', 'Pricing and Proposals', 'Set a price you can defend and charge for the value you create.',
    ['Price by value', 'Explain your price', 'Negotiate without giving it away'],
    [['Pricing basics', v('jwXlo9gy_k4', 'Startup pricing 101')], ['Charging for value', v('LIMvu9e4iDk', 'Value-based pricing for freelancers'), v('A-uFWPMGVFc', 'How to charge for the value you provide')], ['Holding your price', v('sWHdESZ69FI', 'Why you should never split the difference')]]),
  business('SL103', 'Sales', 'Selling Software and Tech Products', 'How B2B and SaaS sales really work, from first call to signed deal.',
    ['Understand the tech sales process', 'Sell to large companies', 'Run a sales routine'],
    [['Tech sales 101', v('YMf3o4_yXCI', 'Tech sales 101')], ['Enterprise sales', v('0fKYVl12VTA', 'Enterprise sales')], ['The daily routine', v('qr7JIlKXpMc', 'A guide for SDRs and BDRs')]]),
  business('SL104', 'Sales', 'Cold Outreach that Gets Replies', 'Reach strangers with messages that are short, relevant and respectful.',
    ['Write a cold email', 'Follow up well', 'Book first calls'],
    [['Cold email basics', v('XeX1Ypaq56s', 'Cold emailing 101')], ['What works', v('Dz321UMMBUE', 'Cold email in 22 minutes'), v('7Kh_fpxP1yY', 'Converting customers with cold emails')]]),
  business('SL105', 'Sales', 'Discovery Calls, Demos and Closing', 'Understand the buyer, show the right thing, and ask for the decision.',
    ['Run a discovery call', 'Give a demo that sells', 'Create urgency honestly'],
    [['Discovery', v('uuaVQoL_j54', 'Sales demos and discovery calls'), v('fX2Gyw_ky1Y', 'Discovery calls that sell')], ['Demos', v('EZbIx94dMeU', 'A software demo that closes')]]),
  business('SL106', 'Sales', 'Negotiation', 'Agree terms without losing the deal, or your margin.',
    ['Listen for what matters', 'Ask calibrated questions', 'Avoid splitting the difference'],
    [['Never split the difference', v('sWHdESZ69FI', 'Why you should never split the difference'), v('uU-u__FLHEE', 'A playbook for any negotiation')]]),
  business('SL107', 'Sales', 'Freelancing in Tech', 'Find clients, price, contract and run your freelance business.',
    ['Choose a niche', 'Find and keep clients', 'Handle contracts and money'],
    [['Getting started', v('0M7SaSsGCMQ', 'Getting started with freelancing')], ['The full guide', v('4TIvB8zDFio', 'Ultimate freelancing guide for developers')]]),
  business('SL108', 'Sales', 'Founder-Led Sales', 'Sell your own product before you can afford a sales team.',
    ['Find your first customers', 'Run a founder sales process', 'Learn from every conversation'],
    [['First customers', v('hyYCn_kAngI', 'How to get your first customers')], ['The playbook', v('DH7REvnQ1y4', 'The sales playbook for founders')], ['Talking to users', v('z1iF1c8w5Lg', 'How to talk to users')]]),
];

/** Every course, grouped by field in a fixed order. */
export const COURSES: DraftCourse[] = CATEGORIES.flatMap((cat) => [...WRITTEN, ...CATALOGUE].filter((c) => c.category === cat));
