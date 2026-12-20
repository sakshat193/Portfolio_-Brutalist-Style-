import { createHash } from "node:crypto";
import { rmSync, cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const counterHooks = readFileSync("site/counters.js", "utf8");
const transitionHooks = readFileSync("site/transitions.js", "utf8");

const pages = [
  ["/", "Home", "cover"],
  ["/about/", "About", "about"],
  ["/experience/", "Experience", "apollo"],
  ["/projects/", "Projects", "projects"],
  ["/research/hunger-detection/", "Research", "signal"],
  ["/recognition/", "Recognition", "awards"],
  ["/contact/", "Contact", "contact"],
];
const projects = [
  ["/work/cryptix/", "Cryptix", "cryptix", "Cyber-defense · Wingineers"],
  [
    "/work/devhacks/",
    "Federated Learning",
    "towers",
    "Distributed ML · DevHacks",
  ],
];
const other = [
  [
    "mSyndicator",
    "Research-stage railway tracker with time-aware forecast replay.",
    "https://github.com/sakshat193/mSyndicator",
  ],
  [
    "Repbook",
    "A private workout journal with offline drafts and recovery.",
    "https://github.com/sakshat193/repbook-training",
  ],
  [
    "TerraShield",
    "A team project on missing seismic data and earthquake alert classification.",
    "https://github.com/sakshat193/dataquest_JBBR",
  ],
  [
    "Co-Code",
    "Backend work on a PDF-to-quiz platform with scoring and reports.",
    "https://github.com/HarshilForWork/CO-CODE_Project_JBBR/tree/Akshat_Backend",
  ],
];
const email = "sakshat193@gmail.com";
const linkedin = "https://www.linkedin.com/in/sakshat193/";
const number = (i) => "0" + (i + 1);
const arrow =
  '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12H21M12 3l9 9-9 9" stroke="currentColor" stroke-width="2" fill="none"/></svg>';
const star = `<svg viewBox="0 0 100 100" aria-hidden="true">${Array.from({ length: 6 }, (_, i) => `<path transform="rotate(${30 * i} 50 50)" d="M42 1H58V99H42Z"/>`).join("")}</svg>`;
const mark =
  '<svg viewBox="0 0 58 34" aria-hidden="true"><path d="M0 34 15 0h13L13 34Zm17 0 15-34h13L30 34Zm17 0 10-23 14 23Z"/></svg>';
const links = (entries) =>
  entries
    .map(
      ([i, name], position) =>
        `<a href="${pages[i][0]}"><small>${number(position)}</small>${name} ${arrow}</a>`,
    )
    .join("");
const source = (url, label) =>
  `<a class="source" href="${url}">${label} ${arrow}</a>`;
const stage = (html, label = "Scroll to explore", id = "") =>
  `<section class="track"${id ? ` id="${id}"` : ""}><div class="scene">${html}<span class="cue">↓ &nbsp; ${label}</span></div></section>`;
const essay = (label, title, copy, refs = "") =>
  `<article><small>${label}</small><div><h2>${title}</h2>${copy}<div class="sources">${refs}</div></div></article>`;
const panels = Array.from(
  { length: 4 },
  (_, i) => `<div style="--i:${i}"><b>UPDATE</b></div>`,
).join("");
const honors = [
  ["First prize", "IndiaNext", "2025–26 / Build-Storm · 24-hour hackathon", "https://lnkd.in/p/dYxXpEXb"],
  ["First position", "IIT (BHU)", "Jagriti ’25 / Impact Metrics", "https://lnkd.in/p/dNB4sRME"],
  [
    "3rd place",
    "DevHacks",
    "2026 / 24-hour hackathon",
    "https://lnkd.in/p/dtMkhWdR",
  ],
  ["First place", "DJS-Compute", "Co-Code"],
];
const posters = projects
  .map(
    ([path, title, key, caption], i) => `
  <a class="poster ${key}-print" href="${path}">
    <div class="photo ${i ? "blocks" : "city"}"></div>
    <small>0${i + 1} / ${caption}</small><strong>${title}</strong>
    <span>View case study ${arrow}</span>
  </a>`,
  )
  .join("");
const records = (rows) =>
  `<dl class="records">${rows.map(([item, desc]) => `<div><dt>${item}</dt><dd>${desc}</dd></div>`).join("")}</dl>`;
// Keep separate reel windows so multi-word ranks can wrap.
const rollingTitle = text => text.split(" ").map(word =>
  `<span class="counter">${word}</span>`).join(" ");
const stories = {
  cover: `<section class="front"><div class="print"></div>
    <div class="name"><h1>Akshat<br>Singh ${star}</h1>
    <p>I build applied AI and data systems.</p>
    <small>Computer Science &amp; Data Science · Expected 2027</small></div>
    <nav aria-label="Explore">${links([
      [3, "Projects"],
      [4, "Research"],
      [1, "About"],
    ])}</nav>
    <div class="stamp" aria-hidden="true">01—07<br>PORTFOLIO / 26</div></section>
    ${stage(`<div class="origin" aria-hidden="true"><span>Data</span> <span>Science</span></div><canvas aria-hidden="true"></canvas><div class="intro"><small>Mumbai / DJSCE</small><h2>Decisions</h2><p>I’m Akshat, a computer science and data science student in Mumbai. I build tools that help people investigate suspicious calls, work with unfamiliar code and interpret uncertain predictions.</p>${source("/about/", "About me")}</div>`, "Scroll to assemble", "linework")}
    <section class="feature"><div class="feature-stage"><div class="feature-head"><h2>Selected work</h2>${source("/projects/", "All projects")}</div>
    <div class="procession">${posters}</div></div></section>
    <section class="highlights"><h2>In brief</h2>${[
      [2, "Apollo Global Management", "Agentic workflows · Summer internship"],
      [4, "Detecting hunger blindness", "Published research · Biosignals"],
      [5, "IndiaNext", "First prize · Build-Storm"],
    ]
      .map(
        ([i, title, line]) =>
          `<a href="${pages[i][0]}"><small>${pages[i][1]}</small><div>${title}<span>${line}</span></div>${arrow}</a>`,
      )
      .join("")}</section>`,
  about:
    stage(
      `<div class="photo blocks"></div>
      <div class="sheet"><h1>About <span>Akshat Singh</span></h1></div>`,
      "Scroll for my story",
    ) +
    `<section class="bio">
      <div class="bio-art"><div class="photo city"></div></div>
      <div class="bio-title"><small>01 / Background · Mumbai, IN</small>
      <h2>From <b>prediction</b> <span>to action.</span></h2></div>
      <div class="bio-copy"><p>I study computer science and data science at DJSCE. I’m interested in the moment someone has to act on a model’s prediction.</p>
      <p>What makes a call suspicious? When should a model stay silent? I build interfaces and backend systems that show people the evidence behind those decisions.</p></div>
    </section>` +
    `<section class="education"><div class="rail-print"><div class="photo train"></div></div><div>
      <small>02 / Education · Mumbai</small>
      <h2>D.J. Sanghvi College of Engineering</h2>
      <p>B.Tech in Computer Science and Engineering (Data Science)</p>
      <small>2023–2027 · Expected graduation 2027</small>
      <strong><span class="counter">9.35</span><em>/10</em></strong><small class="counter">CGPA</small>
      <div class="junior"><h3>Shri L. R. Tiwari Jr. College</h3>
        <small>Higher Secondary Education</small>
      </div>
    </div></section>` +
    essay(
      "03 / Practice",
      "Expertise",
      records([
        [
          "Applied AI",
          "Agentic workflows, biosignal evaluation and federated learning.",
        ],
        [
          "Data systems",
          "Python, time-series modelling, data provenance and forecast evaluation.",
        ],
        [
          "Software engineering",
          "FastAPI, PostgreSQL, WebSockets, TypeScript and React.",
        ],
      ]),
      source("/projects/", "Explore projects"),
    ) +
    essay(
      "04 / Campus",
      "Leadership",
      records([
        [
          "Student Placement Committee",
          "Student Coordinator · 2026&#8288;–&#8288;27<br>Campus recruitment and student coordination.",
        ],
        [
          "DJS Nova",
          "Vice Chairperson, Tech · Oct 2025–Aug 2026<br>Led the technical team for astronomy events.",
        ],
        [
          "DJS S4DS",
          "Head of Machine Learning · Aug 2025–Jun 2026<br>Mentored students and organised ML workshops.",
        ],
      ]),
    ),
  projects: `<section class="gallery"><h1>Projects</h1><div class="posters">${posters}</div></section>
    <section class="other"><h2>Other projects</h2>${other.map(([name, desc, url]) => `<a href="${url}"><strong>${name}</strong><span>${desc}</span>${arrow}</a>`).join("")}</section>`,
  apollo:
    stage(
      `<div class="photo hall"></div><h1>Experience</h1><canvas aria-hidden="true"></canvas><div class="assembly" aria-hidden="true">Internships</div><p class="assembly-note">APOLLO GLOBAL MANAGEMENT · SOFITRA ANALYTICS</p>`,
      "Scroll through the corridor",
    ) +
    essay(
      "Summer Intern / June–August 2026",
      "Apollo Global Management",
      "<p>I worked on an internal agentic workflow tool for codebase onboarding, application navigation, workflow execution and DOM-level debugging.</p>",
    ) +
    essay(
      "AI/ML Intern / July–August 2025",
      "Sofitra Analytics",
      "<p>I worked on automating credit-risk workflows and researched generative AI applications.</p>",
    ),
  towers:
    stage(
      `<div class="panels" aria-hidden="true">${panels}</div><h1>Federated<br>Learning</h1><strong class="sync">Asynchronous</strong>`,
      "Scroll to collect updates",
    ) +
    essay(
      "DevHacks / 3rd place · 2026",
      "Different clocks",
      `<p>In federated learning, clients train locally. Some finish much earlier than others. Waiting for every client forces the whole system to move at the pace of the slowest one.</p>
    <figure><figcaption>Simplified update path</figcaption><svg class="diagram" viewBox="0 0 540 190" role="img" aria-label="Three updates arrive at different times, enter a buffer and pass to aggregation.">
    <text x="0" y="22">LOCAL UPDATES</text><text x="233" y="22">BUFFER</text><text x="393" y="22">AGGREGATION</text>
    <path d="M0 56H228M0 108H228M0 160H228M312 108H428" fill="none" stroke="currentColor" stroke-width="3"/>
    <path d="M64 43h26v26H64ZM175 95h26v26h-26ZM12 147h26v26H12Z" fill="var(--red)"/>
    <path d="M234 40h74v40h-74ZM234 88h74v40h-74ZM234 136h74v40h-74ZM400 95l26 13-26 13Z"/>
    <circle cx="472" cy="108" r="44" fill="var(--red)"/></svg></figure>
    <p>Our team worked on asynchronous federated learning. My merged contribution covered asynchronous training and backend integration. The four towers illustrate different arrival times.</p><h3>How the buffer works</h3><p>As updates arrive, a buffer collects them for aggregation. A delayed update may reflect an older model. Tracking that delay lets the system account for how far behind a client is.</p><p>PR #13 documents my work on the training platform, backend and deployment. The project’s privacy mechanisms have not been independently audited.</p>`,
      source("https://github.com/JayGuri/DevHacks/pull/13", "Merged PR #13"),
    ),
  cryptix:
    stage(
      `<div class="photo city"></div><div class="sheet"><h1>Cryptix</h1><div>Wingineers</div></div>`,
      "Scroll the stencil",
    ) +
    essay(
      "Wingineers / IndiaNext 2025–26",
      "Cryptix",
      "<p>I worked with Wingineers on Cryptix, a cyber-defense platform. My contributions included profile and explainability work, deepfake feedback, webhook handling and the voice dashboard.</p><p>The team brought several kinds of evidence into one interface, from suspicious calls to potentially manipulated media.</p><figure><figcaption>Illustrative review flow</figcaption><div class='review'>Call or media → Evidence → Feedback</div></figure><h3>Making a warning useful</h3><p>A warning alone leaves a reviewer asking what triggered it. I worked on how the profile and dashboard present the evidence, and how a reviewer can give feedback on a deepfake result.</p><h3>Team and scope</h3><p>Wingineers built the platform for IndiaNext. The team overview describes the wider system. The demo illustrates the interface and does not establish detection accuracy.</p>",
      source(
        "https://github.com/bvnaik05/IndiaNext26/blob/main/README.md",
        "Team overview",
      ) + source("https://wingineers.vercel.app/", "Team demo"),
    ),
  signal:
    stage(
      `<h1>Signal</h1>
    <div class="study"><div class="photo city"></div>
      <span><small>05 / Published research</small>Detecting<br>hunger blindness</span>
    </div>
    <div class="question">When should<br>a model stay<br>silent?</div><canvas aria-hidden="true"></canvas>`,
      "Scroll to release the ink",
    ) +
    essay(
      "Published research / Biosignals",
      "Detecting hunger blindness",
      `<p>Our study explored hunger detection in neurodivergent individuals. The model could abstain when the evidence was uncertain. That makes coverage essential to interpreting its score.</p>
    <figure><figcaption>Published results · Three participants</figcaption><div class="metrics"><span><span class="counter">62.4%</span><small>Pooled macro-F1</small></span><span><span class="counter">41.2%</span><small class="counter">Coverage</small></span></div>
    <div class="meter"></div><small>41.2% predicted &nbsp; / &nbsp; 58.8% abstained</small></figure>
    <p>Coverage describes how often the model returned a prediction. The results need validation with a larger cohort.</p>`,
      source(
        "https://jidmis.org/index.php/jidmis/article/view/5750",
        "Read the paper",
      ),
    ),
  awards: `<section class="wall"><h1>${rollingTitle("Recognition")}</h1>
    <ol>${honors
      .map(([rank, event, note, post], i) => {
        const request =
          "mailto:" +
          email +
          "?subject=" +
          encodeURIComponent(event + " certificate request");
        return `<li><div class="award-art" aria-hidden="true"><div class="photo ${["blocks", "city", "hall", "train"][i]}"></div></div>
        <div class="award-copy"><small>${number(i)} / 04</small>
        <strong>${rollingTitle(rank)}</strong><h2>${rollingTitle(event)}</h2><p>${note}</p>
        ${source(post || request, post ? "View LinkedIn post" : "Request certificate by email")}</div></li>`;
      })
      .join("")}</ol></section>`,
  contact: `<section class="end"><div class="print"></div><h1>Get in<br>touch</h1><div>${source("mailto:sakshat193@gmail.com", "sakshat193@gmail.com")}${source("https://www.linkedin.com/in/sakshat193/", "LinkedIn")}</div></section>`,
};

// Only content-addressed files receive immutable browser caching. Resolve
// CSS dependencies before hashing the sheets so artwork changes propagate.
mkdirSync("dist/static", { recursive: true });
const urls = new Map();
function publish(path, bytes) {
  const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 16);
  const url = "/static/" + hash + "-" + path.split("/").pop();
  writeFileSync("dist" + url, bytes);
  urls.set(path, url);
}
function resolveAssets(source) {
  for (const [path, url] of urls) source = source.replaceAll(path, url);
  return source;
}
for (const file of ["anton.woff2", "block.webp", "bridge.webp", "city.webp", "deckle.svg", "press.svg", "stock.svg"])
  publish("/assets/" + file, readFileSync("site/assets/" + file));
cpSync("site/assets/OFL.txt", "dist/static/OFL.txt");
publish("/lenis.min.js", readFileSync("node_modules/lenis/dist/lenis.min.js"));
publish("/motion.js", readFileSync("site/motion.js"));
for (const sheet of ["style.css", "pages.css"])
  publish("/" + sheet, resolveAssets(readFileSync("site/" + sheet, "utf8")));
for (const old of ["apollo", "msyndicator"])
  rmSync("dist/work/" + old + "/index.html", { force: true });

for (const page of [...pages, ...projects]) {
  const [url, title, id] = page;
  const detail = projects.includes(page);
  const i = detail ? 3 : pages.indexOf(page);
  const next = detail
    ? projects[1 - projects.indexOf(page)]
    : pages[(i + 1) % pages.length];
  const nav = pages
    .map(
      ([path, label], j) =>
        `<a href="${path}" ${j === i ? 'aria-current="' + (detail ? "location" : "page") + '"' : ""}><small>${number(j)}</small>${label}${arrow}</a>`,
    )
    .join("");
  mkdirSync("dist" + url, { recursive: true });
  writeFileSync(
    "dist" + url + "index.html",
    resolveAssets(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>@view-transition { navigation: auto; }</style>
<title>${title} — Akshat Singh</title>
<link rel="preload" href="/assets/anton.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/${id === "cover" ? "bridge" : id === "contact" ? "block" : "city"}.webp" as="image">
<script data-routes='${JSON.stringify([...pages,...projects].map(([path,,key])=>[path,key]))}'>${transitionHooks}</script>
<link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/pages.css">

<script src="/lenis.min.js" defer></script>
<script src="/motion.js" defer></script></head>
<body class="${id}" id="top">
<a class="skip" href="#main">Skip to content</a>
<header><a class="brand" href="/" aria-label="Akshat Singh, home">${mark}<span>Akshat Singh</span></a>
<span class="location">Mumbai, IN <time></time></span>
<span class="folio">${number(i)} / 07</span>
<details><summary>Index <i></i></summary><nav aria-label="Page index"><div class="index-art" aria-hidden="true"><div class="photo city"></div><div class="photo blocks"></div><div class="photo hall"></div><div class="photo train"></div></div>${nav}</nav></details>
<a class="reach" href="/contact/">Contact ${arrow}</a></header>
<main id="main">${stories[id]}</main>
${stories[id].includes('class="counter"') ? `<script>${counterHooks}</script>` : ""}
<footer>
<div class="turn">${detail ? `<a href="/projects/">← All projects</a>` : `<a href="#top">Back to top ↑</a>`}
<a href="${next[0]}">${detail ? "Other case study" : "Next"} / ${next[1]} ${arrow}</a></div>
<div class="closing"><div><a class="invite" href="mailto:${email}">Let’s build<br>something. ${arrow}</a>
${source("mailto:" + email, email)} ${source(linkedin, "LinkedIn")}</div>
<nav aria-label="Footer">${nav}</nav></div>
<div class="colophon"><span>Akshat Singh / Mumbai, IN</span>${detail ? '<a href="#top">Back to top ↑</a>' : "© 2026"}</div>
</footer>
</body></html>`),
  );
}
