const app = require('./app');
const config = require('./config');

app.listen(config.port, () => {
  console.log(`API Blog rodando em http://localhost:${config.port}`);
  console.log(`Ambiente: ${config.nodeEnv}`);
});
