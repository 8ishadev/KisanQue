const http = require('http');
const createApp = require('./app');
const { env, validateEnv } = require('./config/env');
const { connectDB } = require('./config/db');
const { initSocketServer } = require('./sockets/socketServer');

const startServer = async () => {
  try {
    validateEnv();
    await connectDB(env.mongoUri);
    console.log('MongoDB connected successfully.');

    const app = createApp();
    const server = http.createServer(app);
    initSocketServer(server);

    server.listen(env.port, () => {
      console.log(`KisanQue backend running on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start KisanQue backend:', error.message);
    process.exit(1);
  }
};

startServer();
