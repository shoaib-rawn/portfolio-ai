// /api/cv: always serves the newest CV
//   GET                       → redirects to the newest CV (or the original file in the repo)
//   GET ?info=1               → { url, updated } as JSON (used by the portfolio and the admin page)
//   POST + x-admin-password   → { action: "set", file: "data:application/pdf;base64,..." } or { action: "remove" }
const crypto = require("crypto");
const { put } = require("@vercel/blob");
const { sql, UserError, removeImage } = require("../lib/admin");

const ORIGINAL = "/Shoaib_Hassan_CV.pdf";

function passwordOk(given) {
  const real = process.env.ADMIN_PASSWORD || process.env.Password || "";
  if (!real || !given) return false;
  const a = crypto.createHash("sha256").update(String(given)).digest();
  const b = crypto.createHash("sha256").update(real).digest();
  return crypto.timingSafeEqual(a, b);
}

let ready = false;
async function setup() {
  if (ready) return;
  await sql`CREATE TABLE IF NOT EXISTS files (
    key TEXT PRIMARY KEY, url TEXT NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
  ready = true;
}
async function current() {
  const [row] = await sql`SELECT url, updated_at FROM files WHERE key = 'cv'`;
  return row ? { url: row.url, updated: row.updated_at } : { url: null, updated: null };
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    await setup();

    if (req.method === "GET") {
      const cv = await current();
      if (req.query && req.query.info) return res.status(200).json(cv);
      res.statusCode = 302;
      res.setHeader("Location", cv.url || ORIGINAL);
      return res.end();
    }

    if (req.method !== "POST") return res.status(405).json({ error: "Use GET or POST." });
    if (!passwordOk(req.headers["x-admin-password"])) return res.status(401).json({ error: "Wrong password." });

    let body = req.body;
    if (typeof body === "string") { try { body = JSON.parse(body || "{}"); } catch { body = {}; } }
    body = body || {};

    if (body.action === "set") {
      const m = /^data:application\/pdf;base64,([A-Za-z0-9+/=]+)$/.exec(String(body.file || ""));
      if (!m) throw new UserError("Choose a PDF file.");
      const buf = Buffer.from(m[1], "base64");
      if (buf.length > 3 * 1024 * 1024) throw new UserError("The PDF is too large (max 3 MB).");
      if (buf.subarray(0, 4).toString() !== "%PDF") throw new UserError("That file is not a real PDF.");
      const blob = await put("cv/Shoaib_Hassan_CV.pdf", buf, { access: "public", contentType: "application/pdf", addRandomSuffix: true });
      const old = await current();
      await sql`
        INSERT INTO files (key, url) VALUES ('cv', ${blob.url})
        ON CONFLICT (key) DO UPDATE SET url = EXCLUDED.url, updated_at = now()`;
      if (old.url) await removeImage(old.url);          // delete the previous upload from Blob
      return res.status(200).json(await current());
    }

    if (body.action === "remove") {
      const old = await current();
      await sql`DELETE FROM files WHERE key = 'cv'`;
      if (old.url) await removeImage(old.url);
      return res.status(200).json({ url: null, updated: null });
    }

    throw new UserError("Unknown action.");
  } catch (err) {
    if (err instanceof UserError) return res.status(400).json({ error: err.message });
    console.error(err);
    return res.status(500).json({ error: "Server error. Check DATABASE_URL and BLOB_READ_WRITE_TOKEN in Vercel." });
  }
};
