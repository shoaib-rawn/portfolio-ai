// /api/skills: single skills added to a group (an existing group like "Backend", or a new one)
const { sql, UserError, clean, readId, handler } = require("../lib/admin");

const toCard = r => ({ id: r.id, group: r.group_name, name: r.name, visible: r.visible });

function fields(body) {
  const f = { group: clean(body.group, 40), name: clean(body.name, 40), visible: body.visible !== false };
  if (!f.group || !f.name) throw new UserError("Group and skill name are required.");
  return f;
}

module.exports = handler({
  setup: () => sql`CREATE TABLE IF NOT EXISTS skills (
    id SERIAL PRIMARY KEY, group_name TEXT NOT NULL, name TEXT NOT NULL,
    visible BOOLEAN NOT NULL DEFAULT true, created_at TIMESTAMPTZ NOT NULL DEFAULT now())`,

  list: async all => (all
    ? await sql`SELECT * FROM skills ORDER BY group_name, created_at`
    : await sql`SELECT * FROM skills WHERE visible ORDER BY group_name, created_at`).map(toCard),

  actions: {
    async add(body) {
      const f = fields(body);
      const [row] = await sql`
        INSERT INTO skills (group_name, name, visible) VALUES (${f.group}, ${f.name}, ${f.visible}) RETURNING *`;
      return toCard(row);
    },
    async update(body) {
      const id = readId(body), f = fields(body);
      const [row] = await sql`
        UPDATE skills SET group_name = ${f.group}, name = ${f.name}, visible = ${f.visible}
        WHERE id = ${id} RETURNING *`;
      if (!row) throw new UserError("Skill not found.");
      return toCard(row);
    },
    async toggle(body) {
      const [row] = await sql`UPDATE skills SET visible = NOT visible WHERE id = ${readId(body)} RETURNING *`;
      if (!row) throw new UserError("Skill not found.");
      return toCard(row);
    },
    async delete(body) {
      const [row] = await sql`DELETE FROM skills WHERE id = ${readId(body)} RETURNING id`;
      if (!row) throw new UserError("Skill not found.");
      return { ok: true };
    },
  },
});
