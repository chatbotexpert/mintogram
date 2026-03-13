// backend/src/index.js
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import bridgeRoutes    from './routes/bridge.js';
import tokenRoutes     from './routes/tokens.js';
import portfolioRoutes from './routes/portfolio.js';
import gasRoutes       from './routes/gas.js';

const app  = express();
const PORT = process.env.PORT || 4000;

// ── MIDDLEWARE ─────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());
app.use(morgan('dev'));

// Rate limit: 100 req/15min per IP
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

// ── ROUTES ─────────────────────────────────────────────────
app.use('/api/bridge',    bridgeRoutes);
app.use('/api/tokens',    tokenRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/gas',       gasRoutes);

// Health check (used by Google Cloud Run)
app.get('/health', (_, res) => res.json({ status: 'ok', ts: Date.now() }));

// ── ERROR HANDLER ──────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => console.log(`🚀 Mintogram API running on port ${PORT}`));
export default app;
