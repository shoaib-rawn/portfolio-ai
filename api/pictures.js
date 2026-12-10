// /api/pictures: replacement pictures for items that live in data.js
// (profile photo, projects, certificates, company logos)
const { sql, UserError, clean, saveImage, removeImage, handler } = require("../lib/admin");

// allowed slots, e.g. "profile", "project:ledgerlite", "cert:navttc", "logo:LP"
const KEY = /^(profile|project:[a-z0-9-]{1,40}|cert:[a-z0-9-]{1,40}|logo:[A-Za-z0-9]{1,10})$/;
function readKey(body) {
  const key = clean(body.key, 60);
  if (!KEY.test(key)) throw new UserError("Unknown picture slot.");
  return key;
}

module.exports = handler({
  setup: () => sql`CREATE TABLE IF NOT EXISTS pictures (
    key TEXT PRIMARY KEY, img TEXT NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`,

  // same answer for visitors and admin: { "project:ledgerlite": "https://...", ... }
  list: async () => Object.fromEntries((await sql`SELECT key, img FROM pictures`).map(r => [r.key, r.img])),

  actions: {
    async set(body) {
      const key = readKey(body);
      if (!body.image) throw new UserError("Choose a picture first.");
      const img = await saveImage(body.image, "pictures");
      const [old] = await sql`SELECT img FROM pictures WHERE key = ${key}`;
      await sql`
        INSERT INTO pictures (key, img) VALUES (${key}, ${img})
        ON CONFLICT (key) DO UPDATE SET img = EXCLUDED.img, updated_at = now()`;
      if (old) await removeImage(old.img);
      return { key, img };
    },
    async remove(body) {
      const key = readKey(body);
      const [row] = await sql`DELETE FROM pictures WHERE key = ${key} RETURNING img`;
      if (row) await removeImage(row.img);
      return { ok: true };
    },
  },
});
