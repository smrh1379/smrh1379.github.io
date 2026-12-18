const DATA_URL = "data/portfolio.json?v=7";
const CERTIFICATE_URL = "assets/certificates/certificates.json";

const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[character]));

const requests = {
  en: "When an invoice arrives, check its amount. If it is over $5,000, send it to a manager. Otherwise approve it.",
  fa: "پس از دریافت فاکتور، مبلغ را بررسی کن. اگر بیشتر از ۵۰۰۰ دلار بود برای مدیر بفرست؛ در غیر این صورت تأییدش کن."
};
const flowText = {
  en: { titles: ["Route request", "Generate BPMN", "Validate", "Lay out graph"], output: ["Invoice received", "Check amount", "≤ $5,000 · Approve", "> $5,000 · Manager review"], running: ["Routing the request…", "Generating the process…", "Checking the process…", "Laying out the graph…"], done: "Concept preview complete. No service was called." },
  fa: { titles: ["مسیردهی درخواست", "ساخت BPMN", "اعتبارسنجی", "چیدمان گراف"], output: ["دریافت فاکتور", "بررسی مبلغ", "≤ ۵۰۰۰ دلار · تأیید", "> ۵۰۰۰ دلار · بررسی مدیر"], running: ["در حال مسیردهی…", "در حال ساخت فرایند…", "در حال بررسی فرایند…", "در حال چیدمان گراف…"], done: "پیش‌نمایش مفهومی آماده است. سرویسی فراخوانی نشد." }
};

let activeLanguage = "en";
let flowRunToken = 0;
let flowTimeouts = [];

function clearFlowTimers() {
  flowTimeouts.forEach(clearTimeout);
  flowTimeouts = [];
}

function renderFlowLanguage(language) {
  activeLanguage = language;
  const request = $("#flow-request");
  const visual = $("#flow-visual");
  request.value = requests[language];
  request.lang = language === "fa" ? "fa" : "en";
  request.dir = language === "fa" ? "rtl" : "ltr";
  visual.dir = language === "fa" ? "rtl" : "ltr";
  $$(".language-option").forEach((button) => {
    const current = button.dataset.language === language;
    button.classList.toggle("is-current", current);
    button.setAttribute("aria-pressed", String(current));
  });
  $$(".flow-node-title").forEach((node, index) => { node.textContent = flowText[language].titles[index]; });
  const results = $(".result-map", visual);
  const resultNodes = $$(".result-node", results);
  resultNodes[0].textContent = flowText[language].output[0];
  resultNodes[1].textContent = flowText[language].output[1];
  const branches = $(".result-branches", results).children;
  branches[0].innerHTML = `${escapeHTML(flowText[language].output[2].split(" · ")[0])} <i aria-hidden="true">→</i> ${escapeHTML(flowText[language].output[2].split(" · ")[1])}`;
  branches[1].innerHTML = `${escapeHTML(flowText[language].output[3].split(" · ")[0])} <i aria-hidden="true">→</i> ${escapeHTML(flowText[language].output[3].split(" · ")[1])}`;
  $("#flow-status").textContent = "Ready when you are.";
  $("#flow-stage").textContent = "IDLE";
  resetFlowSteps();
}

function resetFlowSteps() {
  $$(".flow-node").forEach((node) => node.classList.remove("is-active", "is-complete"));
  $$(".flow-connector").forEach((line) => line.classList.remove("is-active"));
}

function setupFlowDemo() {
  $$(".language-option").forEach((button) => button.addEventListener("click", () => {
    flowRunToken += 1;
    clearFlowTimers();
    $("#run-flow").disabled = false;
    renderFlowLanguage(button.dataset.language);
  }));
  $("#run-flow").addEventListener("click", () => {
    flowRunToken += 1;
    clearFlowTimers();
    const thisRun = flowRunToken;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nodes = $$(".flow-node");
    const connectors = $$(".flow-connector");
    resetFlowSteps();
    $("#run-flow").disabled = true;
    if (reduceMotion) {
      nodes.forEach((node) => node.classList.add("is-complete"));
      $("#flow-stage").textContent = "DONE";
      $("#flow-status").textContent = flowText[activeLanguage].done;
      $("#run-flow").disabled = false;
      return;
    }
    const step = (index) => {
      if (thisRun !== flowRunToken) return;
      if (index > 0) nodes[index - 1].classList.replace("is-active", "is-complete");
      if (index < nodes.length) {
        nodes[index].classList.add("is-active");
        if (connectors[index - 1]) connectors[index - 1].classList.remove("is-active");
        if (connectors[index]) connectors[index].classList.add("is-active");
        $("#flow-stage").textContent = `0${index + 1} / 04`;
        $("#flow-status").textContent = flowText[activeLanguage].running[index];
        flowTimeouts.push(setTimeout(() => step(index + 1), 620));
      } else {
        connectors.forEach((line) => line.classList.remove("is-active"));
        $("#flow-stage").textContent = "DONE";
        $("#flow-status").textContent = flowText[activeLanguage].done;
        $("#run-flow").disabled = false;
      }
    };
    step(0);
  });
  $("#reset-flow").addEventListener("click", () => {
    flowRunToken += 1;
    clearFlowTimers();
    $("#run-flow").disabled = false;
    renderFlowLanguage(activeLanguage);
  });
  renderFlowLanguage("en");
}

const sampleSeries = {
  north: [93.2, 95.4, 94.2, 97.8, 99.1, 97.6, 100.2, 101.4, 99.8, 102.4, 104.1, 105.6],
  harbor: [99.1, 97.9, 98.7, 95.8, 97.1, 98.4, 96.8, 98.3, 100.2, 99.4, 101.3, 100.6],
  atlas: [89.7, 91.2, 90.4, 92.8, 94.3, 93.6, 96.1, 97.4, 96.8, 99.1, 100.2, 103.3]
};
const chartLabels = { week: ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"], month: ["W1", "W2", "W3", "W4"], year: ["JAN", "MAR", "MAY", "JUL", "SEP", "NOV"] };

function drawSampleChart() {
  const source = $("#chart-source").value;
  const range = $(".range-switch button[aria-pressed=true]").dataset.range;
  let values = sampleSeries[source].slice();
  const counts = { week: 7, month: 10, year: 12 };
  values = values.slice(-counts[range]);
  const min = 86;
  const max = 114;
  const left = 42;
  const right = 662;
  const top = 18;
  const bottom = 192;
  const xStep = (right - left) / Math.max(values.length - 1, 1);
  const yFor = (value) => bottom - ((value - min) / (max - min)) * (bottom - top);
  const points = values.map((value, index) => ({ x: left + index * xStep, y: yFor(value) }));
  const path = points.map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" ");
  $("#chart-line").setAttribute("d", path);
  $("#chart-area").setAttribute("d", `${path} L${right} ${bottom} L${left} ${bottom} Z`);
  $("#chart-points").innerHTML = points.filter((_, index) => index % Math.ceil(points.length / 6) === 0 || index === points.length - 1).map((point) => `<circle cx="${point.x.toFixed(1)}" cy="${point.y.toFixed(1)}" r="3"/>`).join("");
  const latest = values.at(-1);
  $("#chart-readout").innerHTML = `${latest.toFixed(1)} <small>index points</small>`;
  const labels = chartLabels[range];
  const axis = $(".chart-axis");
  const grid = $("#chart-grid");
  const ticks = [110, 100, 90];
  grid.innerHTML = ticks.map((value) => `<path d="M${left} ${yFor(value).toFixed(1)}H${right}"/>`).join("");
  axis.replaceChildren(...ticks.map((value) => {
    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", "4");
    text.setAttribute("y", (yFor(value) + 3).toFixed(1));
    text.setAttribute("class", "dynamic-axis-label");
    text.textContent = String(value);
    return text;
  }));
  labels.forEach((label, index) => {
    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("class", "dynamic-axis-label");
    text.setAttribute("x", String(left + (right - left) * index / Math.max(labels.length - 1, 1)));
    text.setAttribute("y", "219");
    text.setAttribute("text-anchor", index === 0 ? "start" : index === labels.length - 1 ? "end" : "middle");
    text.textContent = label;
    axis.append(text);
  });
  $("#chart-desc").textContent = `Illustrative sample index data for ${$("#chart-source").selectedOptions[0].textContent}, ${range} range. It is not market data.`;
}

function setupChart() {
  $("#chart-source").addEventListener("change", drawSampleChart);
  $$(".range-switch button").forEach((button) => button.addEventListener("click", () => {
    $$(".range-switch button").forEach((option) => {
      const selected = option === button;
      option.setAttribute("aria-pressed", String(selected));
    });
    drawSampleChart();
  }));
  drawSampleChart();
}

const icon = (id) => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;
const dialog = $("dialog");
const theme = $("#theme");
const systemLight = matchMedia("(prefers-color-scheme: light)");
function updateTheme() {
  const mode = theme.value === "system" ? (systemLight.matches ? "light" : "dark") : theme.value;
  document.documentElement.dataset.theme = mode;
  $("meta[name=theme-color]").content = mode === "light" ? "#f6f3ec" : "#0e0e0e";
}
theme.value = document.documentElement.dataset.theme || "dark";
theme.onchange = () => {
  updateTheme();
  try { localStorage.setItem("hosseini-theme", theme.value); } catch {}
};
systemLight.addEventListener("change", updateTheme);
updateTheme();

const clock = new Intl.DateTimeFormat("en-GB", {timeZone:"Asia/Tehran",hour:"2-digit",minute:"2-digit"});
const tick = () => $("time").textContent = clock.format(new Date());
tick();
setInterval(tick, 15000);
$("#year").textContent = new Date().getFullYear();

const sculpture = $(".sculpture");
const frames = $$("img", sculpture);
const rotation = $("#rotation");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const slideDuration = 6000;
let playing = !reducedMotion.matches;
let inView = false;
let slideTimer;
let current = 0;

let renderer;
let triedRenderer = false;
function syncSculpture() {
  const visible = inView && !document.hidden;
  if (playing && visible && !triedRenderer) {
    triedRenderer = true;
    try {
      renderer = window.createSculptures?.(sculpture, frames, () => { renderer = null; });
    } catch (error) {
      console.warn("Using pre-rendered sculptures", error);
    }
  }
  if (!renderer) return;
  renderer.show(current, !reducedMotion.matches);
  renderer.play(playing && visible);
}

function scheduleSlide() {
  syncSculpture();
  clearTimeout(slideTimer);
  if (playing && inView && !document.hidden) {
    slideTimer = setTimeout(() => changeForm(1), slideDuration);
  }
}

function updatePlayback() {
  const label = playing ? "Pause slideshow" : "Play slideshow";
  rotation.setAttribute("aria-label", label);
  rotation.title = label;
  $("path", rotation).setAttribute("d", playing ? "M8 5v14M16 5v14" : "M7 4l12 8-12 8Z");
  sculpture.setAttribute("aria-live", playing ? "off" : "polite");
  scheduleSlide();
}

function changeForm(step) {
  const next = (current + step + frames.length) % frames.length;
  const image = frames[next];
  // Keep the current artwork visible on slow connections.
  if (renderer || (image.complete && image.naturalWidth)) {
    frames[current].setAttribute("aria-hidden", "true");
    image.removeAttribute("aria-hidden");
    current = next;
    $("#slide").textContent = String(current + 1).padStart(2, "0");
    $(".track").style.setProperty("--offset", `${100 * current}%`);
  }
  scheduleSlide();
}

rotation.onclick = () => {
  playing = !playing;
  updatePlayback();
};
reducedMotion.addEventListener("change", () => {
  playing = !reducedMotion.matches;
  updatePlayback();
});
document.addEventListener("visibilitychange", scheduleSlide);
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  scheduleSlide();
}).observe(sculpture);
updatePlayback();

$$(".controls [data-step]").forEach(button => {
  button.onclick = () => changeForm(Number(button.dataset.step));
});
$(".controls").onkeydown = event => {
  if (event.key === "ArrowLeft") changeForm(-1);
  if (event.key === "ArrowRight") changeForm(1);
};
let start;
sculpture.ontouchstart = event => start = event.touches[0];
sculpture.ontouchend = event => {
  const end = event.changedTouches[0];
  if (start && Math.abs(end.clientX - start.clientX) > Math.max(40,Math.abs(end.clientY - start.clientY))) {
    changeForm(end.clientX < start.clientX ? 1 : -1);
  }
  start = null;
};

const menu = $(".menu");
function toggleMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menu.onclick = () => toggleMenu(menu.getAttribute("aria-expanded") !== "true");
document.addEventListener("click", e => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    toggleMenu(false);
    menu.focus();
  }
});
$("header").onfocusout = e => {
  if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) toggleMenu(false);
};
const navLinks = $$("nav a");
function markSection() {
  const currentLink = navLinks.filter(a => $(a.hash)?.getBoundingClientRect().top <= window.innerHeight * .32).at(-1);
  const contact = $("#contact").getBoundingClientRect().top < window.innerHeight * .52;
  for (const a of navLinks) {
    if (a === currentLink && !contact) a.setAttribute("aria-current","location");
    else a.removeAttribute("aria-current");
  }
}
window.addEventListener("scroll", markSection, {passive:true});
window.addEventListener("resize", markSection);

// All editorial content and links come from the two local, version-controlled manifests.
const external = (url,title) => `<a class="link" href="${url}" target="_blank" rel="noreferrer">${title} ${icon("upRight")}</a>`;
const projectLink = ({url, title}) => url ? `
  <a class="project-link" href="${url}" target="_blank" rel="noopener noreferrer"
     aria-label="Visit ${title} at ${new URL(url).hostname} (opens in a new tab)">
    ${new URL(url).hostname} ${icon("upRight")}
  </a>` : "";
const tags = tools => `<p class="tags">${tools.join("  ·  ")}</p>`;
const disclosure = (title, body, id="") => `
  <details${id ? ` id="${id}"` : ""}>
    <summary>${title}<span class="plus" aria-hidden="true"></span></summary>
    <div class="body">${body}</div>
  </details>`;
const records = rows => rows.map(row => `
  <article class="record">
    <div><h4>${row.title}</h4><p>${row.organization}</p>${row.details ? `<p>${row.details}</p>` : ""}</div>
    <span class="meta">${row.date.replace(/–/g," – ")}</span>
  </article>`).join("");

const demoIds = { "flowable-studio": "flowable-demo", "copper-observatory": "observatory" };

function render(data, certificates) {
  const {projects, experience, research, manuscript, technicalAbilities} = data;
  const selected = projects.filter(project => project.selected !== false);
  const covers = ["platform","cloud"];
  const cases = selected.slice(0,2).map((project,index) => `
    <article class="feature">
      <button data-case="${project.id}" aria-label="Read ${project.title} case study">
        <span class="cover">
          <span class="meta">0${index+1} / ${project.kind}</span>
          <img src="assets/forms/${covers[index]}.webp" width="850" height="850" alt="" loading="lazy">
          <span class="round">${icon("upRight")}</span>
        </span>
        <span class="feature-title">${project.title}</span>
        <span class="summary">${project.summary}</span>
      </button>
      ${projectLink(project)}
    </article>`).join("");
  const rows = selected.slice(2).map((project,index) => `
    <article class="row">
      <span class="meta">${String(index + 3).padStart(2,"0")}</span>
      <button data-case="${project.id}" aria-label="Read ${project.title} case study">${project.title}</button>
      <span class="category">${project.summary}</span>
      ${demoIds[project.id] ? '<span class="demo">Demo</span>' : ""}
      ${icon("upRight")}
      ${projectLink(project)}
    </article>`).join("");
  const topics = research.map((r,i) => disclosure(
    `<span>${r.title}<small>${r.organization}</small></span>`,
    `<h4>${r.question}</h4><p>${r.method}</p>${r.contribution ? `<p>${r.contribution}</p>` : ""}
     <p class="credit">${r.date} · ${r.supervisor}</p>
     ${i === 0 ? `<aside><span class="meta">Manuscript · ${manuscript.status}</span><h4>${manuscript.title}</h4><p>${manuscript.authors}</p></aside>
       <button class="link" data-case="${r.id}">Project details ${icon("upRight")}</button>` : ""}`,r.id)).join("");
  const fields = technicalAbilities.map(group => disclosure(group.title,
    `<p>${group.description}</p>${tags(group.tools)}
    <div class="evidence">${group.evidence.map(item => item.projectId ?
      `<button class="link" data-case="${item.projectId}">${item.label} ${icon("upRight")}</button>` :
      `<a class="link" href="#${item.researchId}">${item.label} ${icon("upRight")}</a>`).join("")}</div>`)).join("");
  const proofs = certificates.map((c,i) => `
    <button class="proof" data-proof="${i}"><span>${c.title}<small>${c.issuer} · ${c.date.slice(0,4)}</small></span>${icon("upRight")}</button>`).join("");

  $("#content").innerHTML = `
    <section id="work">
      <p class="kicker">Portfolio</p>
      <h2>Selected <em>work</em></h2>
      <div class="cases">${cases}</div>
      <div class="more-work">${rows}</div>
    </section>
    <section class="split" id="experience">
      <div><p class="kicker">Career</p><h2>Experience</h2></div>
      <div>${experience.map(job=>`
        <article class="job">
          <span class="meta">${job.date}</span>
          <h3>${job.organization}</h3>
          <h4>${job.title}</h4>
          <p>${job.details}</p>
        </article>`).join("")}
        <div id="abilities">
          <h3>Technical <em>expertise</em></h3>
          ${fields}
        </div>
      </div>
    </section>
    <section class="split" id="research">
      <div><p class="kicker">Lab work</p><h2>Research</h2></div>
      <div class="topics">${topics}</div>
    </section>
    <section class="split" id="about">
      <div><p class="kicker">Background</p><h2>About <em>me</em></h2></div>
      <div>
        <p class="lead">I’m Seyed Mohammadreza Hosseini, a software engineer and AI researcher based in Tehran.</p>
        <p>At Sharif University of Technology, I studied how a neural network can keep estimating battery charge when a sensor fails. Today I ask a similar question about software. When a connection drops halfway through a task, what can the system safely do next?</p>
        ${records(data.education)}
        ${disclosure("Teaching",records(data.teaching))}
        ${disclosure("Honors & test scores",records([...data.honors,...data.tests]))}
        ${disclosure("Certificates",proofs,"certificates")}
      </div>
    </section>`;

  function show(project) {
    for (const [projectId, demoId] of Object.entries(demoIds)) {
      document.getElementById(demoId).hidden = project.id !== projectId;
    }
    $(".dialog-top .meta").textContent = project.kind;
    $("#details").innerHTML = `<h2 id="detail-title">${project.title}</h2>${projectLink(project)}<p>${project.lede}</p>${tags(project.tags)}`;
    $("#notes").innerHTML = project.sections.map(s=>`<h3>${s.title}</h3><p>${s.text}</p>`).join("");
    openDialog();
  }
  function openDialog() {
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  $("#content").onclick = e => {
    const button = e.target.closest("button");
    if (!button) return;
    if (button.dataset.case) {
      history.pushState({ fromProjectList: true }, "", "#work/" + button.dataset.case);
      show(projects.find(p => p.id === button.dataset.case));
    }
    if (button.dataset.proof) {
      const c = certificates[button.dataset.proof];
      $("#flowable-demo").hidden = $("#observatory").hidden = true;
      $(".dialog-top .meta").textContent = c.issuer;
      $("#details").innerHTML = `<h2 id="detail-title">${c.title}</h2><p>${c.date}</p>`;
      $("#notes").innerHTML = (c.image ? `<img class="certificate" src="${c.image}" alt="${c.title} credential">` : "") + external(c.verifyUrl,"Verify credential");
      openDialog();
    }
  };
  function followHash() {
    const project = projects.find(p => location.hash === "#work/" + p.id);
    if (project) {
      show(project);
      return;
    }
    if (dialog.open) dialog.close();
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    const demoProject = projects.find(p => demoIds[p.id] === target.id);
    if (demoProject) {
      show(demoProject);
      return;
    }
    if (target.matches("details")) target.open = true;
    if ($("#content").contains(target)) target.scrollIntoView();
  }
  window.addEventListener("hashchange", event => {
    const previous = new URL(event.oldURL).hash;
    if (previous.startsWith("#work/") && !location.hash.startsWith("#work/")) {
      if (dialog.open) dialog.close();
      return;
    }
    followHash();
  });
  followHash();
  markSection();
}
$(".dialog-top button").onclick = () => dialog.close();
dialog.onclick = event => {
  if (event.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
};
dialog.onclose = () => {
  if (!$("#flowable-demo").hidden) $("#reset-flow").click();
  if (location.hash.startsWith("#work/") && history.state?.fromProjectList) {
    history.back();
  } else if (location.hash.startsWith("#work/") || Object.values(demoIds).includes(location.hash.slice(1))) {
    history.replaceState(null, "", "#work");
    $("#work").scrollIntoView({behavior:"instant"});
  }
};
async function readJSON(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Cannot load ${path}`);
  return response.json();
}
async function init() {
  setupFlowDemo();
  setupChart();
  try {
    const [data, evidence] = await Promise.all([readJSON(DATA_URL), readJSON(CERTIFICATE_URL).catch(()=>null)]);
    render(data, evidence?.certificates || data.certificates);
  } catch (error) {
    console.error(error);
    $("#content").innerHTML = '<p class="error">Project details could not load. <a class="link" href="assets/Hosseini_CV.pdf">Open my CV</a></p>';
  }
}
init();
