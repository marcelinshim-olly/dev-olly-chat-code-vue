require('dotenv').config();
const { createServer } = require('http');
const app = require('./src/app');
const { connectDB } = require('./src/config/db');
const { initSocket } = require('./src/socket');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    const httpServer = createServer(app);
    initSocket(httpServer);

    httpServer.listen(PORT, () => {
      console.log(`[devOlly] Server running on port ${PORT}`);
      console.log(`[devOlly] Environment: ${process.env.NODE_ENV}`);
    });
  } catch (err) {
    console.error('[devOlly] Failed to start server:', err);
    process.exit(1);
  }
};

startServer();
