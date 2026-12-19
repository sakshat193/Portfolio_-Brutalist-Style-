import { cpSync, mkdirSync, writeFileSync } from "node:fs";

const pages = [
  ["/", "Cover", "cover"],
  ["/work/msyndicator/", "mSyndicator", "rail"],
  ["/work/apollo/", "Apollo", "apollo"],
  ["/work/devhacks/", "DevHacks", "towers"],
  ["/work/cryptix/", "Cryptix", "cryptix"],
  ["/research/hunger-detection/", "Research", "signal"],
  ["/recognition/", "Recognition", "awards"],
  ["/contact/", "Contact", "contact"],
];
const number = (i) => "0" + (i + 1);
const arrow =
  '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12H21M12 3l9 9-9 9" stroke="currentColor" stroke-width="2" fill="none"/></svg>';
const star = `<svg viewBox="0 0 100 100" aria-hidden="true">${Array.from({ length: 6 }, (_, i) => `<path transform="rotate(${30 * i} 50 50)" d="M42 1H58V99H42Z"/>`).join("")}</svg>`;
const mark =
  '<svg viewBox="0 0 58 34" aria-hidden="true"><path d="M0 34 15 0h13L13 34Zm17 0 15-34h13L30 34Zm17 0 10-23 14 23Z"/></svg>';
const links = (entries) =>
  entries
    .map(
      ([i, name]) =>
        `<a href="${pages[i][0]}"><small>${number(i)}</small>${name} ${arrow}</a>`,
    )
    .join("");
const source = (url, label) =>
  `<a class="source" href="${url}">${label} ${arrow}</a>`;
const stage = (html, label = "Scroll to explore") =>
  `<section class="track"><div class="scene">${html}<span class="cue">↓ &nbsp; ${label}</span></div></section>`;
const essay = (label, title, copy, refs = "") =>
  `<article><small>${label}</small><div><h2>${title}</h2>${copy}<div class="sources">${refs}</div></div></article>`;
const panels = Array.from(
  { length: 4 },
  (_, i) => `<div style="--i:${i}"><b>UPDATE</b></div>`,
).join("");
const replay = [
  [
    "09:00",
    "Timetable only",
    "The train is scheduled. No observation has arrived.",
  ],
  [
    "09:04",
    "Observed",
    "A report arrives for 09:02. This is the first moment the forecast can use it.",
  ],
  [
    "09:07",
    "Revised",
    "A correction arrives. Earlier forecasts still use the original report.",
  ],
];
const honors = [
  ["First prize", "IndiaNext", "2025–26 / Build-Storm · 24-hour hackathon"],
  ["First position", "IIT (BHU)", "Jagriti ’25 / Impact Metrics"],
  ["3rd place", "DevHacks", "2026 / 24-hour hackathon"],
  ["First place", "DJS-Compute", "Co-Code"],
];
const stories = {
  cover: `<section class="front"><div class="print"></div>
    <div class="name"><h1>Akshat<br>Singh ${star}</h1>
    <p>I build applied AI and data systems.</p>
    <small>Computer Science &amp; Data Science · Expected 2027</small></div>
    <nav aria-label="Explore">${links([
      [1, "Systems"],
      [5, "Research"],
      [6, "Recognition"],
    ])}</nav>
    <div class="stamp" aria-hidden="true">01—08<br>PORTFOLIO / 26</div></section>
    <a class="bridge" href="/work/msyndicator/"><div class="photo train"></div>
      <div><small>02 / Systems</small><strong>mSyndicator ${arrow}</strong></div></a>`,
  rail:
    stage(
      `<div class="photo train"></div><h1>mSyndicator</h1>
    <div class="clock"><small>Illustrative replay / Research-stage</small>
    <ol>${replay.map(([time, state, desc]) => `<li><time>${time}</time><strong>${state}</strong><p>${desc}</p></li>`).join("")}</ol>
    <div class="rails"><span></span></div></div>`,
      "Scroll to replay",
    ) +
    essay(
      "Personal project / Indian railways",
      "What did we know then?",
      `<p>A report can describe something that happened minutes before it arrived. If I use its event time alone to test an earlier forecast, I give the model a glimpse of the future.</p>
    <p>mSyndicator stores each revision with its receipt time. Rewind the example to 09:05. The first observation is available, but the correction is still two minutes away.</p>
    <figure><figcaption>Event time ○ &nbsp; / &nbsp; Receipt time ■</figcaption><svg class="diagram" viewBox="0 0 540 180" role="img" aria-label="The event occurs at 09:02, arrives at 09:04 and is revised at 09:07. A replay at 09:05 sees only the first report.">
    <path d="M20 50H520M20 119H520M70 50L210 119" stroke="currentColor" stroke-width="3" fill="none"/>
    <circle cx="70" cy="50" r="10" fill="var(--paper)" stroke="currentColor" stroke-width="4"/>
    <path d="M200 109h20v20h-20ZM435 109h20v20h-20Z"/>
    <path d="M295 32V169" stroke="var(--red)" stroke-width="4" stroke-dasharray="8 3"/>
    <text x="40" y="28">09:02</text><text x="180" y="157">09:04</text><text x="413" y="157">09:07</text>
    <text x="295" y="24" fill="var(--red)" text-anchor="middle">09:05 REPLAY</text></svg></figure>
    <p>The system combines probabilistic forecasts with simulation and streams updates to a map. Live validation and full-service checks remain open. The replay illustrates the method with fictional data.</p>`,
      source("https://github.com/sakshat193/mSyndicator", "Source") +
        source(
          "https://github.com/sakshat193/mSyndicator/tree/main/docs/gates",
          "Evaluation",
        ) +
        source(
          "https://github.com/sakshat193/mSyndicator/blob/main/docs/sources.md",
          "Data use",
        ),
    ),
  apollo:
    stage(
      `<div class="photo hall"></div><h1>Apollo</h1><canvas aria-hidden="true"></canvas><div class="assembly" aria-hidden="true">Workflow</div>`,
      "Scroll through the corridor",
    ) +
    essay(
      "Summer Intern / June–August 2026",
      "Apollo Global Management",
      "<p>I worked on an internal agentic workflow tool for codebase onboarding, application navigation, workflow execution and DOM-level debugging.</p>",
    ),
  towers:
    stage(
      `<div class="panels" aria-hidden="true">${panels}</div><h1>DevHacks</h1><strong class="sync">Asynchronous</strong>`,
      "Scroll to collect updates",
    ) +
    essay(
      "Team project / 3rd place · 2026",
      "Different clocks",
      `<p>In federated learning, clients train locally. Some finish much earlier than others. Waiting for every client forces the whole system to move at the pace of the slowest one.</p>
    <figure><figcaption>Simplified update path</figcaption><svg class="diagram" viewBox="0 0 540 190" role="img" aria-label="Three updates arrive at different times, enter a buffer and pass to aggregation.">
    <text x="0" y="22">LOCAL UPDATES</text><text x="233" y="22">BUFFER</text><text x="393" y="22">AGGREGATION</text>
    <path d="M0 56H228M0 108H228M0 160H228M312 108H428" fill="none" stroke="currentColor" stroke-width="3"/>
    <path d="M64 43h26v26H64ZM175 95h26v26h-26ZM12 147h26v26H12Z" fill="var(--red)"/>
    <path d="M234 40h74v40h-74ZM234 88h74v40h-74ZM234 136h74v40h-74ZM400 95l26 13-26 13Z"/>
    <circle cx="472" cy="108" r="44" fill="var(--red)"/></svg></figure>
    <p>Our team worked on asynchronous federated learning. My merged contribution covered asynchronous training and backend integration. The four towers illustrate different arrival times.</p>`,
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
      "<p>I worked with Wingineers on Cryptix, a cyber-defense platform. My contributions included profile and explainability work, deepfake feedback, webhook handling and the voice dashboard.</p><p>The team brought several kinds of evidence into one interface, from suspicious calls to potentially manipulated media.</p>",
      source(
        "https://github.com/bvnaik05/IndiaNext26/blob/main/README.md",
        "Team overview",
      ),
    ),
  signal:
    stage(
      `<h1>Signal</h1>
    <div class="study"><div class="photo city"></div>
      <span><small>06 / Published research</small>Detecting<br>hunger blindness</span>
    </div>
    <div class="question">When should<br>a model stay<br>silent?</div><canvas aria-hidden="true"></canvas>`,
      "Scroll to release the ink",
    ) +
    essay(
      "Published research / Biosignals",
      "Detecting hunger blindness",
      `<p>Our study explored hunger detection in neurodivergent individuals. The model could abstain when the evidence was uncertain. That makes coverage essential to interpreting its score.</p>
    <figure><figcaption>Published results · Three participants</figcaption><div class="metrics"><span>62.4%<small>Pooled macro-F1</small></span><span>41.2%<small>Coverage</small></span></div>
    <div class="meter"></div><small>41.2% predicted &nbsp; / &nbsp; 58.8% abstained</small></figure>
    <p>Coverage describes how often the model returned a prediction. The results need validation with a larger cohort.</p>`,
      source(
        "https://jidmis.org/index.php/jidmis/article/view/5750",
        "Read the paper",
      ),
    ),
  awards: `<section class="wall"><h1>Recognition</h1><ol>${honors.map(([rank, event, note]) => `<li><strong>${rank}</strong><h2>${event}</h2><small>${note}</small></li>`).join("")}</ol></section>`,
  contact: `<section class="end"><div class="print"></div><h1>Akshat<br>Singh</h1><div>${source("mailto:sakshat193@gmail.com", "sakshat193@gmail.com")}${source("https://www.linkedin.com/in/sakshat193/", "LinkedIn")}</div></section>`,
};

mkdirSync("dist", { recursive: true });
cpSync("site", "dist", { recursive: true });
for (const [i, [url, title, id]] of pages.entries()) {
  const prev = pages[i - 1],
    next = pages[(i + 1) % pages.length];
  mkdirSync("dist" + url, { recursive: true });
  writeFileSync(
    "dist" + url + "index.html",
    `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} — Akshat Singh</title>
<link rel="preload" href="/assets/anton.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css"><script src="/motion.js" defer></script></head>
<body class="${id}">
<a class="skip" href="#main">Skip to content</a>
<header><a class="brand" href="/" aria-label="Akshat Singh, cover">${mark}<span>Akshat Singh</span></a>
<span class="location">Mumbai, IN <time></time></span>
<span class="folio">${number(i)} / 08</span>
<details><summary>Index <i></i></summary><nav aria-label="Page index">${pages.map(([path, label], j) => `<a href="${path}" ${j === i ? 'aria-current="page"' : ""}><small>${number(j)}</small>${label}${arrow}</a>`).join("")}</nav></details>
<a class="reach" href="/contact/">Contact ${arrow}</a></header>
<main id="main">${stories[id]}</main>
<footer>${prev ? `<a href="${prev[0]}">${arrow} ${prev[1]}</a>` : "<span>Mumbai · Expected graduation 2027</span>"}
<a href="${next[0]}">${i === 7 ? "Back to cover" : "Next / " + next[1]} ${arrow}</a></footer>
</body></html>`,
  );
}
