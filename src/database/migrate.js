require('dotenv').config();
const { createTables } = require('./schema');

console.log('Executando migrations...');
createTables();
console.log('Migrations concluídas com sucesso!');
process.exit(0);
