require('dotenv').config();
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const db = require('./connection');
const { createTables } = require('./schema');

createTables();

const hashedPassword = bcrypt.hashSync('123456', 12);

const adminId = crypto.randomUUID();
const authorId = crypto.randomUUID();
const readerId = crypto.randomUUID();

// Usuários
db.prepare(`INSERT OR IGNORE INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)`).run(adminId, 'Admin', 'admin@blog.com', hashedPassword, 'ADMIN');
db.prepare(`INSERT OR IGNORE INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)`).run(authorId, 'João Autor', 'joao@blog.com', hashedPassword, 'AUTHOR');
db.prepare(`INSERT OR IGNORE INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)`).run(readerId, 'Maria Leitora', 'maria@blog.com', hashedPassword, 'READER');

// Categorias
const catTechId = crypto.randomUUID();
const catTutorialId = crypto.randomUUID();
const catCarreiraId = crypto.randomUUID();

db.prepare(`INSERT OR IGNORE INTO categories (id, name, slug, description) VALUES (?, ?, ?, ?)`).run(catTechId, 'Tecnologia', 'tecnologia', 'Artigos sobre tecnologia e desenvolvimento');
db.prepare(`INSERT OR IGNORE INTO categories (id, name, slug, description) VALUES (?, ?, ?, ?)`).run(catTutorialId, 'Tutoriais', 'tutoriais', 'Tutoriais passo a passo');
db.prepare(`INSERT OR IGNORE INTO categories (id, name, slug, description) VALUES (?, ?, ?, ?)`).run(catCarreiraId, 'Carreira', 'carreira', 'Dicas sobre carreira em tecnologia');

// Posts
const post1Id = crypto.randomUUID();
const post2Id = crypto.randomUUID();

db.prepare(`INSERT OR IGNORE INTO posts (id, title, slug, content, excerpt, author_id, category_id, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(
  post1Id, 'Introdução ao Node.js', 'introducao-ao-nodejs',
  'Node.js é um ambiente de execução JavaScript server-side construído no motor V8 do Chrome. Ele permite que desenvolvedores usem JavaScript para criar aplicações backend escaláveis e de alta performance.',
  'Aprenda o básico sobre Node.js e por que ele é tão popular.',
  authorId, catTechId, 'PUBLISHED'
);

db.prepare(`INSERT OR IGNORE INTO posts (id, title, slug, content, excerpt, author_id, category_id, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(
  post2Id, 'Como usar SQLite com Node.js', 'como-usar-sqlite-com-nodejs',
  'SQLite é um banco de dados leve e sem servidor que é perfeito para aplicações menores e protótipos. Neste tutorial, vamos aprender a integrar o SQLite com Node.js usando a biblioteca better-sqlite3.',
  'Tutorial completo de SQLite com Node.js.',
  authorId, catTutorialId, 'PUBLISHED'
);

// Comentários
db.prepare(`INSERT OR IGNORE INTO comments (id, post_id, user_id, content) VALUES (?, ?, ?, ?)`).run(crypto.randomUUID(), post1Id, readerId, 'Ótimo artigo! Me ajudou muito a entender o Node.js.');
db.prepare(`INSERT OR IGNORE INTO comments (id, post_id, user_id, content) VALUES (?, ?, ?, ?)`).run(crypto.randomUUID(), post2Id, readerId, 'SQLite é incrível para projetos pequenos!');

console.log('Seed concluído com sucesso!');
console.log('Usuários criados:');
console.log('  admin@blog.com / 123456 (ADMIN)');
console.log('  joao@blog.com / 123456 (AUTHOR)');
console.log('  maria@blog.com / 123456 (READER)');
process.exit(0);
