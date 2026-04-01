const crypto = require('crypto');
const db = require('../database/connection');

class RefreshTokenRepository {
  create(userId, expiresInDays = 7) {
    const id = crypto.randomUUID();
    const token = crypto.randomBytes(64).toString('hex');
    const expiresAt = new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000).toISOString();

    db.prepare('INSERT INTO refresh_tokens (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)').run(id, userId, token, expiresAt);
    return { token, expiresAt };
  }

  findByToken(token) {
    return db.prepare(`
      SELECT rt.*, u.role FROM refresh_tokens rt
      JOIN users u ON u.id = rt.user_id
      WHERE rt.token = ? AND rt.revoked = 0
    `).get(token);
  }

  revoke(token) {
    db.prepare('UPDATE refresh_tokens SET revoked = 1 WHERE token = ?').run(token);
  }

  revokeAllForUser(userId) {
    db.prepare('UPDATE refresh_tokens SET revoked = 1 WHERE user_id = ?').run(userId);
  }

  cleanExpired() {
    db.prepare("DELETE FROM refresh_tokens WHERE expires_at < datetime('now') OR revoked = 1").run();
  }
}

module.exports = new RefreshTokenRepository();
