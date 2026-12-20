import { Server } from 'socket.io';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import http from 'node:http';
import db from './config/db.js';
import { env } from './config/env.js';
import errorHandler from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import dosenRoutes from './routes/dosenRoutes.js';
import mahasiswaRoutes from './routes/mahasiswaRoutes.js';
import sharedRoutes from './routes/sharedRoutes.js';
import pasangForumSocket, { autentikasiSocket } from './socket/forumSocket.js';
import pasangKomentarSocket from './socket/komentarSocket.js';
import AppError from './utils/AppError.js';

const app = express();
app.disable('x-powered-by');

app.use(helmet());
app.use(cors({ origin: env.FRONTEND_URL, exposedHeaders: ['Content-Disposition'] }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', async (req, res, next) => {
  try {
    await db.query('SELECT 1 AS ok');
    res.json({ status: 'ok', database: 'ok', waktu_server: new Date().toISOString() });
  } catch {
    next(new AppError('Koneksi database gagal', 500, 'DATABASE_ERROR'));
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/dosen', dosenRoutes);
app.use('/api/mahasiswa', mahasiswaRoutes);
app.use('/api', sharedRoutes);

app.use((req, res, next) => {
  next(new AppError('Endpoint tidak ditemukan', 404, 'NOT_FOUND'));
});
app.use(errorHandler);

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: env.FRONTEND_URL, methods: ['GET', 'POST'] },
});
app.set('io', io);
io.use(autentikasiSocket);
pasangForumSocket(io);
pasangKomentarSocket(io);

server.listen(env.PORT, () => {
  console.log(`Server SEDIA berjalan di port ${env.PORT}`);
});

function tutupServer() {
  server.close(async () => {
    await db.end().catch(() => {});
    process.exit(0);
  });
}

process.on('SIGINT', tutupServer);
process.on('SIGTERM', tutupServer);
