// /api/projects: projects added from the admin page (shown first in the card stack)
const { sql, UserError, clean, cleanList, cleanLink, readId, saveImage, removeImage, handler } = require("../lib/admin");

const CATEGORIES = ["fullstack", "agents", "rag"];

const toCard = r => ({
  id: r.id, title: r.title, tag: r.tag, cats: [r.category], one: r.one_line,
  points: r.points || [], stack: r.stack || [], live: r.live, code: r.code,
  img: r.img, metric: r.metric || "", visible: r.visible,
});

function fields(body) {
  const f = {
    title: clean(body.title, 80), tag: clean(body.tag, 80),
    category: CATEGORIES.includes(body.category) ? body.category : "fullstack",
    one: clean(body.one, 240),
    points: cleanList(body.points, 5, 200, "\n"),
    stack: cleanList(body.stack, 10, 30, ","),
    live: cleanLink(body.live), code: cleanLink(body.code),
    metric: clean(body.metric, 40), visible: body.visible !== false,
  };
  if (!f.title || !f.one || !f.live) throw new UserError("Title, one-line description and live link are required.");
  return f;
}

module.exports = handler({
  setup: () => sql`CREATE TABLE IF NOT EXISTS projects (
    id SERIAL PRIMARY KEY, title TEXT NOT NULL, tag TEXT NOT NULL DEFAULT '', category TEXT NOT NULL DEFAULT 'fullstack',
    one_line TEXT NOT NULL DEFAULT '', points JSONB NOT NULL DEFAULT '[]'::jsonb, stack JSONB NOT NULL DEFAULT '[]'::jsonb,
    live TEXT, code TEXT, img TEXT, metric TEXT, visible BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now())`,

  list: async all => (all
    ? await sql`SELECT * FROM projects ORDER BY created_at DESC`
    : await sql`SELECT * FROM projects WHERE visible ORDER BY created_at DESC`).map(toCard),

  actions: {
    async add(body) {
      const f = fields(body);
      const img = await saveImage(body.image, "projects");
      const [row] = await sql`
        INSERT INTO projects (title, tag, category, one_line, points, stack, live, code, img, metric, visible)
        VALUES (${f.title}, ${f.tag}, ${f.category}, ${f.one}, ${JSON.stringify(f.points)}::jsonb,
                ${JSON.stringify(f.stack)}::jsonb, ${f.live}, ${f.code}, ${img}, ${f.metric}, ${f.visible})
        RETURNING *`;
      return toCard(row);
    },
    async update(body) {
      const id = readId(body), f = fields(body);
      const [old] = await sql`SELECT img FROM projects WHERE id = ${id}`;
      if (!old) throw new UserError("Project not found.");
      const img = await saveImage(body.image, "projects");
      const [row] = await sql`
        UPDATE projects SET title = ${f.title}, tag = ${f.tag}, category = ${f.category}, one_line = ${f.one},
          points = ${JSON.stringify(f.points)}::jsonb, stack = ${JSON.stringify(f.stack)}::jsonb,
          live = ${f.live}, code = ${f.code}, metric = ${f.metric}, visible = ${f.visible}, img = ${img || old.img}
        WHERE id = ${id} RETURNING *`;
      if (img) await removeImage(old.img);
      return toCard(row);
    },
    async toggle(body) {
      const [row] = await sql`UPDATE projects SET visible = NOT visible WHERE id = ${readId(body)} RETURNING *`;
      if (!row) throw new UserError("Project not found.");
      return toCard(row);
    },
    async delete(body) {
      const [row] = await sql`DELETE FROM projects WHERE id = ${readId(body)} RETURNING img`;
      if (!row) throw new UserError("Project not found.");
      await removeImage(row.img);
      return { ok: true };
    },
  },
});
