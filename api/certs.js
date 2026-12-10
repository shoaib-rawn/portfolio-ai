// /api/certs
//   GET                          → certificates marked visible (public)
//   GET  + x-admin-password      → all certificates, including hidden ones
//   POST + x-admin-password      → { action: "add" | "toggle" | "delete", ... }
const crypto = require("crypto");
const { neon } = require("@neondatabase/serverless");
const { put, del } = require("@vercel/blob");

const sql = neon(process.env.DATABASE_URL || process.env.POSTGRES_URL);

let tableReady = false;
async function ensureTable() {
  if (tableReady) return;
  await sql`CREATE TABLE IF NOT EXISTS certificates (
    id          SERIAL PRIMARY KEY,
    type        TEXT NOT NULL,
    title       TEXT NOT NULL,
    org         TEXT NOT NULL,
    date_text   TEXT NOT NULL,
    img         TEXT,
    verify      TEXT,
    visible     BOOLEAN NOT NULL DEFAULT true,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
  )`;
  tableReady = true;
}

// compare passwords in constant time
function passwordOk(given) {
  const real = process.env.ADMIN_PASSWORD || "";
  if (!real || !given) return false;
  const a = crypto.createHash("sha256").update(String(given)).digest();
  const b = crypto.createHash("sha256").update(real).digest();
  return crypto.timingSafeEqual(a, b);
}

const clean = (v, max) => String(v || "").trim().slice(0, max);
const mark = title => "~/" + title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 16);
const toCard = r => ({ id: r.id, type: r.type, title: r.title, org: r.org, date: r.date_text,
                       img: r.img, verify: r.verify, visible: r.visible, mark: mark(r.title) });

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    await ensureTable();
    const given = req.headers["x-admin-password"];

    if (req.method === "GET") {
      if (given) {
        if (!passwordOk(given)) return res.status(401).json({ error: "Wrong password." });
        const rows = await sql`SELECT * FROM certificates ORDER BY created_at DESC`;
        return res.status(200).json(rows.map(toCard));
      }
      const rows = await sql`SELECT * FROM certificates WHERE visible ORDER BY created_at DESC`;
      return res.status(200).json(rows.map(toCard));
    }

    if (req.method !== "POST") return res.status(405).json({ error: "Use GET or POST." });
    if (!passwordOk(given)) return res.status(401).json({ error: "Wrong password." });

    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});

    if (body.action === "add") {
      const type = clean(body.type, 40) || "certificate";
      const title = clean(body.title, 120), org = clean(body.org, 120), date = clean(body.date, 40);
      const verify = clean(body.verify, 300);
      if (!title || !org || !date) return res.status(400).json({ error: "Title, organisation and date are required." });
      if (verify && !/^https:\/\/[^\s"'<>]+$/.test(verify)) return res.status(400).json({ error: "The verify link must start with https://" });

      let img = null;
      if (body.image) {
        const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(body.image);
        if (!m) return res.status(400).json({ error: "The picture must be JPG, PNG or WebP." });
        const buf = Buffer.from(m[2], "base64");
        if (buf.length > 3 * 1024 * 1024) return res.status(400).json({ error: "The picture is too large (max 3 MB)." });
        const ext = m[1] === "jpeg" ? "jpg" : m[1];
        const blob = await put(`certs/cert.${ext}`, buf, { access: "public", contentType: `image/${m[1]}`, addRandomSuffix: true });
        img = blob.url;
      }

      const rows = await sql`
        INSERT INTO certificates (type, title, org, date_text, img, verify, visible)
        VALUES (${type}, ${title}, ${org}, ${date}, ${img}, ${verify || null}, ${body.visible !== false})
        RETURNING *`;
      return res.status(200).json(toCard(rows[0]));
    }

    const id = Number.parseInt(body.id, 10);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Missing certificate id." });

    if (body.action === "toggle") {
      const rows = await sql`UPDATE certificates SET visible = NOT visible WHERE id = ${id} RETURNING *`;
      if (!rows.length) return res.status(404).json({ error: "Certificate not found." });
      return res.status(200).json(toCard(rows[0]));
    }

    if (body.action === "delete") {
      const rows = await sql`DELETE FROM certificates WHERE id = ${id} RETURNING img`;
      if (!rows.length) return res.status(404).json({ error: "Certificate not found." });
      if (rows[0].img) await del(rows[0].img).catch(() => {});
      return res.status(200).json({ ok: true });
    }

    return res.status(400).json({ error: "Unknown action." });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error. Check DATABASE_URL and BLOB_READ_WRITE_TOKEN in Vercel." });
  }
};
