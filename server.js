require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const User = require('./models/User');

const authRoutes = require('./routes/auth');
const contactRoutes = require('./routes/contact');
const progressRoutes = require('./routes/progress');
const leaderboardRoutes = require('./routes/leaderboard');
const adminRoutes = require('./routes/admin');

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json());

// Routes
app.use('/api', authRoutes);           // /api/signup, /api/login, /api/profile
app.use('/api/contact', contactRoutes); // /api/contact
app.use('/api', progressRoutes);       // /api/quiz/submit, /api/games/complete, /api/videos/watched, /api/test/submit
app.use('/api/leaderboard', leaderboardRoutes); // /api/leaderboard
app.use('/api/admin', adminRoutes);    // /api/admin/*

app.get('/api/health', (req, res) => res.json({ success: true, message: 'EcoLearn API is running.' }));

// Creates the admin account from .env on first run, if it doesn't exist yet
async function ensureAdminAccount() {
    const email = (process.env.ADMIN_EMAIL || '').toLowerCase();
    if (!email) return;
    const existing = await User.findOne({ email });
    if (existing) return;
    await User.create({
        name: process.env.ADMIN_NAME || 'Admin',
        email,
        password: process.env.ADMIN_PASSWORD || 'admin123',
        role: 'admin'
    });
    console.log(`✅ Admin account created: ${email}`);
}

const PORT = process.env.PORT || 4000;

connectDB().then(async () => {
    await ensureAdminAccount();
    app.listen(PORT, () => console.log(`🌱 EcoLearn API running on http://localhost:${PORT}`));
});
