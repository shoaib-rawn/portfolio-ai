// live.js: brings in everything saved from the admin page:
//   1) pictures for the items in data.js  2) extra projects  3) extra skills
// (Extra certificates are loaded by index.html itself.) On Live Server the requests fail quietly.
(async () => {
  const getJSON = (url, empty) => fetch(url).then(r => (r.ok ? r.json() : empty)).catch(() => empty);
  const [pictures, projects, skills] = await Promise.all([
    getJSON("/api/pictures", {}), getJSON("/api/projects", []), getJSON("/api/skills", []),
  ]);
  const pic = pictures && typeof pictures === "object" && !Array.isArray(pictures) ? pictures : {};
  const colors = ["m0", "m1", "m2", "m3", "m4", "m5", "m6"];
  let rebuild = false;

  // put a picture into a box, replacing the old one (or adding one if the old file was missing)
  function setImg(box, url, alt) {
    if (!box) return;
    let img = box.querySelector("img");
    if (!img) {
      img = document.createElement("img");
      img.alt = alt;
      box.insertBefore(img, box.querySelector(".zoom-hint"));   // keep the "view" label on top
    }
    img.src = url;
    box.classList.remove("empty");
  }

  // ----- 1. pictures for things in data.js -----
  if (pic.profile) setImg(document.querySelector(".avatar-inner"), pic.profile, "Shoaib Hassan");
  DATA.projects.forEach(p => {
    const url = pic[`project:${p.slug}`];
    if (url) { p.img = url; rebuild = true; }
  });
  document.querySelectorAll(".cert-media").forEach(box => {
    const mark = (box.querySelector(".ph")?.textContent || "").replace("~/", "");
    const url = pic[`cert:${mark}`];
    if (url) setImg(box, url, box.dataset.zoom || "Certificate");
  });
  document.querySelectorAll(".job-logo").forEach(box => {
    const url = pic[`logo:${box.querySelector("span")?.textContent || ""}`];
    if (url) setImg(box, url, "Company logo");
  });

  // ----- 2. extra projects: newest first, then the ones from data.js -----
  if (Array.isArray(projects) && projects.length) {
    DATA.projects.unshift(...projects.map(p => ({
      title: esc(p.title),
      slug: p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24),
      color: colors[p.id % colors.length],
      cats: p.cats,
      img: p.img || "",
      metric: esc(p.metric || ""),
      tag: esc(p.tag || "Project"),
      one: esc(p.one),
      points: p.points.map(esc),
      stack: p.stack.map(esc),
      live: p.live,
      code: p.code || DATA.profile.github,
    })));
    rebuild = true;

    const total = DATA.projects.length;
    const stat = document.querySelector(".stat b[data-count]");          // first stat = live projects
    if (stat) { stat.dataset.count = total; if (stat.textContent !== "0") stat.textContent = total; }
    const sub = document.querySelector("#projects .s-sub");
    if (sub) sub.textContent = `${total} live projects. Swipe a card away, or use the arrows, to see the next one.`;

    // let the chat's offline search find them too
    if (typeof LOCAL_DOCS !== "undefined") projects.forEach(p => LOCAL_DOCS.push({
      kind: "Project", line: `${p.title}: ${p.one}`,
      terms: localTokens(`project ${p.title} ${p.tag} ${p.one} ${p.points.join(" ")} ${p.stack.join(" ")} ${p.cats.join(" ")}`),
    }));
  }
  if (rebuild) {
    const active = document.querySelector(".tab.active");
    buildStack(active ? active.dataset.filter : "all");
  }

  // ----- 3. extra skills: add to an existing group, or start a new group -----
  if (Array.isArray(skills) && skills.length) {
    skills.forEach(s => {
      let group = DATA.skills.find(g => g.title.toLowerCase() === s.group.toLowerCase());
      if (!group) { group = { title: s.group, items: [] }; DATA.skills.push(group); }
      if (!group.items.some(x => x.toLowerCase() === s.name.toLowerCase())) group.items.push(s.name);
    });
    document.querySelector("#skills-grid").innerHTML = DATA.skills.map((g, i) => `
      <div class="card skill">
        <div class="skill-head"><span class="s-idx">${pad(i + 1)}</span><h3>${esc(g.title)}</h3></div>
        <div class="chips">${g.items.map(x => `<span class="chip">${esc(x)}</span>`).join("")}</div>
      </div>`).join("");

    if (typeof LOCAL_DOCS !== "undefined") skills.forEach(s => LOCAL_DOCS.push({
      kind: "Skills", line: `${s.group}: ${s.name}`, terms: localTokens(`skills ${s.group} ${s.name}`),
    }));
  }
})();

// ----- CV: point every "Resume" / "Download CV" link to the newest uploaded CV -----
(async () => {
  try {
    const r = await fetch("/api/cv?info=1");
    if (!r.ok) return;
    const cv = await r.json();
    if (cv && cv.url) document.querySelectorAll('a[href$="Shoaib_Hassan_CV.pdf"]').forEach(a => { a.href = cv.url; });
  } catch {}
})();

// ----- small screens: tuck the robot to the side while scrolling -----
(() => {
  const fab = document.getElementById("chat-fab");
  if (!fab) return;
  let timer;
  addEventListener("scroll", () => {
    if (innerWidth > 720 || fab.getAttribute("aria-expanded") === "true") return;
    fab.classList.add("tuck");
    clearTimeout(timer);
    timer = setTimeout(() => fab.classList.remove("tuck"), 700);
  }, { passive: true });
})();
