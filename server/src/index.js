const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');

dotenv.config();

const app = express();
const server = http.createServer(app);

// ─── Allowed Origins ─────────────────────────────────────────────────────────
const ALLOWED_ORIGINS = [
  process.env.CLIENT_URL || 'http://localhost:5173',
  'http://localhost:3000',
].filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || ALLOWED_ORIGINS.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS: Origin ${origin} not allowed`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
};

// ─── Socket.io Setup ──────────────────────────────────────────────────────────
const io = new Server(server, { cors: corsOptions });

// ─── Security Middleware ───────────────────────────────────────────────────────
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: false,
}));
app.use(cors(corsOptions));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use('/uploads', express.static('uploads'));

// ─── Rate Limiters ────────────────────────────────────────────────────────────
const { authLimiter, apiLimiter } = require('./middleware/rateLimiter');
app.use('/api/auth', authLimiter);
app.use('/api', apiLimiter);

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/referrals', require('./routes/referrals'));
app.use('/api/connections', require('./routes/connections'));

// Health check
app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', message: 'UniConnect API running with Supabase' })
);

// ─── Main Socket.io Namespace (notifications, presence) ──────────────────────
io.on('connection', (socket) => {
  console.log(`[WS] User connected: ${socket.id}`);
  socket.on('join', (userId) => socket.join(userId));
  socket.on('disconnect', () => console.log(`[WS] Disconnected: ${socket.id}`));
});

// Export io for use in controllers (notifications)
app.set('io', io);

// ─── Start ──────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'production') {
  server.listen(process.env.PORT || 5000, () => {
    console.log(`[SERVER] Running on port ${process.env.PORT || 5000}`);
  });
}

// Export for serverless environments (e.g. Vercel)
module.exports = app;
