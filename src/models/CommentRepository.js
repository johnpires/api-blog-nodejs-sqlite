const crypto = require('crypto');
const db = require('../database/connection');

class CommentRepository {
  findByPostId(postId, { page = 1, limit = 20 } = {}) {
    const offset = (page - 1) * limit;

    const total = db.prepare('SELECT COUNT(*) as count FROM comments WHERE post_id = ? AND parent_id IS NULL').get(postId).count;

    const comments = db.prepare(`
      SELECT c.*, u.name as user_name
      FROM comments c
      JOIN users u ON u.id = c.user_id
      WHERE c.post_id = ? AND c.parent_id IS NULL
      ORDER BY c.created_at DESC
      LIMIT ? OFFSET ?
    `).all(postId, limit, offset);

    // Carregar respostas (até 3 níveis)
    for (const comment of comments) {
      comment.replies = this._loadReplies(comment.id, 1);
    }

    const totalPages = Math.ceil(total / limit);

    return {
      data: comments,
      pagination: { total, totalPages, currentPage: page, limit },
    };
  }

  _loadReplies(parentId, depth) {
    if (depth >= 3) return [];

    const replies = db.prepare(`
      SELECT c.*, u.name as user_name
      FROM comments c
      JOIN users u ON u.id = c.user_id
      WHERE c.parent_id = ?
      ORDER BY c.created_at ASC
    `).all(parentId);

    for (const reply of replies) {
      reply.replies = this._loadReplies(reply.id, depth + 1);
    }

    return replies;
  }

  findById(id) {
    return db.prepare('SELECT * FROM comments WHERE id = ?').get(id);
  }

  create({ postId, userId, parentId, content }) {
    const id = crypto.randomUUID();
    db.prepare('INSERT INTO comments (id, post_id, user_id, parent_id, content) VALUES (?, ?, ?, ?, ?)').run(id, postId, userId, parentId || null, content);
    return this.findById(id);
  }

  update(id, content) {
    db.prepare('UPDATE comments SET content = ? WHERE id = ?').run(content, id);
    return this.findById(id);
  }

  delete(id) {
    db.prepare('DELETE FROM comments WHERE id = ?').run(id);
  }
}

module.exports = new CommentRepository();
