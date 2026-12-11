// mobile.js: phone-only UI (720px and below). Desktop stays exactly as it is.
//   1) bottom navigation bar with a big "Ask AI" button in the middle
//   2) a "CV" button in the top bar (the menu button is hidden on phones)
//   3) pagination dots under every swipe row
//   4) re-fan the project cards when the screen size changes
(() => {
  const PHONE = window.matchMedia("(max-width:720px)");

  // ---------- 1. bottom navigation ----------
  const icons = {
    home: '<path d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
    work: '<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M3.5 12.5h17"/>',
    exp: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    mail: '<rect x="3.5" y="6" width="17" height="12.5" rx="2"/><path d="m4 7 8 6 8-6"/>',
  };
  const svg = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const item = (id, label, icon) => `<a href="#${id}" data-sec="${id}"><span class="ico">${svg(icon)}</span><span>${label}</span></a>`;

  const nav = document.createElement("nav");
  nav.className = "bnav";
  nav.setAttribute("aria-label", "Sections");
  nav.innerHTML =
    item("home", "Home", icons.home) +
    item("projects", "Projects", icons.work) + `
    <button type="button" class="ai" aria-label="Ask my AI assistant">
      <span class="ai-tip">Ask me about Shoaib</span>
      <span class="ai-face"><svg viewBox="0 0 40 40" aria-hidden="true">
        <line x1="20" y1="9" x2="20" y2="5" stroke="#cbd5e1" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="20" cy="4" r="2" fill="#f5a524"/>
        <rect x="6" y="9" width="28" height="22" rx="10" fill="#f8fafc"/>
        <rect x="10" y="13" width="20" height="13" rx="6" fill="#061633"/>
        <rect class="eye" x="14" y="16" width="3.5" height="5" rx="1.75" fill="#22c55e"/>
        <rect class="eye" x="22.5" y="16" width="3.5" height="5" rx="1.75" fill="#22c55e"/>
        <path d="M16.5 23 Q20 25.5 23.5 23" fill="none" stroke="#22c55e" stroke-width="1.6" stroke-linecap="round"/>
      </svg></span>
      <span>Ask AI</span>
    </button>` +
    item("experience", "Experience", icons.exp) +
    item("contact", "Contact", icons.mail);
  document.body.appendChild(nav);

  nav.querySelector(".ai").addEventListener("click", e => {
    e.stopPropagation();            // otherwise the "click outside closes the chat" rule closes it again
    if (typeof openChat === "function") openChat();
  });

  // highlight the bar item for the section on screen
  const SECTION_TO_ITEM = { home: "home", about: "home", projects: "projects", experience: "experience",
                            education: "experience", skills: "experience", contact: "contact" };
  const barLinks = [...nav.querySelectorAll("a[data-sec]")];
  const setActive = id => barLinks.forEach(a => a.classList.toggle("on", a.dataset.sec === id));
  setActive("home");
  const spy = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting && SECTION_TO_ITEM[e.target.id]) setActive(SECTION_TO_ITEM[e.target.id]);
  }), { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach(s => spy.observe(s));

  // ---------- 2. "CV" button in the top bar ----------
  // (live.js later points every link ending in Shoaib_Hassan_CV.pdf to the newest uploaded CV)
  const inner = document.querySelector(".nav-inner");
  if (inner && !inner.querySelector(".m-cv")) {
    const cv = document.createElement("a");
    cv.className = "m-cv";
    cv.setAttribute("href", "Shoaib_Hassan_CV.pdf");
    cv.target = "_blank";
    cv.rel = "noopener";
    cv.textContent = "CV ↓";
    inner.appendChild(cv);
  }

  // ---------- 3. pagination dots under every swipe row ----------
  function addDots(row) {
    const dots = document.createElement("div");
    dots.className = "dots";
    row.insertAdjacentElement("afterend", dots);
    const items = () => [...row.children].filter(el => getComputedStyle(el).display !== "none");

    function update() {
      const list = items();
      if (!list.length) return;
      const left = row.scrollLeft;
      const max = row.scrollWidth - row.clientWidth;
      let active = 0;
      if (left >= max - 4) active = list.length - 1;
      else {
        let bestDist = Infinity;
        list.forEach((el, i) => {
          const d = Math.abs(el.offsetLeft - list[0].offsetLeft - left);
          if (d < bestDist) { bestDist = d; active = i; }
        });
      }
      [...dots.children].forEach((b, i) => b.classList.toggle("on", i === active));
    }
    function build() {
      const n = items().length;
      dots.innerHTML = n > 1
        ? Array.from({ length: n }, (_, i) => `<button type="button" aria-label="Go to item ${i + 1}" data-i="${i}"></button>`).join("")
        : "";
      update();
    }

    row.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
    dots.addEventListener("click", e => {
      const b = e.target.closest("button[data-i]");
      if (!b) return;
      const list = items();
      row.scrollTo({ left: list[+b.dataset.i].offsetLeft - list[0].offsetLeft, behavior: "smooth" });
    });
    new MutationObserver(build).observe(row, { childList: true });   // certificates and skills can arrive later
    build();
  }
  document.querySelectorAll(".rail, .journey").forEach(addDots);

  // ---------- 4. fan or straighten the project cards when the screen size changes ----------
  PHONE.addEventListener("change", () => { if (typeof layout === "function") layout(); });
})();
