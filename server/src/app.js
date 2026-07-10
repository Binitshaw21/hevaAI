import express from 'express';
import http from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import apiRoutes from './routes/apiRoutes.js';
import { MissionControlSocketServer } from './socket/wsServer.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

// Serve built React client assets if present in production
const clientBuildPath = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientBuildPath)) {
  app.use(express.static(clientBuildPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientBuildPath, 'index.html'));
  });
}

const server = http.createServer(app);

// Attach Bi-directional WebSocket Server
const wsServer = new MissionControlSocketServer(server);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[Heva AI Server] Running on port ${PORT}`);
  console.log(`[Heva AI Socket] WebSocket server listening on port ${PORT}`);
});
