// lib/admin.js: shared helpers for the admin APIs (certificates, projects, skills)
const crypto = require("crypto");
const { neon } = require("@neondatabase/serverless");
const { put, del } = require("@vercel/blob");

const sql = neon(process.env.DATABASE_URL || process.env.POSTGRES_URL);

// errors the admin should see as-is (wrong input), unlike server crashes
class UserError extends Error {}

// compare passwords in constant time
function passwordOk(given) {
  const real = process.env.ADMIN_PASSWORD || process.env.Password || "";
  if (!real || !given) return false;
  const a = crypto.createHash("sha256").update(String(given)).digest();
  const b = crypto.createHash("sha256").update(real).digest();
  return crypto.timingSafeEqual(a, b);
}

const clean = (v, max) => String(v ?? "").trim().slice(0, max);
const cleanList = (v, maxItems, maxLen, sep = "\n") =>
  (Array.isArray(v) ? v : String(v ?? "").split(sep)).map(x => clean(x, maxLen)).filter(Boolean).slice(0, maxItems);
function cleanLink(v) {
  const s = clean(v, 300);
  if (!s) return null;
  if (!/^https:\/\/[^\s"'<>]+$/.test(s)) throw new UserError("Links must start with https://");
  return s;
}
const slugify = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24);
function readId(body) {
  const id = Number.parseInt(body.id, 10);
  if (!Number.isInteger(id)) throw new UserError("Missing id.");
  return id;
}

// pictures arrive as data URLs from the admin page and are stored in Vercel Blob
async function saveImage(dataUrl, folder) {
  if (!dataUrl) return null;
  const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!m) throw new UserError("The picture must be JPG, PNG or WebP.");
  const buf = Buffer.from(m[2], "base64");
  if (buf.length > 3 * 1024 * 1024) throw new UserError("The picture is too large (max 3 MB).");
  const ext = m[1] === "jpeg" ? "jpg" : m[1];
  const blob = await put(`${folder}/img.${ext}`, buf, { access: "public", contentType: `image/${m[1]}`, addRandomSuffix: true });
  return blob.url;
}
async function removeImage(url) {
  if (url) await del(url).catch(() => {});
}

// One admin API: GET lists items (all of them with the password), POST changes them (password required)
function handler({ setup, list, actions }) {
  let ready = false;
  return async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    try {
      if (!ready) { await setup(); ready = true; }
      const given = req.headers["x-admin-password"];

      if (req.method === "GET") {
        if (given && !passwordOk(given)) return res.status(401).json({ error: "Wrong password." });
        return res.status(200).json(await list(Boolean(given)));
      }
      if (req.method !== "POST") return res.status(405).json({ error: "Use GET or POST." });
      if (!passwordOk(given)) return res.status(401).json({ error: "Wrong password." });

      let body = req.body;
      if (typeof body === "string") {
        try { body = JSON.parse(body || "{}"); } catch { throw new UserError("Bad request."); }
      }
      body = body || {};
      const action = Object.prototype.hasOwnProperty.call(actions, body.action) ? actions[body.action] : null;
      if (!action) return res.status(400).json({ error: "Unknown action." });
      return res.status(200).json(await action(body));
    } catch (err) {
      if (err instanceof UserError) return res.status(400).json({ error: err.message });
      console.error(err);
      return res.status(500).json({ error: "Server error. Check DATABASE_URL and BLOB_READ_WRITE_TOKEN in Vercel." });
    }
  };
}

module.exports = { sql, UserError, clean, cleanList, cleanLink, slugify, readId, saveImage, removeImage, handler };
