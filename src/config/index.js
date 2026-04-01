require('dotenv').config();

const requiredVars = ['JWT_SECRET'];

for (const varName of requiredVars) {
  if (!process.env[varName]) {
    console.error(`Erro: variável de ambiente ${varName} é obrigatória`);
    process.exit(1);
  }
}

module.exports = {
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '15m',
  refreshTokenDays: parseInt(process.env.REFRESH_TOKEN_DAYS, 10) || 7,
  databasePath: process.env.DATABASE_PATH || './data/blog.db',
  corsOrigin: process.env.CORS_ORIGIN || '*',
};
