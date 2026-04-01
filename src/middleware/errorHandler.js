const config = require('../config');

function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || 500;
  const message = err.isOperational ? err.message : 'Erro interno do servidor';

  if (config.nodeEnv === 'development') {
    console.error(err);
  }

  res.status(statusCode).json({
    error: message,
    ...(config.nodeEnv === 'development' && { stack: err.stack }),
  });
}

function notFound(req, res) {
  res.status(404).json({ error: `Rota ${req.method} ${req.originalUrl} não encontrada` });
}

module.exports = { errorHandler, notFound };
