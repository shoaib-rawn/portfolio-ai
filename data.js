// Shared data: used by the page (index.html) and by the assistant (api/chat.js)
const EMAIL = "shoaibhassan533q@gmail.com";
// ---------- Demo receipt for the hero terminal ----------
const TODAY = (() => {
  const d = new Date();
  const month = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[d.getMonth()];
  return `${String(d.getDate()).padStart(2, "0")} ${month} ${d.getFullYear()}`;
})();
const RW = 38;                                                     // inner width of the receipt box
const rrow = (left, right = "") => "│ " + left + " ".repeat(RW - 2 - left.length - right.length) + right + " │";
const RTOP = "┌" + "─".repeat(12) + " NFOS RECEIPT " + "─".repeat(RW - 26) + "┐";
const RSEP = "├" + "─".repeat(RW) + "┤";
const RBOT = "└" + "─".repeat(RW) + "┘";
const DATA = {
  profile: {
    name: "Shoaib Hassan",
    headline: "Full-Stack AI Developer",
    location: "Islamabad, Pakistan",
    status: "Open to full-stack and applied AI roles",
  summary: "Builds complete web apps with Next.js, Node.js, FastAPI and PostgreSQL, then adds AI that works on real data: RAG search, tool-using agents with guardrails, and scikit-learn models that predict repair cost and SLA risk. Started with MERN and Next.js in 2024, then backend work with Node.js and FastAPI.",  email: EMAIL,
    linkedin: "https://linkedin.com/in/shoaib-hassan-056357245",
    github: "https://github.com/shoaib-rawn",
  },

    roles: ["Full-Stack AI Developer", "Full-Stack Developer", "Applied AI Engineer", "Backend Developer"],
     terminal: [
    '<span class="c-dim"># NFOS Smart Shop Assistant · CrewAI</span>',
    '<span class="c-cmd">$</span> ask "I want 2 litre coconut oil, receipt please"',
    '',
    '<span class="c-key">→ tool</span> Save Receipt',
    '<span class="c-dim">  no 2 L bottle → cheapest mix is 2 × 1 L</span>',
    `<div class="rcpt">
      <div class="rc-head"><b>NFOS · Nature's Fresh</b><span>Receipt #NF-1042 · demo</span></div>
      <div class="rc-row"><span>Customer</span><span>Ch Sahib</span></div>
      <div class="rc-row"><span>Date</span><span>${TODAY}</span></div>
      <div class="rc-sep"></div>
      <div class="rc-row"><span>Coconut Oil 1 L · 2 × 3,200</span><span>6,400</span></div>
      <div class="rc-sep"></div>
      <div class="rc-row rc-total"><span>TOTAL (Rs)</span><span>6,400</span></div>
      <div class="rc-foot">Thank you for shopping at NFOS!</div>
    </div>`,
    '<span class="c-ok">✓ guardrail</span> every rupee came from a tool',
  ],
  journey: [
    { year: "2024", role: "MERN Stack Intern", org: "Autonomy Solutions" },
    { year: "2025", role: "PSEB Bootcamp + Node.js Intern", org: "hosted by Ahamson" },
    { year: "2025", role: "Junior Full-Stack Developer", org: "Coblack Solutions" },
    { year: "2025", role: "Full Stack AI Engineer", org: "NAVTTC · NASTP Alpha" },
    { year: "2026 – now", role: "Node.js Backend Developer", org: "Logic Powered Solutions", now: true },
  ],

  marquee: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Node.js", "Express", "Python", "FastAPI", "PostgreSQL",
            "MongoDB", "SQL", "pandas", "scikit-learn", "Gemini", "Groq", "RAG", "pgvector", "ChromaDB", "CrewAI",
            "LangGraph", "Docker", "GitHub Actions", "Vercel", "Streamlit"],

  projects: [
    { title: "NFOS Smart Shop Assistant", slug: "nfos-agent", color: "m4", cats: ["agents"],
      img: "images/nfos-crewai.png", metric: "",
      tag: "AI agent · CrewAI · Real store",
      one: "Tool-using agent for an organic store in Islamabad: exact prices, bills and receipts.",
      points: ["Parsed a 10-page PDF rate list into 186 products and flagged price conflicts inside the PDF",
               "One agent chooses among 6 tools; every total is computed in Python, never by the AI",
               "Guardrail rejects any amount no tool produced; PNG receipts; cheapest bottle mix for ‘2 litres’"],
      stack: ["CrewAI", "Groq", "pandas", "pdfplumber", "Streamlit"],
      live: "https://nfos-shop-isb.streamlit.app", code: "https://github.com/shoaib-rawn/nfos-shop-assistant" },

    { title: "NFOS Customer Support", slug: "nfos-support", color: "m3", cats: ["agents"],
      img: "images/nfos-langgraph.png", metric: "",
      tag: "AI agent · LangChain + LangGraph",
      one: "The same store rebuilt as a customer-support agent with LangGraph.",
      points: ["Answers in English or Roman Urdu using prices from the real rate list",
               "Order tracking and delivery-aware bills, e.g. order NF1002 or delivery to Lahore",
               "Catalogue browser with category and in-stock filters, plus an analysis view"],
      stack: ["LangChain", "LangGraph", "Groq", "Streamlit"],
      live: "https://nfos-shop-isb-i.streamlit.app", code: "https://github.com/shoaib-rawn" },

    { title: "LedgerLite", slug: "ledgerlite", color: "m0", cats: ["fullstack"],
      img: "images/ledgerlite.png", metric: "multi-tenant · RBAC",
      tag: "Full-stack · ERP-style",
      one: "Multi-tenant accounting workspace for customers, invoices and payments.",
      points: ["Next.js UI and FastAPI REST services, scoped per organization with role-based access",
               "Safe money handling: database transactions, row locking and decimal arithmetic",
               "CSV import with preview, validation and duplicate checks; Gemini + pgvector semantic search"],
      stack: ["Next.js", "FastAPI", "PostgreSQL", "pgvector", "Gemini", "GitHub Actions"],
      live: "https://ledgerlite-business-demo.vercel.app", code: "https://github.com/shoaib-rawn/Full-stack-next-fastapi" },

    { title: "BPS-16 Exam Prep Portal", slug: "bps16-prep", color: "m1", cats: ["fullstack"],
      img: "images/bps16.png", metric: "100-MCQ timed mock exams",
      tag: "Web · EdTech",
      one: "A study dashboard for the BPS-16 Assistant Private Secretary test: timed mock exams, daily MCQs and a typing trainer.",
      points: ["Full 100-MCQ mock exams with a 90-minute timer, question palette, flags, instant scoring and subject-wise results",
               "40-day study plan with 8 MCQs a day per subject, plus six full model papers",
               "Touch-typing trainer with an on-screen keyboard, live WPM and accuracy, and secretariat letter templates"],
      stack: ["Next.js", "JavaScript", "HTML5", "CSS"],
      live: "https://bps16-secretariat-prep.vercel.app/", code: "https://github.com/shoaib-rawn" },

    { title: "NotionPK", slug: "notionpk", color: "m2", cats: ["fullstack", "rag"],
      img: "images/notionpk.png", metric: "PDF · DOCX · TXT",
      tag: "AI · Documents & KPIs",
      one: "AI document workspace with KPI reporting.",
      points: ["Extracts text from PDF, DOCX and TXT; Gemini summaries and Q&A with page citations",
               "KPI dashboard: count, total, average, min and max from source-checked values",
               "Filterable charts, source drill-downs and downloadable PDF reports"],
      stack: ["Next.js", "Gemini", "RAG", "Charts", "PDF export"],
      live: "https://notionpk.vercel.app", code: "https://github.com/shoaib-rawn/Full-stack-ai-journey-pseb-bootcamp" },

    { title: "PyBuddy", slug: "pybuddy", color: "m6", cats: ["rag"],
      img: "images/pybuddy.png", metric: "",
      tag: "AI · RAG search",
      one: "RAG assistant that answers questions from PDF and CSV files, with source citations.",
      points: ["Recursive chunking, MiniLM embeddings and a persistent ChromaDB store",
               "Hybrid search: BM25 + vector fused with reciprocal rank fusion, then cross-encoder reranking",
               "Follow-up query rewriting, safety filters, and price totals routed to Python"],
      stack: ["Python", "Streamlit", "ChromaDB", "BM25", "Cross-encoder"],
      live: "https://pybuddy-rag.streamlit.app", code: "https://github.com/shoaib-rawn" },

    { title: "PSEB Internship Tribute", slug: "pseb-tribute", color: "m5", cats: ["fullstack"],
      img: "images/tribute.png", metric: "Next.js · Tailwind CSS",
      tag: "Web · Personal",
      one: "A thank-you website for my six-month PSEB internship.",
      points: ["Journey timeline, office memories with video, and a résumé section",
               "Links to the QuickBook ERP API I worked on (FastAPI + Swagger) and an accounting guide",
               "Responsive layout that works on phones and desktops"],
      stack: ["Next.js", "Tailwind CSS", "JavaScript", "HTML5"],
      live: "https://internshipdays-wishes.vercel.app/index.html", code: "https://github.com/shoaib-rawn" },
  ],

  experience: [
    { role: "Node.js Backend Developer", company: "Logic Powered Solutions", date: "Jan 2026 – Present",
      logo: "images/logos/lp.jpg", initials: "LP",
      text: "REST APIs, PostgreSQL data models and authorization middleware; SQL for data retrieval, aggregation and validation." },
       { role: "Junior Full-Stack Developer", company: "Coblack Solutions", date: "Sep 2025 – Jan 2026 · Remote, USA",
      logo: "images/logos/cb.png", initials: "CB",
      text: "Responsive job-search and application workflows with Next.js and PostgreSQL; JWT middleware and Knex.js migrations." },
    { role: "Node.js Intern", company: "PSEB Bootcamp & Internship, hosted by Ahamson", date: "Feb 2025 – Jul 2025",
      logo: "images/logos/pseb.jpg", initials: "PSEB",
      text: "Node.js and REST API development in the Pakistan Software Export Board program." },
    { role: "MERN Stack Developer Intern", company: "Autonomy Solutions", date: "Jun 2024 – Oct 2024",
      logo: "images/logos/as.png", initials: "AS",
      text: "Built features across MongoDB, Express, React and Node.js." },
  ],

  education: [
    { type: "degree", title: "BS Computer Science", org: "University of Sargodha", date: "2024",
      img: "images/certs/uos.png", mark: "~/bs-cs" },
    { type: "certification", title: "Full Stack AI Engineer", org: "NAVTTC · conducted at NASTP Alpha", date: "Sep – Dec 2025",
      img: "images/certs/navttc.jpg", mark: "~/navttc" },
    { type: "bootcamp + internship", title: "PSEB Bootcamp + Node.js Internship", org: "Pakistan Software Export Board · hosted by Ahamson",
      date: "Feb – Jul 2025", img: "images/certs/pseb.jpg", mark: "~/pseb" },
    { type: "online course", title: "MERN Stack Development", org: "Udemy", date: "Mar 2024 – Aug 2025",
      img: "images/certs/udemy-mern.jpg", mark: "~/udemy" },
  ],

   skills: [
    { title: "Frontend", items: ["React", "Next.js", "JavaScript", "TypeScript", "HTML5", "CSS", "Tailwind CSS", "Responsive UI", "Chart.js"] },
    { title: "Backend", items: ["Node.js", "Express", "Python", "FastAPI", "REST APIs", "Serverless APIs", "JWT"] },
    { title: "Data & reporting", items: ["PostgreSQL", "SQL", "Neon", "SQLAlchemy", "Knex.js", "MongoDB", "KPI dashboards", "PDF reports", "Data validation"] },
    { title: "Applied AI (LLMs)", items: ["RAG", "Embeddings", "BM25 / hybrid search", "pgvector", "ChromaDB", "LangChain", "LangGraph", "CrewAI", "Tool calling", "Guardrails", "Gemini", "Groq"] },
    { title: "Machine learning", items: ["pandas", "NumPy", "scikit-learn", "Regression", "Classification", "Model evaluation", "matplotlib", "Streamlit"] },
    { title: "DevOps & Security", items: ["Git", "GitHub Actions", "Docker", "Vercel", "Vercel Blob", "Streamlit Cloud", "RBAC"] },
  ],
};

// Lets the server (api/chat.js) read the same data. Browsers skip this line.
if (typeof module !== "undefined") module.exports = { DATA, EMAIL };
