const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const db = require('../database/connection');

class UserRepository {
  findByEmail(email) {
    return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  }

  findById(id) {
    return db.prepare('SELECT id, name, email, role, created_at FROM users WHERE id = ?').get(id);
  }

  async create({ name, email, password, role = 'READER' }) {
    const hashedPassword = await bcrypt.hash(password, 12);
    const id = crypto.randomUUID();

    db.prepare('INSERT INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)').run(id, name, email, hashedPassword, role);
    return this.findById(id);
  }

  async verifyPassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  }
}

module.exports = new UserRepository();
