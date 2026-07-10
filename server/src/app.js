import express from 'express';
import http from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRoutes from './routes/apiRoutes.js';
import { MissionControlSocketServer } from './socket/wsServer.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.use('/api', apiRoutes);

app.get('/health', (req, res) => {
  res.json({
    status: 'HEALTHY',
    service: 'Heva AI Agent Mission Control Server',
    timestamp: new Date().toISOString()
  });
});

const server = http.createServer(app);

// Attach Bi-directional WebSocket Server
const wsServer = new MissionControlSocketServer(server);

server.listen(PORT, () => {
  console.log(`[Heva AI Server] Running on http://localhost:${PORT}`);
  console.log(`[Heva AI Socket] WebSocket server listening on ws://localhost:${PORT}`);
});
