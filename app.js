const DATA_URL = "data/portfolio.json";
const CERTIFICATE_URL = "assets/certificates/certificates.json";

const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[character]));

function visualFor(project) {
  const label = `<span class="illustration-label">Illustrative interface concept</span>`;
  if (project.illustration === "flowable") return `
    <div class="mock-window" aria-hidden="true"><div class="mock-sidebar"><div class="mock-logo"></div><i class="mock-sidebar-line active"></i><i class="mock-sidebar-line"></i><i class="mock-sidebar-line"></i><i class="mock-sidebar-line"></i></div><div class="mock-main"><div class="mock-topbar"><b></b><span></span></div><div class="mock-heading"></div><div class="mock-flow"><div class="mock-flow-node">START</div><i class="mock-flow-join"></i><div class="mock-flow-node decision"><span>CHECK</span></div><i class="mock-flow-join"></i><div class="mock-flow-node">REVIEW</div></div><div class="mock-detail-row"><i></i><i></i><i></i></div></div></div><span class="mock-chip">BPMN / PROCESS MAP</span>${label}`;
  if (project.illustration === "copper") return `
    <span class="copper-source" aria-hidden="true"></span><div class="copper-window" aria-hidden="true"><div class="copper-head"><strong>Copper Observatory</strong><span>HISTORY / OVERVIEW</span></div><div class="copper-chart"><svg viewBox="0 0 300 100" preserveAspectRatio="none"><path d="M0 79 C19 68 30 73 48 56 S80 62 97 42 S132 53 150 32 S185 45 202 22 S241 38 259 19 S283 23 300 6"/><circle cx="258" cy="19" r="3"/></svg></div><div class="copper-stats"><span class="copper-stat"><i></i><b></b></span><span class="copper-stat"><i></i><b></b></span><span class="copper-stat"><i></i><b></b></span></div></div>${label}`;
  if (project.illustration === "research") return `
    <div class="lab-window" aria-hidden="true"><div class="lab-topbar">ESRLAB / MODEL TRACE</div><div class="lab-chart"><svg viewBox="0 0 360 150" preserveAspectRatio="none"><path d="M0 110 C25 100 31 80 55 90 S88 105 102 65 S131 80 152 56 S192 75 210 45 S242 65 259 28 S298 40 317 16 S342 25 360 9"/><path d="M0 124 C39 121 47 114 76 117 S121 105 142 112 S179 91 198 101 S242 82 257 94 S301 75 319 84 S345 69 360 74"/></svg></div><div class="lab-readouts"><span>MODEL / KAN</span><span>EDGE / ESP32-S3</span><span>TRACE / SAMPLE</span></div></div>${label}`;
  if (project.illustration === "control") return `
    <div class="control-sheet" aria-hidden="true"><div class="control-head"><span>CONTROL LOOP / AIR–FUEL</span><i></i></div><div class="control-equation"><span>Plant</span><b>→</b><span>ANN<br>Controller</span><b>→</b><span>Actuator</span></div><div class="control-wave"><svg viewBox="0 0 500 100" preserveAspectRatio="none"><path d="M0 49 H45 L58 25 L71 74 L83 37 L97 50 H180 L193 48 L204 28 L218 72 L231 45 H300 L316 50 L328 20 L340 80 L354 50 H500"/><path d="M0 63 C60 60 75 57 110 59 S160 54 205 57 S245 50 290 54 S350 48 410 51 S460 46 500 47"/></svg></div><div class="control-footer"><span>FAULT DETECTION</span><span>ISOLATION</span><span>ACTIVE RESPONSE</span></div></div>${label}`;
  return `
    <div class="retrieval-sheet" aria-hidden="true"><div class="retrieval-top"><span>RETRIEVAL / DSM-5</span><i>QUERY</i></div><div class="retrieval-query">How is relevant context selected?</div><div class="retrieval-row selected"><span>01</span><div><b>Source passage</b><i></i><i></i></div><strong>SELECTED</strong></div><div class="retrieval-row"><span>02</span><div><b>Candidate passage</b><i></i><i></i></div><strong>RE-RANK</strong></div><div class="retrieval-row"><span>03</span><div><b>Candidate passage</b><i></i><i></i></div><strong>RE-RANK</strong></div><div class="retrieval-foot">FAISS → COLBERT RERANK → RAGAS</div></div>${label}`;
}

function renderProjects(projects) {
  const grid = $("#project-grid");
  const work = projects.filter((project) => project.id !== "battery-soc-kan");
  grid.innerHTML = work.map((project, index) => `
    <button class="project-card" type="button" data-open-project="${escapeHTML(project.id)}" aria-haspopup="dialog" aria-label="Read the case study for ${escapeHTML(project.title)}">
      <span class="project-visual illustration-${escapeHTML(project.illustration)}">${visualFor(project)}</span>
      <span class="project-meta"><span class="project-kind">${escapeHTML(project.kind)}</span><span>${String(index + 1).padStart(2, "0")} / 0${work.length}</span></span>
      <span class="project-title-row"><span class="project-title">${escapeHTML(project.title)}</span><span class="project-arrow" aria-hidden="true">↗</span></span>
      <span class="project-summary">${escapeHTML(project.summary)}</span>
      <span class="project-tags">${(project.tags || []).map((tag) => `<span>${escapeHTML(tag)}</span>`).join("")}</span>
    </button>`).join("");
}

function renderDataList(data, targetId, includeDetails = true) {
  const target = document.getElementById(targetId);
  if (!target) return;
  target.replaceChildren(...data.map((entry) => {
    const item = document.createElement("div");
    item.className = "data-item";
    const title = document.createElement("strong");
    title.textContent = entry.title;
    item.append(title);
    const meta = document.createElement("span");
    meta.textContent = [entry.organization, entry.date].filter(Boolean).join(" · ");
    item.append(meta);
    if (includeDetails && entry.details) {
      const details = document.createElement("p");
      details.textContent = entry.details;
      item.append(details);
    }
    return item;
  }));
}

function renderResearch(entries) {
  const stories = $("#research-stories");
  if (!stories) return;
  stories.innerHTML = entries.map((entry, index) => {
    const number = String(index + 1).padStart(2, "0");
    const featured = index === 0;
    const mark = featured
      ? `<div class="research-mark-art" aria-hidden="true"><svg viewBox="0 0 240 180"><path d="M22 130H75V86H125V42H178V86H218"/><path d="M22 130V160H125V130H178V160H218"/><circle cx="22" cy="130" r="8"/><circle cx="125" cy="42" r="11"/><circle cx="218" cy="86" r="8"/><circle class="research-mark-pulse" cx="125" cy="42" r="21"/></svg></div>`
      : `<div class="research-mark-letter" aria-hidden="true">${index === 1 ? "SL" : "RL"}</div>`;
    const caseLink = entry.id === "battery-soc-kan"
      ? `<button class="research-case-link" type="button" data-open-project="battery-soc-kan">Open the full case study <span aria-hidden="true">↗</span></button>`
      : "";
    return `<article class="research-story${featured ? " research-story-featured" : ""}" id="research-${escapeHTML(entry.id || "battery-soc-kan")}">
      ${mark}
      <div class="research-story-body">
        <header class="research-story-header"><div><p class="research-org">${escapeHTML(entry.organization)}</p><h3>${escapeHTML(entry.title)}</h3></div><span class="research-date">${escapeHTML(entry.date)}</span></header>
        <div class="research-question"><span class="mono-label">QUESTION</span><p>${escapeHTML(entry.question || entry.description)}</p></div>
        <div class="research-detail-grid"><div><span class="mono-label">METHOD</span><p>${escapeHTML(entry.method || entry.description)}</p></div><div><span class="mono-label">MY CONTRIBUTION</span><p>${escapeHTML(entry.contribution || entry.description)}</p></div></div>
        <footer class="research-story-footer"><span>${escapeHTML(entry.supervisor || "")}</span><span class="research-status">${escapeHTML(entry.status || "")}</span>${caseLink}</footer>
      </div>
    </article>`;
  }).join("");
}
function renderManuscript(manuscript) {
  $("#manuscript-note").innerHTML = `<div class="mono-label">MANUSCRIPT · ${escapeHTML(manuscript.status)}</div><div><h3>${escapeHTML(manuscript.title)}</h3><p>${escapeHTML(manuscript.authors)}</p></div>`;
}

function renderAbilities(groups, projects) {
  const targets = $("#ability-groups");
  const projectById = new Map(projects.map((project) => [project.id, project]));
  targets.innerHTML = (groups || []).map((group, index) => `
    <article class="ability-group">
      <span class="ability-number">0${index + 1}</span><div class="ability-copy"><h3>${escapeHTML(group.title)}</h3><p>${escapeHTML(group.description)}</p><div class="ability-tools">${group.tools.map((tool) => `<span>${escapeHTML(tool)}</span>`).join("")}</div><div class="ability-evidence"><span class="mono-label">IN PRACTICE</span>${group.evidence.map((item) => projectById.has(item.projectId) ? `<button type="button" data-open-project="${escapeHTML(item.projectId)}">${escapeHTML(item.label)} <span aria-hidden="true">↗</span></button>` : item.researchId ? `<a href="#research-${escapeHTML(item.researchId)}">${escapeHTML(item.label)} <span aria-hidden="true">↗</span></a>` : "").join("")}</div></div>
    </article>`).join("");
}

let certificateRail = null;

function setCertificatePause(reason, active) {
  if (!certificateRail) return;
  if (active) certificateRail.pauseReasons.add(reason);
  else certificateRail.pauseReasons.delete(reason);
  certificateRail.reconcile();
}

function openProject(project) {
  const dialog = $("#case-dialog");
  const sections = (project.sections || []).map((section) => `<section class="dialog-section"><h3>${escapeHTML(section.title)}</h3><p>${escapeHTML(section.text)}</p></section>`).join("");
  $("#dialog-content").innerHTML = `
    <p class="dialog-kicker">${escapeHTML(project.kind)} · Case study</p>
    <h2 id="case-title">${escapeHTML(project.title)}</h2>
    <p class="dialog-lede">${escapeHTML(project.lede || project.summary)}</p>
    <div class="dialog-specs">${(project.tags || []).map((tag) => `<span>${escapeHTML(tag)}</span>`).join("")}</div>
    <div class="dialog-sections">${sections}</div>`;
  dialog.setAttribute("aria-labelledby", "case-title");
  dialog.removeAttribute("aria-label");
  setCertificatePause("modal", true);
  if (!dialog.open) dialog.showModal();
}

function setupProjectDialog(projects) {
  const byId = new Map(projects.map((project) => [project.id, project]));
  document.addEventListener("click", (event) => {
    const opener = event.target.closest("[data-open-project]");
    if (opener) {
      const project = byId.get(opener.dataset.openProject);
      if (project) openProject(project);
    }
  });
  for (const dialogId of ["case-dialog", "certificate-dialog"]) {
    const dialog = document.getElementById(dialogId);
    const fallbackLabel = dialog.getAttribute("aria-label");
    $(".dialog-close", dialog).addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      dialog.removeAttribute("aria-labelledby");
      if (fallbackLabel) dialog.setAttribute("aria-label", fallbackLabel);
      setCertificatePause("modal", $$("dialog[open]").length > 0);
    });
  }
}

const fallbackCertificates = [
  { title: "Neural Networks and Deep Learning", issuer: "DeepLearning.AI via Coursera", date: "2022-12-18", credentialId: "6LE3EBQAFJX8", verifyUrl: "https://www.coursera.org/account/accomplishments/verify/6LE3EBQAFJX8", mark: "NN", assetType: "certificatePreview" },
  { title: "Improving Deep Neural Networks: Hyperparameter Tuning, Regularization and Optimization", issuer: "DeepLearning.AI via Coursera", date: "2023-08-10", credentialId: "5MNHTKYGMHLZ", verifyUrl: "https://www.coursera.org/account/accomplishments/verify/5MNHTKYGMHLZ", mark: "NN", assetType: "certificatePreview" },
  { title: "Structuring Machine Learning Projects", issuer: "DeepLearning.AI via Coursera", date: "2023-08-07", credentialId: "BX9TGB2ENPVN", verifyUrl: "https://www.coursera.org/account/accomplishments/verify/BX9TGB2ENPVN", mark: "ML", assetType: "certificatePreview" },
  { title: "Sequence Models", issuer: "DeepLearning.AI via Coursera", date: "2023-07-29", credentialId: "Q8MYXKQU3G2F", verifyUrl: "https://www.coursera.org/account/accomplishments/verify/Q8MYXKQU3G2F", mark: "SEQ", assetType: "certificatePreview" },
  { title: "Convolutional Neural Networks", issuer: "DeepLearning.AI via Coursera", date: "2023-08-18", credentialId: "TWUVVGKHVCZF", verifyUrl: "https://www.coursera.org/account/accomplishments/verify/TWUVVGKHVCZF", mark: "CNN", assetType: "certificatePreview" },
  { title: "AI for Medical Diagnosis", issuer: "DeepLearning.AI via Coursera", date: "2024-09-16", credentialId: "YW7RXEACR9UZ", verifyUrl: "https://www.coursera.org/account/accomplishments/verify/YW7RXEACR9UZ", mark: "AI", assetType: "certificatePreview" },
  { title: "Introduction to Deep Learning with PyTorch", issuer: "DataCamp", date: "2024-08-30", credentialId: "20d7211e952506c54c8e2cf46189e4e4354aa51d", verifyUrl: "https://www.datacamp.com/completed/statement-of-accomplishment/course/20d7211e952506c54c8e2cf46189e4e4354aa51d", mark: "PT", assetType: "shareBadge" }
];

function readableCertificateDate(value = "") {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));
}

function certificateCard(certificate, index) {
  const badge = certificate.assetType === "shareBadge";
  const image = certificate.image ? `<img src="${escapeHTML(certificate.image)}" alt="${escapeHTML(certificate.title)} ${badge ? "course badge" : "certificate"}" loading="lazy">` : "";
  const badgeLabel = badge ? "<span class=\"cert-asset-label\">Course badge</span>" : "";
  return `<li class="cert-card"><button class="cert-card-button" type="button" data-certificate-index="${index}" aria-label="Preview ${escapeHTML(certificate.title)}${badge ? " course badge" : " certificate"}">
    <span class="cert-thumb">${image}${badgeLabel}<span class="cert-placeholder" ${certificate.image ? "hidden" : ""}><span>Credential / ${String(index + 1).padStart(2, "0")}</span><strong>${escapeHTML(certificate.mark || "CERT")}</strong><span>Preview available from issuer</span></span></span>
    <span class="cert-info"><strong>${escapeHTML(certificate.title)}</strong><span class="cert-issuer">${escapeHTML(certificate.issuer)}</span><span class="cert-date">${escapeHTML(readableCertificateDate(certificate.date))}</span></span>
  </button></li>`;
}

function openCertificate(certificate) {
  const dialog = $("#certificate-dialog");
  const badge = certificate.assetType === "shareBadge";
  const badgeLabel = badge ? "<p class=\"certificate-asset-label\">Course badge</p>" : "";
  const imageMarkup = certificate.image ? `<img src="${escapeHTML(certificate.image)}" alt="${escapeHTML(certificate.title)} ${badge ? "course badge" : "certificate"} preview">` : `<div class="cert-placeholder"><span>Credential preview</span><strong>${escapeHTML(certificate.mark || "CERT")}</strong><span>Certificate image not supplied</span></div>`;
  const links = [
    certificate.pdf ? `<a href="${escapeHTML(certificate.pdf)}" download>Download PDF</a>` : "",
    certificate.image ? `<a href="${escapeHTML(certificate.image)}" download>Download image</a>` : "",
    certificate.verifyUrl ? `<a href="${escapeHTML(certificate.verifyUrl)}" target="_blank" rel="noreferrer">Verify with issuer ↗</a>` : ""
  ].filter(Boolean).join("");
  $("#certificate-preview").innerHTML = `${badgeLabel}${imageMarkup}<h2 id="certificate-title">${escapeHTML(certificate.title)}</h2><p>${escapeHTML(certificate.issuer)}${certificate.date ? ` · ${escapeHTML(readableCertificateDate(certificate.date))}` : ""}</p>${certificate.credentialId ? `<p>Credential ID: ${escapeHTML(certificate.credentialId)}</p>` : ""}<div class="certificate-preview-actions">${links}</div>`;
  const image = $("#certificate-preview img");
  if (image) image.addEventListener("error", () => {
    image.replaceWith(Object.assign(document.createElement("p"), { textContent: "Certificate preview image could not be loaded." }));
  }, { once: true });
  dialog.setAttribute("aria-labelledby", "certificate-title");
  dialog.removeAttribute("aria-label");
  setCertificatePause("modal", true);
  if (!dialog.open) dialog.showModal();
}

function normalizeRailPosition(scrollLeft, start, cycleWidth) {
  if (!(cycleWidth > 0)) return scrollLeft;
  const withinCycle = ((scrollLeft - start) % cycleWidth + cycleWidth) % cycleWidth;
  return start + withinCycle;
}

function advanceRailPosition(scrollLeft, direction, step, start, cycleWidth) {
  if (!(cycleWidth > 0)) return scrollLeft;
  const destination = scrollLeft + direction * step;
  if (destination < start - cycleWidth || destination >= start + cycleWidth * 2) return normalizeRailPosition(destination, start, cycleWidth);
  return destination;
}

function certificateAtIndex(index, certificates) {
  const position = Number(index);
  return Number.isInteger(position) ? certificates[position] || null : null;
}

function shouldAnimateCertificateRail({ reducedMotion, explicitMotionOptIn, userPaused, pauseReasons }) {
  return !userPaused && pauseReasons.size === 0 && (!reducedMotion || explicitMotionOptIn);
}

function setupCertificateCarousel(certificates) {
  const track = $("#cert-track");
  const section = $("#certificates");
  const toggle = $("#cert-toggle");
  const status = $("#cert-motion-status");
  const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const originals = certificates.map(certificateCard);
  track.innerHTML = originals.join("");
  const firstOriginals = [...track.children];
  if (firstOriginals.length > 1) {
    const before = document.createDocumentFragment();
    firstOriginals.slice(-firstOriginals.length).forEach((card) => before.append(card.cloneNode(true)));
    track.prepend(before);
    const after = document.createDocumentFragment();
    firstOriginals.forEach((card) => after.append(card.cloneNode(true)));
    track.append(after);
    [...track.children].forEach((card, index) => {
      if (index >= certificates.length && index < certificates.length * 2) return;
      card.classList.add("is-clone");
      card.setAttribute("aria-hidden", "true");
      card.querySelectorAll("button, a, [tabindex]").forEach((item) => item.setAttribute("tabindex", "-1"));
    });
  }
  const firstOriginal = track.children[certificates.length] || track.firstElementChild;
  const firstAppended = track.children[certificates.length * 2] || null;
  let originStart = 0;
  let cycleWidth = 0;
  let manualScrollTimer = 0;
  let touchResumeTimer = 0;
  let frameId = 0;
  let previousFrame = 0;
  let autoWriteUntil = 0;
  const stepSize = () => Math.max(220, ($(".cert-card", track)?.getBoundingClientRect().width || 280) + 13);
  const measure = (preserve = true) => {
    const oldStart = originStart;
    const oldWidth = cycleWidth;
    const progress = preserve && oldWidth ? ((track.scrollLeft - oldStart) / oldWidth) : 0;
    const trackLeft = track.getBoundingClientRect().left;
    originStart = firstOriginal ? firstOriginal.getBoundingClientRect().left - trackLeft + track.scrollLeft : 0;
    cycleWidth = firstAppended ? firstAppended.getBoundingClientRect().left - trackLeft + track.scrollLeft - originStart : 0;
    if (oldWidth && cycleWidth) track.scrollLeft = originStart + ((progress % 1 + 1) % 1) * cycleWidth;
    else track.scrollLeft = originStart;
  };
  const initialPauseReasons = [];
  if (document.hidden) initialPauseReasons.push("hidden");
  if ($("dialog[open]")) initialPauseReasons.push("modal");
  if (section.matches(":hover")) initialPauseReasons.push("hover");
  if (section.contains(document.activeElement)) initialPauseReasons.push("focus");
  const state = {
    pauseReasons: new Set(initialPauseReasons),
    reducedMotion: reduceQuery.matches,
    explicitMotionOptIn: false,
    userPaused: reduceQuery.matches,
    manualChoice: false,
    reconcile: null
  };
  const announceState = () => {
    toggle.textContent = state.userPaused ? "Resume" : "Pause";
    toggle.setAttribute("aria-label", state.userPaused ? "Start automatic certificate carousel" : "Pause automatic certificate carousel");
    if (state.userPaused) status.textContent = state.reducedMotion && !state.explicitMotionOptIn ? "Reduced motion is on. Carousel is stationary; manual navigation still wraps." : "Carousel paused. Use the arrows or swipe to browse.";
    else if (state.pauseReasons.has("hover")) status.textContent = "Carousel paused while the pointer is over the credentials.";
    else if (state.pauseReasons.has("focus")) status.textContent = "Carousel paused while the credentials are focused.";
    else if (state.pauseReasons.has("touch")) status.textContent = "Carousel paused during touch interaction.";
    else if (state.pauseReasons.has("manual")) status.textContent = "Carousel paused during manual navigation.";
    else if (state.pauseReasons.has("modal")) status.textContent = "Carousel paused while a preview is open.";
    else if (state.pauseReasons.has("hidden")) status.textContent = "Carousel paused while this page is hidden.";
    else status.textContent = "Carousel moving. Hover, focus, or open a preview to pause.";
  };
  const stopFrame = () => {
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
    previousFrame = 0;
  };
  const tick = (time) => {
    frameId = 0;
    if (!shouldAnimateCertificateRail(state) || !cycleWidth) return;
    if (previousFrame) {
      const elapsed = Math.min(50, time - previousFrame);
      track.scrollLeft += elapsed * 0.022;
      autoWriteUntil = time + 45;
      if (track.scrollLeft >= originStart + cycleWidth) track.scrollLeft = normalizeRailPosition(track.scrollLeft, originStart, cycleWidth);
    }
    previousFrame = time;
    frameId = requestAnimationFrame(tick);
  };
  state.reconcile = () => {
    announceState();
    if (shouldAnimateCertificateRail(state) && !frameId) frameId = requestAnimationFrame(tick);
    else if (!shouldAnimateCertificateRail(state)) stopFrame();
  };
  certificateRail = state;
  measure(false);
  state.reconcile();
  const handleResize = () => {
    measure(true);
    state.reconcile();
  };
  if ("ResizeObserver" in window) {
    state.resizeObserver = new ResizeObserver(handleResize);
    state.resizeObserver.observe(section);
  } else window.addEventListener("resize", handleResize);

  track.addEventListener("click", (event) => {
    const card = event.target.closest("[data-certificate-index]");
    if (card) {
      const certificate = certificateAtIndex(card.dataset.certificateIndex, certificates);
      if (certificate) {
        if (card.closest(".is-clone")) {
          const original = [...track.children].slice(certificates.length, certificates.length * 2)
            .find((item) => Number(item.querySelector("[data-certificate-index]")?.dataset.certificateIndex) === Number(card.dataset.certificateIndex));
          original?.querySelector(".cert-card-button")?.focus({ preventScroll: true });
        }
        openCertificate(certificate);
      }
    }
  });
  track.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    scrollByCard(event.key === "ArrowRight" ? 1 : -1);
  });
  let manualTarget = null;
  const scrollByCard = (direction) => {
    const current = manualTarget ?? normalizeRailPosition(track.scrollLeft, originStart, cycleWidth);
    const destination = advanceRailPosition(current, direction, stepSize(), originStart, cycleWidth);
    manualTarget = destination;
    state.pauseReasons.add("manual");
    state.reconcile();
    track.scrollTo({ left: destination, behavior: state.reducedMotion ? "auto" : "smooth" });
    window.clearTimeout(manualScrollTimer);
    manualScrollTimer = window.setTimeout(() => {
      track.scrollLeft = normalizeRailPosition(track.scrollLeft, originStart, cycleWidth);
      manualTarget = null;
      state.pauseReasons.delete("manual");
      state.reconcile();
    }, state.reducedMotion ? 0 : 480);
  };
  $("#cert-prev").addEventListener("click", () => scrollByCard(-1));
  $("#cert-next").addEventListener("click", () => scrollByCard(1));
  toggle.addEventListener("click", () => {
    state.manualChoice = true;
    state.userPaused = !state.userPaused;
    state.explicitMotionOptIn = !state.userPaused && state.reducedMotion;
    state.reconcile();
  });
  reduceQuery.addEventListener("change", (event) => {
    state.reducedMotion = event.matches;
    if (!state.manualChoice) state.userPaused = event.matches;
    state.explicitMotionOptIn = state.manualChoice && !state.userPaused && event.matches;
    state.reconcile();
  });
  section.addEventListener("pointerenter", () => setCertificatePause("hover", true));
  section.addEventListener("pointerleave", () => setCertificatePause("hover", false));
  section.addEventListener("focusin", () => setCertificatePause("focus", true));
  section.addEventListener("focusout", (event) => {
    if (!section.contains(event.relatedTarget)) setCertificatePause("focus", false);
  });
  track.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch") return;
    setCertificatePause("touch", true);
  });
  const resumeAfterTouch = () => {
    window.clearTimeout(touchResumeTimer);
    touchResumeTimer = window.setTimeout(() => setCertificatePause("touch", false), 1400);
  };
  track.addEventListener("pointerup", resumeAfterTouch);
  track.addEventListener("pointercancel", resumeAfterTouch);
  document.addEventListener("visibilitychange", () => setCertificatePause("hidden", document.hidden));
  track.addEventListener("scroll", () => {
    if (performance.now() < autoWriteUntil || state.pauseReasons.has("manual")) return;
    window.clearTimeout(manualScrollTimer);
    manualScrollTimer = window.setTimeout(() => {
      track.scrollLeft = normalizeRailPosition(track.scrollLeft, originStart, cycleWidth);
      manualTarget = null;
    }, 180);
  }, { passive: true });
  track.addEventListener("load", (event) => {
    if (event.target instanceof HTMLImageElement) event.target.closest(".cert-thumb")?.querySelector(".cert-placeholder")?.setAttribute("hidden", "");
  }, true);
  track.addEventListener("error", (event) => {
    if (event.target instanceof HTMLImageElement) {
      event.target.closest(".cert-thumb")?.querySelector(".cert-placeholder")?.removeAttribute("hidden");
      event.target.remove();
    }
  }, true);
}

const requests = {
  en: "When an invoice arrives, check its amount. If it is over $5,000, send it to a manager; otherwise approve it.",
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

function setupNavigation() {
  const toggle = $(".menu-toggle");
  const nav = $("#site-nav");
  const setOpen = (isOpen) => {
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    nav.classList.toggle("is-open", isOpen);
  };
  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
}

function setupReveals() {
  if (!("IntersectionObserver" in window)) return;
  const revealTargets = $("main");
  const targets = $$(".section-heading, .intro-statement, .project-card, .research-story, .manuscript-note, .detail-block, .cert-card, .contact-card", revealTargets);
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -35px 0px" });
  targets.forEach((target) => {
    target.classList.add("reveal-ready");
    observer.observe(target);
  });
}

async function loadCertificates(fallback) {
  try {
    const response = await fetch(CERTIFICATE_URL);
    if (!response.ok) return fallback;
    const payload = await response.json();
    if (!Array.isArray(payload.certificates) || payload.certificates.length === 0) return fallback;
    return payload.certificates;
  } catch {
    return fallback;
  }
}


const themeChoices = new Set(["system", "light", "dark"]);

function setupTheme() {
  const root = document.documentElement;
  const control = $("#theme-choice");
  const meta = $("meta[name='theme-color']");
  const systemQuery = window.matchMedia("(prefers-color-scheme: dark)");
  let preference = themeChoices.has(root.dataset.theme) ? root.dataset.theme : "system";
  const apply = () => {
    root.dataset.theme = preference;
    root.style.colorScheme = preference === "system" ? "light dark" : preference;
    control.value = preference;
    const dark = preference === "dark" || (preference === "system" && systemQuery.matches);
    meta?.setAttribute("content", dark ? "#111719" : "#f3f1e9");
  };
  control.addEventListener("change", () => {
    preference = themeChoices.has(control.value) ? control.value : "system";
    apply();
    try { window.localStorage.setItem("hosseini-theme", preference); } catch {}
  });
  systemQuery.addEventListener("change", () => {
    if (preference === "system") apply();
  });
  apply();
}

async function init() {
  setupTheme();
  setupFlowDemo();
  setupChart();
  setupNavigation();
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`Portfolio data returned ${response.status}`);
    const data = await response.json();
    renderProjects(data.projects);
    renderDataList(data.experience || [], "experience-list");
    renderDataList(data.education || [], "education-list");
    renderDataList(data.teaching || [], "teaching-list");
    renderDataList(data.honors || [], "honors-list", false);
    renderDataList(data.tests || [], "tests-list", false);
    renderResearch(data.research || []);
    renderManuscript(data.manuscript);
    renderAbilities(data.technicalAbilities || [], data.projects || []);
    setupProjectDialog(data.projects || []);
    const certificates = await loadCertificates(data.certificates || fallbackCertificates);
    setupCertificateCarousel(certificates);
    setupReveals();
  } catch (error) {
    const message = document.createElement("p");
    message.className = "load-error";
    message.textContent = "Portfolio details could not load. Please refresh or use the contact links below.";
    $("#project-grid").append(message);
    console.error("Portfolio data could not be loaded:", error);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const year = new Date().getFullYear();
  $("#year").textContent = String(year);
  init();
});
