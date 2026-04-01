const crypto = require('crypto');
const db = require('../database/connection');

class PostRepository {
  findAll({ page = 1, limit = 10, category, search, sort = 'newest' } = {}) {
    const offset = (page - 1) * limit;
    const conditions = ['p.deleted_at IS NULL', "p.status = 'PUBLISHED'"];
    const params = [];

    if (category) {
      conditions.push('c.slug = ?');
      params.push(category);
    }

    if (search) {
      conditions.push('(p.title LIKE ? OR p.content LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }

    const orderMap = {
      newest: 'p.created_at DESC',
      oldest: 'p.created_at ASC',
      title: 'p.title ASC',
    };
    const orderBy = orderMap[sort] || orderMap.newest;

    const where = conditions.join(' AND ');

    const total = db.prepare(`
      SELECT COUNT(*) as count FROM posts p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE ${where}
    `).get(...params).count;

    const posts = db.prepare(`
      SELECT p.*, u.name as author_name, c.name as category_name, c.slug as category_slug
      FROM posts p
      JOIN users u ON u.id = p.author_id
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE ${where}
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?
    `).all(...params, limit, offset);

    const totalPages = Math.ceil(total / limit);

    return {
      data: posts,
      pagination: {
        total,
        totalPages,
        currentPage: page,
        limit,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  findBySlug(slug) {
    return db.prepare(`
      SELECT p.*, u.name as author_name, c.name as category_name, c.slug as category_slug
      FROM posts p
      JOIN users u ON u.id = p.author_id
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.slug = ? AND p.deleted_at IS NULL
    `).get(slug);
  }

  findById(id) {
    return db.prepare('SELECT * FROM posts WHERE id = ? AND deleted_at IS NULL').get(id);
  }

  create({ title, slug, content, excerpt, authorId, categoryId, status = 'DRAFT' }) {
    const id = crypto.randomUUID();
    db.prepare(`
      INSERT INTO posts (id, title, slug, content, excerpt, author_id, category_id, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, title, slug, content, excerpt || content.substring(0, 200), authorId, categoryId, status);
    return this.findById(id);
  }

  update(id, { title, slug, content, excerpt, categoryId, status }) {
    const fields = [];
    const params = [];

    if (title !== undefined) { fields.push('title = ?'); params.push(title); }
    if (slug !== undefined) { fields.push('slug = ?'); params.push(slug); }
    if (content !== undefined) { fields.push('content = ?'); params.push(content); }
    if (excerpt !== undefined) { fields.push('excerpt = ?'); params.push(excerpt); }
    if (categoryId !== undefined) { fields.push('category_id = ?'); params.push(categoryId); }
    if (status !== undefined) { fields.push('status = ?'); params.push(status); }

    fields.push("updated_at = datetime('now')");
    params.push(id);

    db.prepare(`UPDATE posts SET ${fields.join(', ')} WHERE id = ?`).run(...params);
    return this.findById(id);
  }

  softDelete(id) {
    db.prepare("UPDATE posts SET deleted_at = datetime('now') WHERE id = ?").run(id);
  }

  hardDelete(id) {
    db.prepare('DELETE FROM posts WHERE id = ?').run(id);
  }
}

module.exports = new PostRepository();
