// viewer.js: opens project demos (and the CV on desktop) in a window on this page
// instead of a new browser tab. "Open in new tab" is always there as a fallback.
(() => {
  const PHONE = window.matchMedia("(max-width:720px)");

  // ---------- the window ----------
  const box = document.createElement("div");
  box.className = "viewer";
  box.hidden = true;
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-labelledby", "viewer-title");
  box.innerHTML = `
    <div class="viewer-box">
      <div class="viewer-head">
        <span class="viewer-ico" aria-hidden="true"></span>
        <div class="viewer-text"><b id="viewer-title"></b><span id="viewer-sub"></span></div>
        <a class="viewer-open" target="_blank" rel="noopener">Open in new tab ↗</a>
        <button class="viewer-close" type="button" aria-label="Close">✕</button>
      </div>
      <div class="viewer-body">
        <div class="viewer-loading"><span class="typing"><i></i><i></i><i></i></span><p></p></div>
        <iframe title="Preview" allow="clipboard-write; fullscreen"></iframe>
      </div>
    </div>`;
  document.body.appendChild(box);

  const frame = box.querySelector("iframe");
  const loading = box.querySelector(".viewer-loading");
  let lastFocus = null;

  function open({ url, title, sub, abbr }) {
    let src = url;
    const streamlit = /\.streamlit\.app/i.test(url);
    if (streamlit) src += (src.includes("?") ? "&" : "?") + "embed=true";   // Streamlit's embed mode

    box.querySelector(".viewer-ico").textContent = abbr;
    box.querySelector("#viewer-title").textContent = title;
    box.querySelector("#viewer-sub").textContent = sub || "";
    box.querySelector(".viewer-open").href = url;
    loading.querySelector("p").textContent = streamlit
      ? "Waking up the app… free Streamlit apps sleep, so the first load can take up to a minute."
      : "Loading… if it stays blank, use “Open in new tab”.";
    loading.hidden = false;

    frame.title = title;
    frame.src = src;
    lastFocus = document.activeElement;
    box.hidden = false;
    document.body.style.overflow = "hidden";
    box.querySelector(".viewer-close").focus();
  }

  function close() {
    if (box.hidden) return;
    box.hidden = true;
    frame.src = "about:blank";               // stops the page (and any sound) inside
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }

  frame.addEventListener("load", () => { if (frame.src !== "about:blank") loading.hidden = true; });
  box.querySelector(".viewer-close").addEventListener("click", close);
  box.addEventListener("click", e => { if (e.target === box) close(); });      // click outside the window
  addEventListener("keydown", e => { if (e.key === "Escape") close(); });

  // ---------- which clicks open the window ----------
  const initials = t => t.replace(/[^A-Za-z0-9 ]/g, " ").trim().split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();

  // sites that refuse to open inside another page: they always open in a new tab
  //   - GitHub and LinkedIn block it for everyone
  //   - LedgerLite blocks it on purpose (clickjacking protection, and its login needs its own tab)
  const NO_EMBED = /github\.com|linkedin\.com|ledgerlite-business-demo\.vercel\.app/i;
  const canEmbed = url => !NO_EMBED.test(url);

  document.addEventListener("click", e => {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;   // ctrl-click = new tab as usual

    // project picture or its "Live demo" button
    const card = e.target.closest(".pcard");
    if (card && (e.target.closest(".media") || e.target.closest("a.btn-primary"))) {
      const live = card.querySelector("a.btn-primary");
      if (!live) return;
      if (!canEmbed(live.href)) {
        // the picture is not a link, so open the new tab for it; the "Live demo" link does that by itself
        if (e.target.closest(".media")) { e.preventDefault(); window.open(live.href, "_blank", "noopener"); }
        return;
      }
      e.preventDefault();
      const title = card.querySelector("h3")?.textContent || "Project";
      open({ url: live.href, title, sub: card.querySelector(".p-tag")?.textContent || "", abbr: initials(title) });
      return;
    }

    // CV links (desktop only: phones cannot show a PDF inside a page)
    const cv = e.target.closest('a[href*="Shoaib_Hassan_CV"]');
    if (cv && !PHONE.matches) {
      e.preventDefault();
      open({ url: cv.href, title: "Shoaib Hassan · CV", sub: "Résumé (PDF)", abbr: "CV" });
    }
  });
})();
