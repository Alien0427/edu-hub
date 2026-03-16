const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/authRoutes');
const appRoutes = require('./routes/appRoutes');

dotenv.config();

const app = express();

// ── Middleware ──────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Routes ──────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api', appRoutes);

// ── Health check ────────────────────────────────────────────
app.get('/', (req, res) => {
    res.json({ status: 'OK', message: 'EduHub API running (Mock Mode - no DB required)' });
});

// ── Global error handler ─────────────────────────────────────
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Internal Server Error' });
});

// ── Start Server ─────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`\n🚀 EduHub backend (Mock Mode) running on http://localhost:${PORT}`);
    console.log(`   Endpoints:`);
    console.log(`   POST /api/auth/register   — Sign up`);
    console.log(`   POST /api/auth/login      — Sign in`);
    console.log(`   GET  /api/courses         — Instructor courses`);
    console.log(`   POST /api/courses         — Save/Publish course`);
    console.log(`   GET  /api/analytics/instructor`);
    console.log(`   GET  /api/analytics/student\n`);
});
