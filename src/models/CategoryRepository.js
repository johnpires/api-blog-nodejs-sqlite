const crypto = require('crypto');
const db = require('../database/connection');

class CategoryRepository {
  findAll() {
    return db.prepare('SELECT * FROM categories ORDER BY name').all();
  }

  findBySlug(slug) {
    return db.prepare('SELECT * FROM categories WHERE slug = ?').get(slug);
  }

  findById(id) {
    return db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  }

  create({ name, slug, description }) {
    const id = crypto.randomUUID();
    db.prepare('INSERT INTO categories (id, name, slug, description) VALUES (?, ?, ?, ?)').run(id, name, slug, description);
    return this.findById(id);
  }

  update(id, { name, slug, description }) {
    const fields = [];
    const params = [];

    if (name !== undefined) { fields.push('name = ?'); params.push(name); }
    if (slug !== undefined) { fields.push('slug = ?'); params.push(slug); }
    if (description !== undefined) { fields.push('description = ?'); params.push(description); }

    params.push(id);
    db.prepare(`UPDATE categories SET ${fields.join(', ')} WHERE id = ?`).run(...params);
    return this.findById(id);
  }

  delete(id) {
    db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  }
}

module.exports = new CategoryRepository();
